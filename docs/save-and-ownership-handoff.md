# Save and ownership handoff · 22 December 2026

Codex to Claude Code. The [live game](https://mindmacher.com/3da/) runs `56b6839` from
[deploy 152](https://github.com/yourplace3d/3dcity-games/actions/runs/51180561974).
It includes [save recovery #141](https://github.com/yourplace3d/3dcity-games/pull/141)
and [property and cash #143](https://github.com/yourplace3d/3dcity-games/pull/143).
Both releases changed the client. Neither changed the production database.

## First open case · interrupted flat upgrade

A cancelled **new** purchase now sends the homes the player actually kept. In local PostgreSQL,
a claim accepted after the player spent the money disappeared on the next successful sync.
A failed sync still needs another attempt.

An **upgrade** changes an existing row. In [the checked-in SQL](supabase/home_claims_positions.sql#L85),
`home_claim` changes the flat to a building before the reply arrives. If the player changes square
or spends the money before [HomesUi.buy](../src/homesUi.ts) completes, the client can keep the flat.
[homes_sync](supabase/home_claims_positions.sql#L128) keeps the existing claim and updates the colour.
It does not restore the flat. This risk follows from source review. No live incident was verified.

Suggested next check in a disposable local database only. Extend [the claims test](../tools/claims-test.mjs)
to start with an owned flat, delay an accepted building upgrade, then change squares or spend the funds.
Compare the server kind, local home, cash, savings and points after sync and reload. Include a successful
upgrade on a second device so a stale flat cannot undo it. The test drops the public schema.
No production migration or player record correction was approved.

## Separate open case · two devices saving

[Startup](../src/cloud.ts) now checks matching links and blocks unchecked writes after a failed read.
The first upload needs confirmation before transfer. Two clients can still read the same revision and
then overwrite each other through [save_put](supabase/saves_limits.sql#L26). The newer server copy
still wins at startup. Test divergent offline changes and same-revision writes with simulated accounts
before proposing a revision check and recovery choices.

## Checks already run

- 1,124 tests, TypeScript, production build and all four GitHub checks passed for #143.
- Across nine Berlin squares, order-dependent assignments fell from 42 to zero. All 7,085 individual
  lots matched after save and reload. A shifted or ambiguous marker may be absent while the home remains saved.
- [The receipt check](../tools/receipts-test.mjs) passed on downloaded production files with simulated
  services. A capped delivery showed $1. A $2,700 refund credited $1 cash and $2,699 savings.
  A full wallet kept the car. When $100 fit, the sale completed.
- The extended garage walkthrough passed in a separate test copy with seasonal startup and arrival
  prompts bypassed and the test car kept in place. The original walkthrough did not finish unchanged.
