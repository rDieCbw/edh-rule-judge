from fastapi import APIRouter

from app.routes.cards import router as cards_router
from app.routes.catalogs import router as catalogs_router
from app.routes.comprehensive_rules import router as comprehensive_rules_router
from app.routes.glossary import router as glossary_router
from app.routes.health import router as health_router
from app.routes.hello import router as hello_router
from app.routes.rulings import router as rulings_router
from app.routes.spellbook_aliases import router as spellbook_aliases_router
from app.routes.spellbook_cards import router as spellbook_cards_router
from app.routes.spellbook_decks import router as spellbook_decks_router
from app.routes.spellbook_features import router as spellbook_features_router
from app.routes.spellbook_properties import router as spellbook_properties_router
from app.routes.spellbook_templates import router as spellbook_templates_router
from app.routes.spellbook_variants import router as spellbook_variants_router
from app.routes.symbols import router as symbols_router

router = APIRouter()
router.include_router(health_router)
router.include_router(hello_router)
router.include_router(cards_router)
router.include_router(rulings_router)
router.include_router(symbols_router)
router.include_router(catalogs_router)
router.include_router(glossary_router)
router.include_router(comprehensive_rules_router)
router.include_router(spellbook_variants_router)
router.include_router(spellbook_cards_router)
router.include_router(spellbook_features_router)
router.include_router(spellbook_templates_router)
router.include_router(spellbook_decks_router)
router.include_router(spellbook_properties_router)
router.include_router(spellbook_aliases_router)
