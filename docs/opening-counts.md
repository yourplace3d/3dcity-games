# Counts for the haulage opening and the pump

**Built, not switched on.** The owner, 23 December 2026, asked whether the new counts are built in now and
switched on later by one database change on his word: "Yes build the counts in". On 24 December 2026, asked
whether two more should be added (a finished list of orders with its length, and a longer band of time played):
"If u say we need them". The building session said yes to these two; they are in the same file and the same
database change.

Three new kinds of `count_play` are in the game's code ([`src/linkCount.ts`](../src/linkCount.ts)), and one new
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
| | `list5`, `list6`, `list7`, `list8`, `list9`, `list10` | a day's list of orders at Home is finished (its last order delivered, by the player or by Otto, also while the page was closed), with how many orders it had | every time |
| `otto` | `offered` | his card shown for the first time in a browser | once a browser |
| | `again` | each later showing | every time |
| | `no` | he is turned down | every time |
| | `yes1`, `yes2`, `yes3plus` | the yes, with the showing it came on | once a browser |
| `duration` | `40m` | forty minutes of active play on a page, beside `touched`, `1m`, `5m` and `20m` and counted as they are | once a page |

Functions: `countPump(word)`, `countOpening(stage)`, `countOpeningHomeTime()`, `countOpeningHarm(what)`,
`countOpeningBack()`, `countOpeningList(orders)`, `countOtto('shown' | 'no' | 'yes')`; `40m` is one more
threshold of `countTime`.

## What is kept in the browser

No count carries any of these three; the counts are words and numbers only.

- `3da-counted`: the list of what was counted once (as `opening:begin`, `otto:yes`), the same list the way to a
  first home uses.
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
itself in `3da-counted` everywhere as before. A finished list and `40m` keep nothing anywhere.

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
- **`40m`** is counted like `20m`: once a page, on the active clock (driving or walking, not paused, not on a
  card). A page loaded again starts at zero, so both lean short. `40m` over `20m` is the share of long sittings
  that went on. The older kind `time` (the band a visit was in when the page was first hidden) is unchanged,
  with `over20` as its last band.

## In a preview: a list on the screen, no database

A preview and the dev server send nothing, as before. Each word that would have been counted there is kept in
the page's memory with the active minute and second it happened at, and the developer console (`?dev`, then 🛠)
shows the list under **Counts (not sent)**. It is gone with the page. This is how a trial yields numbers:
single plays, good for timing and for seeing that each word fires.

## Switching on

One database change: paste [`supabase/play_counts_opening.sql`](supabase/play_counts_opening.sql). It was
written from the function live on the server on 23 December 2026 and stops without changing anything if the
function there is another one by then (md5 `6493d73f167672b36a719810984df64a`, the function of
[`play_counts_outcomes.sql`](supabase/play_counts_outcomes.sql)). It adds the three kinds and their word lists,
the six `list` words among them, and `40m` to the words of `duration`, and changes nothing else. The live game
of today sends none of these, so the change can be applied before the deploy without any effect on it. [`tests/playCounts.test.ts`](../tests/playCounts.test.ts) holds the word lists of the
code and of this file together.
