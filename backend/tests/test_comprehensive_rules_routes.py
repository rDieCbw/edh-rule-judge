from pathlib import Path

from fastapi.testclient import TestClient

from app.main import app


def test_comprehensive_rules_endpoints(sample_snapshot: Path) -> None:
    client = TestClient(app)

    metadata = client.get("/api/rules/comprehensive/metadata")
    assert metadata.status_code == 200
    body = metadata.json()
    assert body["version"] == "2024-01-15"
    assert body["source_url"] == "https://magic.wizards.com/en/rules"
    assert "rule_count" in body
    assert "published_at" in body

    sections = client.get("/api/rules/comprehensive/sections")
    assert sections.status_code == 200
    assert any(item["section_id"] == "100" for item in sections.json())

    document = client.get("/api/rules/comprehensive")
    assert document.status_code == 200
    payload = document.json()
    assert "metadata" in payload
    assert "sections" in payload
    assert "rules" in payload
    assert len(payload["rules"]) == body["rule_count"]

    rule = client.get("/api/rules/comprehensive/rules/101.2")
    assert rule.status_code == 200
    rule_body = rule.json()
    assert rule_body["rule_id"] == "101.2"
    assert rule_body["examples"]
    assert "101.2a" in rule_body["children_ids"]

    missing = client.get("/api/rules/comprehensive/rules/999.9z")
    assert missing.status_code == 404


def test_existing_health_still_works(sample_snapshot: Path) -> None:
    client = TestClient(app)
    response = client.get("/health")
    assert response.status_code == 200


def test_requirements_have_no_ai_dependencies() -> None:
    requirements = (
        Path(__file__).resolve().parents[1] / "requirements.txt"
    ).read_text(encoding="utf-8").lower()
    forbidden = (
        "torch",
        "transformers",
        "openai",
        "langchain",
        "sentence-transformers",
        "onnx",
        "sklearn",
        "tensorflow",
    )
    for name in forbidden:
        assert name not in requirements
