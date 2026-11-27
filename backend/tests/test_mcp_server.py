from __future__ import annotations

from datetime import date
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from mcp import Client
from mcp.types import TextContent

from app.mcp import mcp
from app.main import app
from app.schemas.cards import Card
from app.schemas.rulings import Ruling, RulingList
from app.services.comprehensive_rules.comprehensive_rules import set_snapshot_path

EXPECTED_TOOLS = {
    "search_cards",
    "get_card",
    "get_card_rulings",
    "get_card_by_name",
    "search_combos",
    "get_combo",
    "find_combos_for_cards",
    "get_rules_document",
    "get_rule_by_id",
    "lookup_glossary",
    "get_catalog",
}


def _sample_card(*, name: str = "Lightning Bolt") -> Card:
    return Card.model_construct(
        object="card",
        id=uuid4(),
        lang="en",
        layout="normal",
        name=name,
        uri="https://example.test/card",
        scryfall_uri="https://example.test/card",
        cmc=1.0,
        type_line="Instant",
        colors=["R"],
        color_identity=["R"],
        keywords=[],
        legalities={},
        reserved=False,
        foil=True,
        nonfoil=True,
        finishes=["nonfoil"],
        oversized=False,
        promo=False,
        reprint=True,
        variation=False,
        set_id=str(uuid4()),
        set="lea",
        set_name="Limited Edition Alpha",
        set_type="core",
        set_uri="https://example.test/set",
        set_search_uri="https://example.test/set",
        scryfall_set_uri="https://example.test/set",
        rulings_uri="https://example.test/rulings",
        prints_search_uri="https://example.test/prints",
        collector_number="161",
        digital=False,
        rarity="common",
        artist="Christopher Rush",
        border_color="black",
        frame="1993",
        full_art=False,
        textless=False,
        booster=True,
        story_spotlight=False,
        prices={},
        related_uris={},
    )


@pytest.fixture
def rules_snapshot(tmp_path: Path, sample_document):
    path = tmp_path / "latest.json"
    path.write_text(sample_document.model_dump_json(), encoding="utf-8")
    set_snapshot_path(path)
    yield path
    set_snapshot_path(None)


@pytest.mark.anyio
async def test_list_tools_and_resources() -> None:
    async with Client(mcp) as client:
        tools = await client.list_tools()
        names = {tool.name for tool in tools.tools}
        assert EXPECTED_TOOLS <= names

        for tool in tools.tools:
            if tool.name in EXPECTED_TOOLS:
                assert tool.input_schema is not None
                assert tool.input_schema.get("type") == "object"

        resources = await client.list_resources()
        uris = {str(resource.uri) for resource in resources.resources}
        assert "mtg://comprehensive-rules/metadata" in uris


@pytest.mark.anyio
async def test_lookup_glossary_tool_flat_file() -> None:
    async with Client(mcp) as client:
        result = await client.call_tool(
            "lookup_glossary",
            {"term": "deathtouch", "language": "en"},
        )
        assert result.is_error is False
        assert result.structured_content is not None
        assert result.structured_content["found"] is True
        assert (
            result.structured_content["entry"]["englishCanonical"] == "deathtouch"
        )


@pytest.mark.anyio
async def test_get_rule_by_id_and_metadata_resource(rules_snapshot: Path) -> None:
    async with Client(mcp) as client:
        result = await client.call_tool("get_rule_by_id", {"rule_id": "100.1"})
        assert result.is_error is False
        assert result.structured_content is not None
        assert result.structured_content["rule_id"] == "100.1"
        assert "two or more players" in result.structured_content["text"]

        missing = await client.call_tool("get_rule_by_id", {"rule_id": "999.9z"})
        assert missing.is_error is True

        meta = await client.read_resource("mtg://comprehensive-rules/metadata")
        assert meta.contents
        text = meta.contents[0]
        assert "2024-01-15" in getattr(text, "text", "")


@pytest.mark.anyio
async def test_get_card_by_name_validation_and_success() -> None:
    async with Client(mcp) as client:
        invalid = await client.call_tool("get_card_by_name", {})
        assert invalid.is_error is True
        assert invalid.content
        assert isinstance(invalid.content[0], TextContent)
        assert "exact" in invalid.content[0].text and "fuzzy" in invalid.content[0].text

        card = _sample_card()
        with patch(
            "app.mcp.tools_scryfall.cards_service.named_card",
            return_value=card,
        ) as named:
            ok = await client.call_tool(
                "get_card_by_name",
                {"exact": "Lightning Bolt"},
            )
            assert ok.is_error is False
            assert ok.structured_content is not None
            assert ok.structured_content["name"] == "Lightning Bolt"
            named.assert_called_once()


@pytest.mark.anyio
async def test_search_cards_and_rulings_use_services() -> None:
    from app.schemas.cards import CardList

    card = _sample_card()
    card_list = CardList.model_construct(
        object="list",
        has_more=False,
        data=[card],
        next_page=None,
        total_cards=1,
    )
    rulings = RulingList.model_construct(
        object="list",
        has_more=False,
        data=[
            Ruling.model_construct(
                object="ruling",
                oracle_id=uuid4(),
                source="wotc",
                published_at=date(2020, 1, 1),
                comment="Sample ruling.",
            )
        ],
    )

    async with Client(mcp) as client:
        with patch(
            "app.mcp.tools_scryfall.cards_service.search_cards",
            return_value=card_list,
        ) as search:
            searched = await client.call_tool("search_cards", {"query": "bolt"})
            assert searched.is_error is False
            assert searched.structured_content is not None
            assert searched.structured_content["total_cards"] == 1
            search.assert_called_once()

        with patch(
            "app.mcp.tools_scryfall.rulings_service.rulings_by_card_id",
            return_value=rulings,
        ) as rulings_fn:
            listed = await client.call_tool(
                "get_card_rulings",
                {"card_id": str(uuid4())},
            )
            assert listed.is_error is False
            rulings_fn.assert_called_once()


def test_rest_health_and_rules_still_work(rules_snapshot: Path) -> None:
    client = TestClient(app)
    assert client.get("/health").status_code == 200
    assert client.get("/api/rules/comprehensive/metadata").status_code == 200


def test_mcp_mount_accepts_options_preflight() -> None:
    client = TestClient(app)
    response = client.options(
        "/api/mcp",
        headers={
            "Origin": "http://127.0.0.1:4201",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type,mcp-session-id",
        },
    )
    assert response.status_code in (200, 204)
    assert response.headers.get("access-control-allow-origin") == "http://127.0.0.1:4201"


def test_requirements_include_mcp_without_ai_libs() -> None:
    requirements = (
        Path(__file__).resolve().parents[1] / "requirements.txt"
    ).read_text(encoding="utf-8").lower()
    assert "mcp==2.3.0" in requirements
    forbidden = (
        "torch",
        "transformers",
        "openai",
        "langchain",
        "sentence-transformers",
        "onnxruntime",
        "sklearn",
        "tensorflow",
    )
    for name in forbidden:
        assert name not in requirements
