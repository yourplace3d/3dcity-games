# Counts for the haulage opening and the pump

**Built, not switched on.** The owner, 23 December 2026, asked whether the new counts are built in now and
switched on later by one database change on his word: "Yes build the counts in". On 24 December 2026, asked
whether two more should be added (a finished list of orders with its length, and a longer band of time played):
"If u say we need them". The building session said yes to these two; they are in the same file and the same
database change. The same day, asked whether three more counts go in with the opening's database change: "Yes
add the three counts with the opening". Those two are two of the three; the third is a driving level reached
(kind `skill`), in the same file and the same database change. And the same day, to the ecosystem session,
asked "Do you approve the three new words, with the second sending at the first later list that ends at $1,500
or more?": "Yes approved, pass it to the builder". Those are `belowcash`, `cashonly` and `cashandskill` of the
kind `opening`, in the same file and the same database change.

Four new kinds of `count_play` are in the game's code ([`src/linkCount.ts`](../src/linkCount.ts)), and one new
word of the kind `duration`. The database does not know them yet, so it drops them: nothing is counted until
[`supabase/play_counts_opening.sql`](supabase/play_counts_opening.sql) is applied, and that waits for the
owner's word. Every function below has its caller on the branch `claude/haulage-opening`. Since 24 December
2026 the opening and the pump's repair are on with no word in the address
([how](opening-build.md#as-built-the-opening-becomes-the-games-opening)), so **the live game sends these words
from the day it is deployed**; a preview and the dev server still send nothing.

**Apply the database change before the deploy, not after.** A word counted "once a browser" is noted in the
browser when it is sent, whether the database kept it or dropped it. A player who passes a stage while the
database still drops the kind is never counted for that stage.

Like every count, each is a word and a number for the day. Nothing about the player, no time in seconds, no
price, no place.

## The words

| Kind | Word | When | How often |
| --- | --- | --- | --- |
| `pump` | `shown` | the repair card on the screen | every time |
| | `free` | the opening's first repair, which costs nothing | every time |
| | `paid` | a repair paid for | every time |
| | `short` | refused for lack of money | every time |
| | `closed` | the card left without a repair | every time |
| | `paid-job`, `short-job` | the same two during a job, if a repair is allowed there (open with the owner) | every time |
| `opening` | `begin`, `lawyer`, `bank`, `home`, `delivered`, `pump`, `repaired`, `done` | a stage reached | once a browser |
| | `home-u3`, `home-3to5`, `home-5to8`, `home-over8` | the home reached: active minutes it took, as a band | once a browser |
| | `limp`, `wrecked` | the van under 35, the van wrecked. In the trial: only after the free repair, on the drives after a no to Otto. The breakdown after the first delivery is the story's and is not counted | once a page load |
| | `back-next`, `back-week` | a browser that finished the opening is here again on the next day, or on one of the seven days after | once a browser |
| | `back-sameday` | a browser that finished the opening has the game in sight again on the same day (its own calendar day), 30 minutes or more after it last had: the page opened again, or a tab left open looked at again. The "before" for Otto's later batches (the owner, 25 December 2026: "count on supabase on dates"); 30 minutes is the builder's choice | once a day for each browser |
| | `list5`, `list6`, `list7`, `list8`, `list9`, `list10` | a day's list of orders at Home is finished (its last order delivered, by the player or by Otto, also while the page was closed), with how many orders it had | every time |
| | `belowcash`, `cashonly`, `cashandskill` | the first day's list of five is finished **and paid for**: cash under $1,500; $1,500 or more at driving level 1; $1,500 or more at level 2 or higher. An opening that sent `belowcash` sends `cashonly` or `cashandskill` once more, at the first later list finished and paid for with $1,500 or more. **$1,500 and level 2 are benchmarks for research only: they fix no price and no rule of the business tree** | one word for each new opening, two at most |
| `otto` | `offered` | his offer shown for the first time in a browser. Since 25 December 2026 that is at home, as Home opens with it after the drive from the pump; until then it was a card at the pump right after the repair. So what lies between `opening` · `repaired` and `otto` · `offered` now includes a drive | once a browser |
| | `again` | each later showing (since 25 December 2026 at home too: after a no the way leads home again; also a page loaded again with the offer up) | every time |
| | `no` | he is turned down (since 25 December 2026: "I'll drive myself" on the first visit to Home, or its ×) | every time |
| | `yes1`, `yes2`, `yes3plus` | the yes, with the showing it came on | once a browser |
| `duration` | `40m` | forty minutes of active play on a page, beside `touched`, `1m`, `5m` and `20m` and counted as they are | once a page |
| `skill` | `level2`, `level3`, `level4`, `level5`, `level6`, `level7plus` | a driving level reached while playing, with the number the player reads on the banner ("Level 2"); `level7plus` is level 7 and every level after it | once a browser, each word |

Functions: `countPump(word)`, `countOpening(stage)`, `countOpeningHomeTime()`, `countOpeningHarm(what)`,
`countOpeningBack()`, `countOpeningList(orders)`, `countOpeningBench(cash, level, state)` (its rule alone:
`benchWord`), `countOtto('shown' | 'no' | 'yes')`, `countLevel(level)`; `40m` is one more threshold of `countTime`.

## What is kept in the browser

No count carries any of these three; the counts are words and numbers only.

- `3da-counted`: the list of what was counted once (as `opening:begin`, `otto:yes`, `skill:level2`), the same
  list the way to a first home uses.
- `3da-opening-day`: the day the opening was finished, like `3da-visit-day`.
- `3da-otto-asks`: how often Otto's card was shown.

**They do leave the browser with an online save.** All three begin with `3da-`, and a player who saves under a
name sends every `3da-` key with the game (`gather()` in [`src/cloud.ts`](../src/cloud.ts)), as `3da-visit-day`
and `3da-counted` go today. So for such a player the day the opening was finished and the number of times
Otto asked are stored on the server with the saved game, under that name. Loading a saved game puts its keys
in place of the browser's: an older save takes `3da-counted` and `3da-opening-day` back to what they were, and
a "once a browser" word can then be counted a second time from that browser. Keeping the three out of the save
would be one line in `cloud.ts` (its `PRIVATE` list); not done here, because saves stay as they are unless the
owner asks for it. The pump keeps nothing.

**Where nothing is sent, nothing is kept** (since the review of the opening's build, 23 December 2026). On a
preview, on the dev server and in a test browser the opening and Otto are counted for the page alone
(`pageOnly()` in `linkCount.ts`): the three keys are neither read nor written for them, "once a browser" is
once a page there, and `countOpeningBack` does nothing. So playing the opening on a preview or the dev server
leaves its own keys (`haulage-opening`, `haulage-returning`) and no `3da-` key of the counts (seen in the browser
check). **The live game is different, and is meant to be:** it sends its counts, so it keeps the three keys above,
and with an online save they travel as described. The way to a first home, which is the game as it was, notes
itself in `3da-counted` everywhere as before. A finished list and `40m` keep nothing anywhere. A level reached
is kept as the opening's stages are: in `3da-counted` in the live game, for the page alone where nothing is sent.

**The benchmark's words keep their state in the opening's own record**, not in `3da-counted`: the key
`haulage-opening` ([`src/game/opening.ts`](../src/game/opening.ts)), fields `bench` (absent: nothing sent;
`below`: `belowcash` was sent; `done`: nothing more) and `benchDue` (a list to judge is finished and not yet paid
for whole). So "once" is once for each opening, not once a browser: "Start fresh" clears the record and the
opening counts anew, and the state travels with a game saved online as the record does (`cloud.ts` sends and
takes the record's text whole, so a field it does not know is carried, and a record saved before the field
existed reads as nothing sent). No cash, no level and no day is kept for it. On a preview and the dev server the
record is kept as there, the word goes on the list, and nothing is sent.

## Reading them

- The band of the time to the home is read from the page's active clock (the one behind `duration`). A page
  loaded again on the way counts only the time after the reload, so the bands lean short. The caller can pass
  its own time.
- `back-next` is also counted as `back-week`: `back-week` over `done` is the share back within a week,
  `back-next` over `done` the share back the day after. Both undercount (a browser that keeps nothing, another
  device) and need two weeks live.
- The price of a repair is not sent. Write each price and its date in the devlog.
- **`shown` is not every stop at a pump.** A player short of cash gets no card: that stop is counted `short`
  and not `shown`, and the story's free repair is counted `free` and not `shown`. Stops with a damaged car
  are `shown + short + free`, and the share refused for lack of money is `short` over that sum: with 70
  shown and 30 short it is 30%, not 30 over 70. This is the number to watch when the price changes. (A
  `short` after a `shown`, money gone between the card and the yes, is counted in both; it should be rare.)
  `paid` over `shown` is the share of cards answered yes, `closed` over `shown` the share left.
- The opening must not send today's `journey` and `tour` words, or those series stop meaning what they mean.
  From the deploy on, `tour` and `journey` are sent only by visits the opening keeps out of (a friend's run, a
  party, an invitation, a city to guess, streets too thin for its places): their numbers fall to those visits
  and cannot be compared with the weeks before.
- **A finished list.** `list5` is the first day's list, `list6` the second day's, up to `list10`, which every
  later day sends. `list6` over `list5` is the share of players who finished a second list after a first. A list
  is counted when its last order is delivered, not when Home is next opened; where the streets yielded fewer
  than five orders the list is not counted (there is no word for it). A browser that keeps nothing plays day 1
  again and sends `list5` again.
- **Where an opening stands after its first list** (`belowcash`, `cashonly`, `cashandskill`). **$1,500 and
  driving level 2 are benchmarks for research only. They fix no price and no rule of the business tree**; they
  say how many openings reach a sum and a level by the end of the first list, and nothing in the game reads
  them. The level is the one the game shows (the game counts from 0 and shows one more).
  - **The moment is "finished and paid for"**, not "finished" as with `list5`: every order of the list is
    delivered and nothing of Otto's is owed any more, so his share for the list's last order is in the cash.
    The player's own deliveries are paid by the game at the door; Otto's are paid as Home is closed at the home.
    So where the player drives the last order and Otto is owed nothing, the word is sent at that delivery. In
    every other case (Otto drove the last order on the road or while the page was closed, or the player did
    while one of Otto's was still unpaid) it is sent as Home is next closed at the home, right after his share is
    paid. Home read away from the home pays nothing and sends nothing. The cash and the level are those of that
    moment, so what was earned or spent between the last delivery and the visit home is in it.
  - **One word for each new opening.** The three add up to the openings whose first list of five was finished
    and paid for; that is a little under the first `list5` of each opening (a player who never comes home after
    Otto's last delivery is in `list5` and not here). `list5` itself is also sent by every later play of day 1 in
    a browser that keeps nothing.
  - **The second sending.** An opening that sent `belowcash` sends once more: at the first later list (the
    second day's or any after it, whatever its length) that is finished and paid for with $1,500 or more,
    `cashonly` or `cashandskill` by the level of that moment. So `cashonly + cashandskill` holds both openings
    that were there at the first list and openings that got there later, and cannot be split by the words alone;
    `belowcash` is the number that were not there at the first list. An opening sends two of these at most.
  - **Players from before** who take the story on top of what they have get the same rule: their cash and their
    level are theirs from before, so a rich one sends `cashonly` or `cashandskill` at the first list. The words
    do not tell them from newcomers.
  - **Not judged:** an opening whose first list had fewer than five orders (thin streets: `list5` is not sent
    for it either), and a record from before this was counted that is already past its first day. Both send
    none of the three, ever. A record from before that is still on its first day is judged as any other.
  - No identifier, no balance, no history: the count is the word and a number for the day.
- **`40m`** is counted like `20m`: once a page, on the active clock (driving or walking, not paused, not on a
  card). A page loaded again starts at zero, so both lean short. `40m` over `20m` is the share of long sittings
  that went on. The older kind `time` (the band a visit was in when the page was first hidden) is unchanged,
  with `over20` as its last band.

- **A level reached** (`skill`). The word has the number the player reads: the game counts its levels from 0
  and shows one more (`levelUp()` in `src/main.ts`), so the game's level 1 is `level2`. There are 30 levels;
  `level7plus` is sent once, at the first of levels 7 to 30 a browser reaches. It is not part of the opening:
  it is counted for **every player of the live game**, also one who carries on as before and one who never sees
  the opening. `classic` is a word of previews and the dev server, where nothing is sent either way; there the
  level goes on the list like any other word. A build with its map shipped beside the page counts no level, as
  it counts no run and no time. **No backfill:** a level a browser already holds on the day of the deploy is
  never counted, so in the first weeks `level2` is mostly new players and the higher words are players from
  before moving up; `level3` over `level2` means little until the players who began after the deploy have had
  time. Where one bank of points passes two levels, only the level reached is counted. It is sent as the level
  is reached, also during the opening, where the banner stays away (the opening shows no driving skill, but
  its drives earn points). Once a browser undercounts and overcounts as the other such words do: a browser that
  keeps nothing sends a word again after a level reached again from zero, and an older save loaded can do the same.

## In a preview: a list on the screen, no database

A preview and the dev server send nothing, as before. Each word that would have been counted there is kept in
the page's memory with the active minute and second it happened at, and the developer console (`?dev`, then 🛠)
shows the list under **Counts (not sent)**. It is gone with the page. This is how a trial yields numbers:
single plays, good for timing and for seeing that each word fires.

## Switching on

One database change: paste [`supabase/play_counts_opening.sql`](supabase/play_counts_opening.sql). It was
written from the function live on the server on 23 December 2026 and stops without changing anything if the
function there is another one by then (md5 `6493d73f167672b36a719810984df64a`, the function of
[`play_counts_outcomes.sql`](supabase/play_counts_outcomes.sql)). It adds the four kinds and their word lists,
the six `list` words and the three benchmark words among them, and `40m` to the words of `duration`, and changes nothing else. The live game
of today sends none of these, so the change can be applied before the deploy without any effect on it. [`tests/playCounts.test.ts`](../tests/playCounts.test.ts) holds the word lists of the
code and of this file together.
