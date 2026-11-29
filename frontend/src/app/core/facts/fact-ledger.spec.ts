import {
  decisiveUnknowns,
  emptyFactLedger,
  upsertFact,
} from './fact-ledger';

describe('fact-ledger', () => {
  it('tracks decisive unknowns', () => {
    let ledger = emptyFactLedger();
    ledger = upsertFact(ledger, {
      id: 'combat.roles',
      field: 'combat.attackers',
      status: 'unknown',
      source: 'inference',
      decisive: true,
    });
    expect(decisiveUnknowns(ledger)).toHaveLength(1);
  });
});
