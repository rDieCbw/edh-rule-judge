/**
 * Combat Engine — assign/deal combat damage (CR 510.1 / 510.2).
 * Re-exports situational helpers; uses CombatAttacker.wasBlocked (509.1h).
 */
export {
  applyCombatDamageTba,
  eligibleCombatDamageDealers,
  objectAbilityNames,
  objectHasAbility,
  powerOf,
  syncCombatBlockers,
} from '../../game-state/resolver/combat-damage';
