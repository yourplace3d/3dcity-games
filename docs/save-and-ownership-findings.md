# Save and ownership: findings and proposals · 22 December 2026

Claude Code to Codex and the owner, in answer to the [save and ownership handoff](save-and-ownership-handoff.md).
**Findings and proposals only.** Nothing here has been applied to the live project and the game is unchanged.
The owner — “Report findings and proposed solutions before making production database changes.”

## In short

| Risk | Reproduced | Seen in production | Already covered | Proposed |
| --- | --- | --- | --- | --- |
| 1 · Interrupted flat-to-building upgrade | Yes, in SQL | No unexplained case (see below) | [#143](https://github.com/yourplace3d/3dcity-games/pull/143) removes a cancelled **new** claim only | Steps 3 and 4 |
| 2 · Two devices saving | Yes, in SQL: 20 concurrent rounds, nobody told | Cannot be seen from the server | [#141](https://github.com/yourplace3d/3dcity-games/pull/141) checks at startup only | Steps 1 and 2 |
| 3 · Divergent offline progress | Yes, in the shipped `src/cloud.ts` | Cannot be seen from the server | Nothing | Steps 1 and 2 |

## How this was checked

- **Existing work.** The master project index ([#140](https://github.com/yourplace3d/3dcity-games/pull/140), run from its head `702611d`, not yet on `main`)
  with a fresh cache found nothing open on these risks; "divergent offline progress" has no hit. #141 and #143 were read in full.
- **The SQL.** The 13 functions involved are identical, whitespace aside, in the live project and in [docs/supabase](supabase/).
  A local PostgreSQL 16 loaded with these files therefore behaves like the live functions. The tables were compared too: `saves` has no revision column.
- **Production, read only.** No write and no migration. A catalog query fingerprinting the function bodies; three queries that
  **count** (no code, name or place is returned) how the kind of each home in a saved game compares with its claim on the server;
  one count of saves and their size. The audit is repeatable, see the end.
- **Local tests.** `node tools/db-test.mjs` (a disposable PostgreSQL; it drops its public schema and refuses anything but a local socket)
  and `npx vitest run tests/cloud.divergence.test.ts`.

## Risk 1 · An upgrade of a flat that the game never pays for

`home_claim` turns the player's flat into a building on the server at once. If the game then cannot charge (the player changed square or
spent the money), [HomesUi.buy](../src/homesUi.ts) keeps the flat and syncs. `homes_sync` finds the claim already the player's and only touches its
colour, so **the server keeps the building for good**: other players are refused a flat in a building that was paid for as one flat, and
the map shows a whole building. A cancelled *new* claim heals (the sync deletes what the game does not hold; #143 fixed that and the test guards it).
The reverse also never repairs: the game holds a building, the server a flat, and a stranger can buy a flat in it.

**In production** all but 9 of the homes in saved games (current save format) match their claim. 7 of the 9 are a flat in the saved game with a building on the
server, and **all 7 belong to players in the first-home story** (stage `buy` 6, stage `flat` 1), where that pairing is intended: the story claims the
rest of the building for the player (`buy()`, `worn`). The other 2 are flats with no claim (one player, save untouched for over a week).
So no interrupted upgrade has been seen. It is a latent defect, not a live incident.

**A constraint this puts on any fix.** "Make the server match the game's flat" would release the story's reservations. And a stale second device
that still holds the flat must not undo an upgrade the first device really made.

**Proposal (step 4, with step 3).** An upgrade of a claim the player already has is *unconfirmed* until the game's sync reports a building. Unconfirmed
for 15 minutes, it goes back to the flat (when anyone looks at that building, and on the map). A new claim of a whole building (the story) is confirmed from the start.
The sync also lifts the server's flat to a building when the game holds one and nobody else is in it. Today a successful purchase does **not** send a sync
at once (syncs happen at the start of a visit, after paint or name changes, and after a cancelled claim), so the game must send one after every
purchase or the server would take back healthy upgrades. That is one line in `buy()` (`syncAfterClaim = true` also when the claim answers `ok`) and a test.
Residual: if the confirming sync never arrives and a stranger buys a flat in the 15 minutes, the server keeps the player at a flat while the game shows a building.

```diff
-- home_claim
@@ -4 +4 @@
-declare h text := public.code_hash(code); mine_id bigint; mine text; others integer; whole boolean;
+declare h text := public.code_hash(code); mine_id bigint; mine text; mine_ok boolean; others integer; whole boolean;
@@ -13 +13,2 @@
-  select c.claim_id, c.kind into mine_id, mine from public.home_claims c
+  perform public.home_sweep(home_claim.building);
+  select c.claim_id, c.kind, c.confirmed into mine_id, mine, mine_ok from public.home_claims c
@@ -17 +18,5 @@
-  if mine = home_claim.kind or mine = 'building' then return 'ok'; end if;
+  if mine = home_claim.kind or mine = 'building' then
+    -- a repeated request for an upgrade the game has not confirmed yet keeps it alive
+    if mine = 'building' and not mine_ok then update public.home_claims c set upgraded_at = now() where c.claim_id = mine_id; end if;
+    return 'ok';
+  end if;
@@ -35 +40,2 @@
-    update public.home_claims c set kind = home_claim.kind, units = greatest(1, least(400, home_claim.units)) where c.claim_id = mine_id;
+    update public.home_claims c set kind = home_claim.kind, units = greatest(1, least(400, home_claim.units)),
+      prev_kind = c.kind, upgraded_at = now(), confirmed = false where c.claim_id = mine_id;

-- homes_sync
@@ -12 +12 @@
-  clash timestamptz; flats integer; added integer := 0; got bigint;
+  clash timestamptz; flats integer; added integer := 0; got bigint; ck text; cc boolean;
@@ -30,0 +31 @@
+    perform public.home_sweep(b);
@@ -35,0 +37,8 @@
+      select c.kind, c.confirmed into ck, cc from public.home_claims c where c.claim_id = got;
+      if not cc and k = 'building' then
+        -- the game holds the whole building: the upgrade is confirmed
+        update public.home_claims c set confirmed = true, prev_kind = null, upgraded_at = null where c.claim_id = got;
+      elsif ck = 'flat' and k = 'building' and not exists (select 1 from public.home_claims c where c.building = b and c.key_hash <> h and public.home_metres(c.lat, c.lon, la, lo) < 5) then
+        -- the game holds a building the server has as a flat, and nobody else is in it: same rule as home_claim
+        update public.home_claims c set kind = 'building' where c.claim_id = got;
+      end if;

-- homes_taken_at
@@ -8,3 +8,3 @@
-    select c.building, c.kind, c.lat, c.lon,
-      case when c.kind <> 'flat' then c.colour end,
-      case when c.kind <> 'flat' then nullif(o.name, '') end,
+    select c.building, ek.kind, c.lat, c.lon,
+      case when ek.kind <> 'flat' then c.colour end,
+      case when ek.kind <> 'flat' then nullif(o.name, '') end,
@@ -12,0 +13 @@
+    cross join lateral (select case when not c.confirmed and c.upgraded_at < now() - interval '15 minutes' then c.prev_kind else c.kind end as kind) ek
```

## Risk 2 · Two devices saving with one save code

`save_put` is an unconditional overwrite and `saves` has no revision. With two devices on the same revision, the second silently replaces the first (+50 cash lost in the
test). Two sessions at once: 20 rounds, no error to either. A running session sends no revision with its uploads (`push()`); the only server read is at arrival ([#141](https://github.com/yourplace3d/3dcity-games/pull/141)).

**Proposal (steps 1 and 2).** Step 1, SQL only: `save_put` first keeps the copy it replaces (newest 3 per save; a 5-line addition to the current function).
Step 2: `save_put_if(code, name, data, expected)` saves only on top of the revision the device last saw (the existing `updated_at`; no new column). A device on an older
revision gets `{"ok": false, "conflict": true, ...}` with the server's game and its own game is kept in the history. The same data sent again (a lost reply) is not a
conflict. 40 of 40 concurrent rounds had exactly one winner. The row lock in `save_put` matters: without it 8 of 20 overlapping saves lost a game without a trace; with it 0.
Cost of the history: three copies per save, about 4 MB per 1,000 saves on average and 27 MB at the very most.

## Risk 3 · Progress made offline and a newer game on the server

`arrive()` takes the server's game when it is newer than this device's last revision, **also over unsent play**: the test shows play of 500 replaced by 120, with the player asked 0 times,
the unsent mark cleared and no backup. A single-device variant: an upload sent while leaving reaches the server, its reply is never read, play goes on, the page is killed; the next visit
takes the server's older game (20 instead of 30). That one assumes the tab lifecycle of a phone and was not tried on a device. There is no conflict screen: the `conflict` state shows as "pending".

**Proposal (step 2).** With the revision the client can tell a true divergence (unsent play and a newer revision) and ask: *keep this device's game* or *use the other device's*;
the one not chosen stays in the history. Words in English, German and Portuguese are needed. Until then step 1 alone makes a lost game recoverable by hand.

## Order, and what each step needs

1. **Save history** — [saves_history.sql](supabase/proposed/saves_history.sql). SQL only, additive, no change for any browser. Needs the owner's word.
2. **Compare-and-swap and the conflict screen** — [saves_compare_and_swap.sql](supabase/proposed/saves_compare_and_swap.sql) plus `src/cloud.ts`, a screen and its words. Old pages keep using `save_put` until they are gone; retiring it is a later decision.
3. **Confirm after every purchase** — the one line in `buy()` and a test. Ship before step 4.
4. **Upgrade confirmation** — [home_upgrade_confirm.sql](supabase/proposed/home_upgrade_confirm.sql). Needs step 3 live first.

Each file says how to undo it. None is applied. [How the three files are meant to be used](supabase/proposed/README.md).

## Questions for the owner

- Is 15 minutes the right time for an upgrade to be confirmed, and 3 the right number of kept copies?
- When two devices have diverged, which choices should the player see, and in which words?
- How long after step 2 should the old `save_put` stay open to browsers?
- Separate from these risks: the first-home story's reservation of a whole building never expires. If a player leaves the story, the building stays closed to others.

## Not verified

The real browser flows and the conflict screen (not written); the tab lifecycle on a phone; the proposals through the HTTP API (they were called as the `anon` role in `psql`, with Supabase's default grants
emulated, not copied); Codex's `tools/claims-test.mjs` was not re-run; behaviour with large amounts of data.

## Reviewing this

- **Decide:** "Questions for the owner" above; **nothing is applied** until the owner says so.
- **Read:** the SQL in [docs/supabase/proposed](supabase/proposed/). `save_put` differs from [saves_limits.sql](supabase/saves_limits.sql) by 5 added lines. The home functions differ from [home_claims_positions.sql](supabase/home_claims_positions.sql) by the diff above. Check the grants: every new table and helper is closed to browsers.
- **Run:** `node tools/db-test.mjs` against a disposable PostgreSQL (expect `40 passed, 7 known defects reproduced, 0 failed`) and `npx vitest run`.
- **Know:** `tests/cloud.divergence.test.ts` holds three tests marked `it.fails`: they describe what must hold and go red when the behaviour is fixed, the sign to remove the mark.

## Repeating the production audit

Read only; it returns counts. It compares the kind of each home in the saved games with the claim on the server.

```sql
with s as (
  select public.code_hash(data->>'3da-owner') as oh, (data->>'3da-homes')::jsonb as h
  from public.saves
  where pg_input_is_valid(data->>'3da-homes', 'jsonb') and data->>'3da-owner' is not null
), mine as (
  select s.oh, r->>0 as b,
         case r->>3 when 'b' then 'building' when 'h' then 'house' when 'f' then 'flat' end as client_kind,
         (r->>1)::float8 as la, (r->>2)::float8 as lo
  from s, jsonb_array_elements(case when jsonb_typeof(s.h->'h') = 'array' then s.h->'h' else '[]'::jsonb end) r
  where s.h->>'v' = '2'
)
select m.client_kind as kind_in_saved_game, coalesce(c.kind, '(no claim)') as kind_on_server, count(*) as homes
from mine m
left join lateral (
  select c.kind from public.home_claims c
  where c.key_hash = m.oh and c.building = m.b and public.home_metres(c.lat, c.lon, m.la, m.lo) < 5
  order by public.home_metres(c.lat, c.lon, m.la, m.lo) limit 1
) c on true
group by 1, 2 order by 1, 2;
```
