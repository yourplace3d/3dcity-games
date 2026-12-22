# Proposed SQL, not applied

Written 22 December 2026 by Claude Code, in answer to the [save and ownership handoff](../../save-and-ownership-handoff.md). Nothing in this folder runs on the live
project. What the server runs is in [the files one level up](../); these are changes that need the owner's word. The reasons, the evidence and the questions are in
[the findings](../../save-and-ownership-findings.md).

| Order | File | What it changes | Needs first |
| --- | --- | --- | --- |
| 1 | [saves_history.sql](saves_history.sql) | `save_put` keeps the copy it replaces (newest 3 per save). A new closed table. Nothing changes for a browser. | the owner's word |
| 2 | [saves_compare_and_swap.sql](saves_compare_and_swap.sql) | `save_put_if` saves only on the revision the device saw; a conflict keeps the losing game. | file 1, and a change in `src/cloud.ts` with a conflict screen |
| 3 | [home_upgrade_confirm.sql](home_upgrade_confirm.sql) | An upgrade of a claim the player already has goes back after 15 minutes unless the game confirms it. | the game sending its homes after every purchase (not written) |

**Try them without touching anything real.** Start a disposable PostgreSQL (a local socket) and run `node tools/db-test.mjs`. It loads the SQL as it is, shows the known
defects, then loads these three files and checks that they are gone, that every new table and helper is closed to browsers, and that the files apply cleanly on a database that already has data.

**If the owner agrees to a step.** Apply the file in the order above (SQL editor or migration), run the audit at the end of the findings, and record the day and time in the devlog as the other SQL files do.
Then move the changed functions into the files above this folder, so that `docs/supabase` stays the record of what runs, and turn the `KNOWN` checks of the baseline in `tools/db-test.mjs` into ordinary ones.
Every file ends in how to undo it.
