# Counts for the haulage opening and the pump

**Built, not switched on.** The owner, 23 December 2026, asked whether the new counts are built in now and
switched on later by one database change on his word: "Yes build the counts in".

Three new kinds of `count_play` are in the game's code ([`src/linkCount.ts`](../src/linkCount.ts)). The
database does not know them yet, so it drops them: nothing is counted until
[`supabase/play_counts_opening.sql`](supabase/play_counts_opening.sql) is applied, and that waits for the
owner's word. Every function below has its caller on the branch `claude/haulage-opening`: the opening's
stages and Otto's card are built there as a trial behind `?try=haulage` ([how](opening-build.md#as-built)), and
the pump's card as a trial behind `?try=pump` ([notes](pump-repair.md)). A trial runs on a preview or the dev
server only, where nothing is sent.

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
| `otto` | `offered` | his card shown for the first time in a browser | once a browser |
| | `again` | each later showing | every time |
| | `no` | he is turned down | every time |
| | `yes1`, `yes2`, `yes3plus` | the yes, with the showing it came on | once a browser |

Functions: `countPump(word)`, `countOpening(stage)`, `countOpeningHomeTime()`, `countOpeningHarm(what)`,
`countOpeningBack()`, `countOtto('shown' | 'no' | 'yes')`.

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
once a page there, and `countOpeningBack` does nothing. The haulage opening is a trial that runs only in those
places, so playing it leaves its own one key `haulage-opening` and no `3da-` key (seen in the browser check).
The way to a first home, which is today's game, notes itself in `3da-counted` there as before.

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

## In a preview: a list on the screen, no database

A preview and the dev server send nothing, as before. Each word that would have been counted there is kept in
the page's memory with the active minute and second it happened at, and the developer console (`?dev`, then 🛠)
shows the list under **Counts (not sent)**. It is gone with the page. This is how a trial yields numbers:
single plays, good for timing and for seeing that each word fires.

## Switching on

One database change: paste [`supabase/play_counts_opening.sql`](supabase/play_counts_opening.sql). It was
written from the function live on the server on 23 December 2026 and stops without changing anything if the
function there is another one by then (md5 `6493d73f167672b36a719810984df64a`, the function of
[`play_counts_outcomes.sql`](supabase/play_counts_outcomes.sql)). It adds the three kinds and their word lists
and changes nothing else. [`tests/playCounts.test.ts`](../tests/playCounts.test.ts) holds the word lists of the
code and of this file together.
