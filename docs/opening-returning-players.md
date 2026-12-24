# The haulage opening: players with a save from before

Written 24 December 2026 by the Claude session "serene-sagan" as a build plan. **Nothing of it is built, and
only the first section is the owner's.** Everything else is this plan's proposal, marked as such, or an open
question for him ([the list](#questions-only-the-owner-can-answer)). His answers of the same day to the first
round of questions are built in.

Not to be confused with [players who come back](plan-returning-players.md) of 23 November, which is about rent,
the bank mission and the menu.

**Read, not run.** The code was read on `claude/haulage-opening` at `3e28c7dc` (its source files are those of
`958fc9f2`; the commit after it added a document only). File and line numbers below are from there; each names
the function too, since lines move. Nothing was run, played or measured, no SQL was sent to the database, and the
sizes in days are estimates.

## The owner's word

**The owner, 24 December 2026:** "We will need an implementation of old save games. Choice tree like this, not a
first time seen player or with save game existing before date of release. Either continue play as is or learn
about the story (enter story mode restart fresh or take your riches in your save game and continue ) when
missions played feedback request on those come back players, link to discord offered if possible short message
in game to me or email address"

What that decides:

- Players with a game from before get a choice. Newcomers do not.
- First level: continue to play as it is, or learn about the story.
- Second level, after "learn about the story": restart fresh, or take the riches of the save and continue.
- When the story's missions are played, these players are asked for feedback, with the link to the Discord.

Earlier, on another subject, he said that importing old saved games "will be an extra step in losing active
players" (20 December, in **Now**): a reason to keep this to two short cards.

### His answers to this plan's questions, 24 December 2026

| Asked | The owner | What it settles |
| --- | --- | --- |
| Who gets the choice: a browser only seen before too? | "Exactly but seen before browser of course also connected to release date" | Both conditions hang on the release: a browser seen before it, or a save from before it. A browser that only looked once before the release gets the card too. |
| First level: continue as is, or learn about the story? | "Right question is, keep game as is online or does it just mean transferring players without having the story and just leave them free to play. However it should get a reminder for not having changed?" | **Not settled: a question back to us.** Answered in [section 2](#continue-as-is-one-game-or-the-old-version-kept-online), with a recommendation. That a player who did not change gets a reminder is his. |
| Second level: start fresh, or take your riches? | "Exactly" | The second level stands as read. |
| Feedback asked after the story's missions? | "Exactly" | Stands as read. |
| What "riches" carries into the story | "do what you deem easier to implement" | Left to the build. Worked out in [section 2](#take-your-riches-and-continue-which-way-is-easier). |
| Start fresh: is the old save kept? | He pointed back to the first question: what it costs, and the space. | Not settled. The cost is in [section 2](#restart-fresh-the-smallest-rules-proposed). |
| A message to him | "Discord goes in the other question is what feels more like not leaving the game?" | The Discord link is decided. Box or mail link is open, judged on that question in [section 4](#the-second-way-beside-discord-what-feels-more-like-not-leaving-the-game). |
| Asked once, or reachable later? | "Always on restart/load" | For a player who continued as is, the offer comes again at every start or load. How lightly is this plan's proposal ([section 3](#the-reminder-at-every-start-or-load)). |

## The owner's decisions on this plan · 24 December 2026

Said to the building session on the plan's questions; each is his answer in his words.

| Question | The owner | What it means for the build |
| --- | --- | --- |
| One game, no old version kept online | "Yes" | "Continue as is" is the same new build with the story left off. |
| A light reminder at every load, not the full card each time | "Yes" | The card once; afterwards a button on the start screen and a line in the menu. |
| A rich player still sees the minus gag, nothing taken, and gets the flat, the van and Otto on top | "Yes" | As proposed. |
| The money a game from before shows | "I would say as we did the -750 anyway only as a gag. The money fo an old save shows for this exact moment as wel 750 when the rent is payed by Otto the normal count comes back as anyways it only starts then for new players as well to differ" | From the bank to Otto's line at the gate the cash reads minus $750 for these players too; when Otto has paid, their own count shows again. Display only, nothing taken. |
| Their old story afterwards | "As the story will be continuing new chapters i understand the old chapters are just gone. So it s only about keeping what stays in game cars buildings trophies (so old story goes with old version of game)" | **This replaces default 6.** The old story does not come back after the opening. What is kept is what stays in the game: cars, buildings, trophies. Of the two fixes in section 2, the one that brings the old story back is not wanted; the home's repair package still is. |
| When feedback is asked | "Both when first time not given follow up on restart" | Asked at both moments (the next visit, and after the first job following the opening); where none was given, asked again at a restart. How often it may come back is not said: the trial stops after the first follow-up unless he says more. |
| The text box | "I d like the text box but the question is how many characters can be added without becoming too much?" | The box is wanted. Proposed: 500 characters, about five sentences, which fits the card on a phone without scrolling and stays small for him to read; a counter under the box. His word for the length and for applying the database change is still needed. |
| The table | "Write the new sql table" | Written as [`docs/supabase/feedback.sql`](supabase/feedback.sql): proposed only, not applied, not run. |
| The box's length, shown 300 and 500 side by side by the menus session | "300 else discord can be added at the end something more to say? direct feedback discord" | **300 characters in the game.** After "Send", the thank-you asks "Something more to say?" with a button to the Discord (that placing is the menus session's reading of "at the end"). The proposed table keeps 500 as its ceiling so that a longer box later needs no database change. This corrects "500 fits the card on a phone": at 320 × 568 it does not (the menus session measured it). |
| The second card's button for taking the game along | "Just say bring my game" | The button carries only its name: no explanation, no sums. |
| "See the story" yellow and first on the first card, "Carry on as before" below | "Yes" | As drawn. |
| The drawings | "Let s merge it with the story builders so they can use this" | They are on `main` of the private multiplayer repository, `docs/ecosystem/opening/home-returning/` (merge `097768a`); its README's "For the build" lists seven findings against #151 to take in. The last four rows were said to the menus and HUD session on 24 December and read at that source. |
| Who works on it | "Coordinate task and first review with codex. Prompt instructions for the sessions you d need use indexer" | See [the prompts](opening-returning-prompts.md). |

## 1. Telling a returning player from a newcomer

### What a browser keeps

Every key is in `localStorage`. The game's own are `drive-it-3d` and everything that starts with `3da-`: that is
exactly the set an online save carries and replaces (`src/cloud.ts` 85–96 `gather`, 225–244 `apply`; the same
test in `src/devEarly.ts` 19 `gameKey`).

| Key | Where | Holds | A date in it? |
| --- | --- | --- | --- |
| `drive-it-3d` | `src/main.ts` 92, 445–448 `save`; `src/playerSave.ts` 3 | cash, deliveries made, the place last started | no |
| `3da-coached` | `src/main.ts` 1523–1530 | `'1'` once the first-time tour is done | no |
| `3da-visit-day` | `src/linkCount.ts` 197–218 `countVisit` | the day of the **last** counted visit | yes, but not the first |
| `3da-story` | `src/game/story.ts` 35, 110–135 | the chapter open, chapters done with their day, `first`: the day the story began | yes (device clock) |
| `3da-homes` | `src/game/homes.ts` 45, 329–346, 381–386 | each home with what was paid and when bought (`at`, ms), the day rent was last paid | yes (device clock) |
| `3da-bank` | `src/game/bank.ts` 14, 59–61 | savings | no |
| `3da-garage` | `src/game/garage.ts` 40, 76–100 | garages bought and cars kept, each with `at` | yes (device clock) |
| `3da-staff` | `src/game/staff.ts` 27, 67–90 | routes, hired drivers (`since`), what they brought today | yes (device clock) |
| `3da-depot`, `3da-company`, `3da-relationships` | `src/game/depot.ts` 24, `company.ts` 40, `relationships.ts` 8 | the depot and its board, the company's record book, people and shops known | days |
| `3da-skill` | `src/game/skill.ts` 31–43, 170 | skill points (the level is worked out from them) | no |
| `3da-trophies` | `src/trophies.ts` 27, 154–158 | each trophy with the day earned, places played | yes (device clock) |
| `3da-points`, `3da-pointsnote`, `3da-rentnotes` | `src/game/homePoints.ts` 27, `src/homesUi.ts` 52–54 | home points, how often two notes were shown | days |
| `3da-events`, `3da-reno`, `3da-mission`, `3da-movein`, `3da-bell`, `3da-banklesson`, `3da-party`, `3da-windows`, `3da-rooms`, `3da-xmas` | `src/game/events.ts` 19, `renovation.ts` 35–37, `moveIn.ts` 18, `doorbell.ts` 22, `bankMission.ts` 16, `party.ts` 22, `windows.ts` 27 and 42, `christmas.ts` 303 | what is under way at the homes and in the missions | some days |
| `3da-owner`, `3da-owner-show` | `src/claims.ts` 22–24 | the owner code under which homes are claimed on the server | no |
| `3da-scores`, `3da-name` | `src/scores.ts` 18–19 | this browser's scoreboard (`at`, ms) and the last name typed | yes (device clock) |
| `3da-save-code`, `-name`, `-at`, `-dirty` | `src/cloud.ts` 20–26 | saving online: the code, the name, the server's time of the **last** upload | last upload only |
| `3da-counted`, `3da-opening-day`, `3da-otto-asks`, `3da-discord` | `src/linkCount.ts` 332, 424, 508; `src/discord.ts` 28 | what was already counted; the day the opening was finished (written only in a game that sends counts, 438–444) | one day |
| settings: `3da-lang`, `3da-sound`, `3da-mode`, `3da-turnview`, `3da-turnview-touch`, `3da-minimap-corner`, `3da-name-tags`, `3da-beaten`, `3da-guess-seen`, `3da-film-*`, `3da-no-saving`, `3da-full-key` | `src/i18n.ts` 34, `sound.ts` 33, `main.ts` 215, 2438–2439, 2998, 1856, `teamUi.ts` 80, `guess.ts` 27, `films.ts` 14–17, `main.ts` 3168–3176, `full.ts` 15 | how the game is set up | no |
| outside the save: `haulage-opening`, `drive-it-3d-route`, `drive-it-3d-fps`, `3da.radio.v1`, `dev-console*` | `src/game/opening.ts` 21, `main.ts` 240 and 258, `radio/preferences.ts` 4, `devEarly.ts` 12–14 | the opening's one record; three settings | no |

**Online saves** (`src/cloud.ts`, Supabase functions `save_get`, `save_put`, `save_delete`) are the same keys
under a save code, nothing more. The server knows `created_at` and `updated_at` of a save
(`docs/supabase/saves_and_rooms.sql`), but `save_get` gives the browser only the name, the data and `updated_at`
(`cloud.ts` 206–212), and `updated_at` moves with every upload.

**Today's "first visit" logic:** `coached()` (`main.ts` 1523–1530) decides the tour (1175–1178) and the short
start screen (`firstLook`, 1537). `countVisit` (`linkCount.ts` 197–218) calls a browser "back" when
`3da-visit-day` or `drive-it-3d` is there. `cloud.ts` 258–260 `hasGame` asks before a device link replaces a
game. The story ticks silently what a player already has (`story.ts` 421–436 `begin`). **No "card for a player
from before" exists** in the code; the build plan lists it under "Later".

### Is there a date to compare with the release?

Not one that can be trusted. No key holds the day a browser was first seen. The dates that exist (the story's
`first`, a home's `at`, a trophy's day, a score's `at`) are the device's own clock, are missing in a save that
never got that far, and `3da-visit-day` and `3da-save-at` are overwritten on every visit.

### Proposed: recognise by what is missing, not by a date

"Connected to release date" (the owner, above) can be kept without storing or comparing a date: the first time
a browser opens the build that has the opening, it is sorted once and the answer is written down. From that
moment on the release lies behind it. So a browser from before the release is **a browser that holds anything of
the game and no trace of the opening**, a save from before it is the same with a game in it, and it stays right
whatever day the opening goes live.

One pure function, read **once as the page opens**: after `cloudArrive` has had its turn (`main.ts` 3181, so that
a game loaded from a device link is judged too) and before any place is started (`main.ts` 3223 on). It must not
run later: the game writes `drive-it-3d` as soon as a place starts, which "would look like an earlier visit"
(the comment at `linkCount.ts` 199).

In this order:

1. The answer is already kept (the new key below): use it.
2. The opening was begun or finished here (`begun(loadRecord())`, `opening.ts` 168), or `3da-opening-day` is
   there (it travels in an online save, so a second device that loads a game whose opening is done is not asked
   again): **in the story**, no card.
3. Something of the game is there: a visit day (`3da-visit-day`: the browser was seen), `3da-coached` is `'1'`,
   `drive-it-3d`, a home (`3da-homes`), savings (`3da-bank`), a garage or car (`3da-garage`) or a story
   (`3da-story`): **from before**, the card is due. Whether there is anything to carry (a delivery, cash, a home)
   is noted beside it, for the second card's words.
4. Anything else: **a newcomer**. Written down at once as such, so that a first visit that ends on a thin map
   with today's tour (`opening.begin()` false, `main.ts` 1162) is not taken for a returning player next time.

A new key, `haulage-returning`, holds the answer: `{ v: 1, choice: 'new' | 'asis' | 'fresh' | 'riches', asked: n,
feedback: '' | 'shown' | 'done' }`. Its name is outside `3da-` for the reason the opening's own key is
(`opening.ts` 10–12): no online save carries it and none replaces it. No day is kept in it.

Three things to know:

- **A browser seen before with nothing played** gets the card, on his word. It has nothing to continue and no
  riches, so for it "start fresh" and "bring my game" come to the same; proposed: its second card has one way in
  ("Play the story") and nothing is set aside.
- **A language alone** (`3da-lang`) is not "seen": whether the game writes it without a touch was not checked,
  so the visit day is the mark.
- **The opening's record at go-live.** For the trial the record lives outside the save. If it stays there when
  the opening is live, a player's online save will not say that the opening was played, apart from
  `3da-opening-day`. That is a decision of the go-live step, not of this plan; rule 2 above works either way.

## 2. What a save holds, and what the story would collide with

**The opening as built today** (`docs/opening-build.md` on the build's branch, "Rules of the trial that are not
decisions") is gentler than its outline: the minus is shown and nothing is taken (`opening.ts` 176–179
`debtText`: "−$750" whatever the cash); the van is a car in the world, not a garage record; the flat is the spot
the visit starts at, not a home record; Otto is a flag in the opening's record, not a hire; the law is off while
it runs (`openingUi.ts` 464 `lawOff`); the stations' cards wait (`openingUi.ts` 233 `offerWait`). Rule 13 there:
with the switch on the opening runs for **any** browser whose record is not done, with or without a save. This
plan replaces that rule with the choice.

| In the save | Entering the story with it: what happens today (read) | Proposed for "take your riches" |
| --- | --- | --- |
| Cash (`drive-it-3d`) | Untouched. From the bank to Otto's line the cash box reads −$750 instead of the real sum (`main.ts` 2079). Otto's rent ($72, `openingUi.ts` 729), his share ($96, 625) and the deliveries' pay are added. | Keep. The gag hides a rich player's cash for one drive: [question 4](#questions-only-the-owner-can-answer). |
| Savings (`3da-bank`) | Untouched. The opening's bank is a card; whether the map's own bank also opens its pay-in screen for a player with cash as they stop there was **not checked**. | Keep; the browser check must look. |
| Homes, rent, home points | Untouched. The day's rent comes in as on any visit. The homes' cards wait while the opening runs (`offersBlocked`, `main.ts` 1197). | Keep. Nothing is given: the inherited flat is not a home record yet. |
| A home's package under way (`3da-reno`) | **Collision.** `openingUi.ts` 450 sets `game.special = null` on every step once the opening was begun, also after it is done: a repair package for a flat is never handed out again while the switch is on. | Lift it once the opening is done. |
| Story chapter (`3da-story`) | **Collision.** `storyQuiet()` (`main.ts` 2928–2934) keeps today's story quiet for a browser that began or finished the opening: a player at chapter 7 would never see chapter 8. The first-home invitation is held back the same way (`main.ts` 2582). | After `done`, the story goes on where it stood. During the opening it stays quiet. |
| Garage and kept cars | Untouched; the garage's panel waits while the opening runs (`tutoring()`, `main.ts` 131). The van is not kept. | Keep. |
| Hired drivers, depot, company | Untouched; quiet while the opening runs (the same `tutoring()`). Whether hired drivers go on earning during the opening was **not checked**. | Keep. Otto is one more voice, not a hire, as built. |
| Skill and level, trophies | Untouched; they go on counting. | Keep. |
| Tour done (`3da-coached`) | Stays `'1'`; the opening shows its own first lines. | Keep. |
| Fines | None while the opening runs, as for everyone. | Keep: a few minutes without fines harm nothing. |
| Homes claimed on the server (`3da-owner`) | Untouched. | Keep. |

### "Take your riches and continue": which way is easier

The owner, 24 December: "do what you deem easier to implement". Two ways were weighed against the code.

| | On top: the story plays over the save | Set aside: the story plays on a clean game, the save joins at the end |
| --- | --- | --- |
| What exists | The trial runs this way today for any browser with a game (rule 13; "A carried-over save" in the build's notes; a tester's save with cash is why `debtText` ignores the cash, `opening.ts` 171–179). | The keep-and-swap of "restart fresh" below, which is needed anyway. |
| What must be built | The two fixes of the table above. | The same two fixes, since after the join the old story and the opening's record meet again; a join (the story's cash and deliveries added to the old game, up to `MAX_CASH`, `game.ts` 339); a page start for it, because the modules read their keys once as the page opens, either right after Otto's last card or put off to the next visit. |
| What the player sees | Their cash, homes and cars all the way, the minus over the cash for one drive. | Cash 0 and no homes until the story ends: riches taken along that are not there. |
| What is lost | Nothing. | Rent and drivers' pay for every day the story takes: both are paid by the day one comes back and "a day missed is not made up" (`homes.ts` 3–4). Saving online is off meanwhile. A player who leaves mid-story sits in the clean game until the menu's switch. |
| Risk | Old games differ (a chapter open, a repair under way, a party, hired drivers) and each can meet the opening. Most are already kept quiet while it runs (`tutoring()`, `offersBlocked()`, `storyQuiet()`); three things were not checked ([below](#not-checked)). | One path, the newcomer's, which the build's browser check already plays. |

**So the guess that setting the save aside is easier is not borne out by the code: on top is less to build and
takes nothing from the player.** It is what this plan builds. Setting aside stays the way out if the browser
check with a rich game finds more collisions than the two known; the slot it needs exists by then.

The rules, on top (proposed):

1. The save is not changed by the choice. The opening plays over it, as built.
2. Nothing is taken and nothing is reset. What the story hands out is cash only: the rent, Otto's share, the
   deliveries' pay (about $300 to $500 in all, an estimate from the constants in `opening.ts` 26–41).
3. While the opening runs, what is quiet for a newcomer is quiet for them.
4. When it is done, everything of theirs is back: the story at its chapter, the homes' packages, the cards. This
   needs the two fixes in the table, each with a test that fails before it.
5. When later builds make the flat a home, the van a kept car or Otto a hire, a player with riches gets them **on
   top**, free, and nothing of theirs is replaced or moved (the home town stays where the first home was bought:
   `bank.ts` 27–30). That belongs to those builds; it is written here so that it is not forgotten.

### "Restart fresh": the smallest rules (proposed)

Whether the old game is kept is not settled: the owner pointed back to what it costs. The cost first.

- **Space, in the browser:** one more key with the old game as text. A game that is saved online is at most
  120,000 characters (`cloud.ts` 28, `fitsOnline` 99); how big real games are was not measured. A browser gives
  a site about 5 million characters (a general figure, not measured here). The copy costs the owner nothing: no
  server, no database.
- **Space, on the server:** none for the copy. If the player saved online, the old game's row stays as it is. If
  they then save the fresh game under a name, that is a second row; the server holds up to 20,000 and deletes
  one not changed for six months (`docs/supabase/saves_limits.sql`).
- **Work:** the keep-and-swap is about half a day of the build (estimate) and is the same code the set-aside
  way of riches would use.
- **Not keeping it** costs a player who regrets the tap everything they had, with no way back, unless they had
  saved online and still hold the device link.

Proposed: keep it. The rules:

1. **The old game is kept in this browser** under one more key outside the save, `haulage-before`: every game key
   as text, with the four keys of saving online. For good, until the player throws it away. If it cannot be
   written, nothing is removed and the card says so (as `cloud.ts` 224–255 puts back what it could not replace).
2. Then the progress keys are removed, the settings stay (language, sound, view, name, this browser's
   scoreboard, films seen, what was counted), and the page starts again (`location.reload()`, as after a device
   link, `main.ts` 3181): several modules read their keys once as the page opens.
3. **An online save goes with the old game.** The fresh game starts with saving off; otherwise its first upload
   would overwrite the old game on the server. The old copy on the server is left alone and is deleted there
   after six months without a change; the copy in the browser does not depend on it, and a player who switches
   back later is asked to save again (the game's own "missing" path, `cloud.ts` 106–108, 192–199). Homes claimed
   on the server stay claimed under the old owner code.
4. **The way back** is a line in the menu: "Switch to my old game". It swaps the two: the fresh game goes into
   the slot, the old one comes back, the page starts again. Nothing is ever deleted by a tap.
5. The fresh game is a newcomer's from there on, counted as "fresh".

### "Continue as is": one game, or the old version kept online?

The owner, 24 December: "Right question is, keep game as is online or does it just mean transferring players
without having the story and just leave them free to play. However it should get a reminder for not having
changed?"

| | The old version kept online beside the new one | One game: the new build, the story left off for them |
| --- | --- | --- |
| What it is | Today's build frozen at a second address; "as is" sends the player there. | "As is" is one answer kept in the browser. The opening does not start by itself; everything else is the current game. |
| Space | About 7 MB of files (the `dist` folder of this checkout, measured with `du`; not the build that is live). Not the cost that matters. | None. |
| The save | The game is uploaded to one folder of one site (`.github/workflows/pages.yml`, "Deploy the game"). A second folder on the same site shares the browser's store with the first, since a browser keeps it per site, not per folder: **both builds would read and write the same game.** The old one rewrites keys by its own rules and can drop what a newer build added to them. On another site it starts empty, and each browser's game has to be carried over, as was done once (`tools/carry-in.js`). | One game, one set of keys, as today. |
| The database | Both builds call the same functions for saves, homes claimed, scores and counts (`cloud.ts` 16, `linkCount.ts` 43–44). Every later change to one of them has to keep the frozen build working, for as long as it is online. Their counts land in the same words and cannot be told apart. | One caller. |
| Upkeep | Two builds to keep working: a fault in the old one is fixed twice or stays. The deploy uploads one folder and would need a second target. Nothing new ever reaches the players there. | Today's story and tour stay in the code for as long as such players exist: chapters 1 to 3 cannot be taken out at go-live. That is code already written and tested. |
| The reminder he asks for | Needs a change to the frozen build, or a line only on the new one, which they no longer open. | A line in the same game, at every start. |

**Recommended: one game, no old version. The code does not speak against it; it speaks for it.** `wanted`
(`openingUi.ts` 241–247) already decides for each visit whether the opening owns it, and with a "no" the game is
today's: tour done, story at its chapter, free to play. Proposed, not decided.

The rules for one game (proposed):

1. The answer is written down once. The **card** comes once.
2. The opening never starts by itself in this browser (`wanted` gets one more condition).
3. **A reminder at every start or load**, on his word ("Always on restart/load"), until they enter the story:
   [section 3](#the-reminder-at-every-start-or-load).

## 3. The cards

Two levels, as he drew them. Both use the card the game has (`missionCard`, `main.ts` 1226–1262: a title, a
text, two buttons and a third that "answers nothing: the card comes again another time"); it works before a
place is loaded (it only touches `game` when there is one). Whether it lies over the start screen as it should
was not checked: the browser check looks.

**Where in the start flow.** As the page opens, over the start screen, before a city is chosen and before a
place in the address starts by itself (`main.ts` 3223 on). So the answer is known when `opening.wanted` is asked
(981), and "fresh" can start the page again before anything was played.

**Not on a visit that has its own start:** a friend's run (`?c=`), a party (`?p=`), an invitation or a Christmas
wish, a city to guess (`?g=`), a baked page: the list `wanted` already has. Such a visit plays as today, writes
nothing, and the card comes on the next plain visit. **The Christmas run** (until 26 December, `main.ts` 998):
after "as is" it starts as today; after the other two the opening takes the visit's first place, as it does for
everyone (1020–1023).

### The reminder at every start or load

**The owner, 24 December 2026:** "Always on restart/load", and of a player who did not change: "it should get a
reminder".

Decided: a player who continued as is meets the offer again at every start or load. **How is this plan's
proposal:** it should remind without standing in the way, so the card comes the first time only, and afterwards:

- **on the start screen,** one button under "Back to the game" (`index.html` 188–189), on every page load: "The
  new story: play it". It opens the second card;
- **where a visit starts straight in a place** (an address with a place in it, `main.ts` 3223 on, so the start
  screen is never seen): one line over the game once the place's name has been read, once a page load, which
  opens the second card when tapped (`later(text, kind, ms, tap)`, `main.ts` 530; on touch the house button
  takes the tap, 455–462). Not during a friend's run, a party or a city to guess;
- **in the menu's first tab,** the same line, always there (`index.html` 257).

"Not now" on the second card closes it and changes nothing: the reminder is there again at the next load. The
heavier reading, the full card at every load, is one line to change if he wants it; it would stand before every
visit of a player who has said no.

### The words (drafts, for the owner to change)

| | English | German | Portuguese |
| --- | --- | --- | --- |
| Card 1, over the title | Welcome back | Willkommen zurück | Que bom te ver de novo |
| Card 1, title | The game has a new beginning | Das Spiel hat einen neuen Anfang | O jogo tem um novo começo |
| Card 1, text | A short story now opens the game: you inherit your uncle's haulage company. Your game is still here. | Eine kurze Geschichte eröffnet jetzt das Spiel: Du erbst die Spedition deines Onkels. Dein Spiel ist noch da. | Agora o jogo começa com uma história curta: você herda a transportadora do seu tio. Seu jogo continua aqui. |
| Card 1, first button | Carry on as before | Weiter wie bisher | Continuar como antes |
| Card 1, second button | See the story | Die Geschichte ansehen | Ver a história |
| Card 2, title | How do you want to start it? | Wie willst du sie beginnen? | Como você quer começar? |
| Card 2, text | Start fresh: a new game from zero. Your old game is kept, and the menu takes you back to it. Or bring your game: your money, homes and cars stay, and the story plays on top. | Neu anfangen: ein neues Spiel von null. Dein altes Spiel bleibt erhalten, im Menü kommst du zurück. Oder nimm dein Spiel mit: Geld, Wohnungen und Autos bleiben, die Geschichte kommt dazu. | Começar do zero: um jogo novo. Seu jogo antigo fica guardado, e o menu leva você de volta. Ou traga seu jogo: dinheiro, casas e carros ficam, e a história vem junto. |
| Card 2, first button | Start fresh | Neu anfangen | Começar do zero |
| Card 2, second button | Bring my game | Mein Spiel mitnehmen | Trazer meu jogo |
| Card 2, third button | Not now | Jetzt nicht | Agora não |
| Reminder: start screen and menu | The new story: play it | Die neue Geschichte: jetzt spielen | A nova história: jogar |
| Reminder: the line over the game | A new story opens the game now. Tap to play it. | Das Spiel beginnt jetzt mit einer neuen Geschichte. Tippe, um sie zu spielen. | O jogo agora começa com uma história nova. Toque pra jogar. |
| Card 2 for a browser with nothing to bring: its one button | Play the story | Die Geschichte spielen | Jogar a história |
| Menu, after "fresh" | Switch to my old game | Zu meinem alten Spiel wechseln | Trocar pro meu jogo antigo |
| Menu, after a switch back | Switch to my new game | Zu meinem neuen Spiel wechseln | Trocar pro meu jogo novo |
| Before a switch | Switch games? The other one is kept. | Spiel wechseln? Das andere bleibt erhalten. | Trocar de jogo? O outro fica guardado. |
| "Fresh" could not keep the old game | Your old game could not be kept here, so nothing was changed. | Dein altes Spiel konnte hier nicht aufbewahrt werden, deshalb wurde nichts geändert. | Não deu pra guardar seu jogo antigo aqui, então nada mudou. |

"Not now" exists in all three files (`notNow`). The rest are new keys in `src/lang/en.ts`, `de.ts` and `pt.ts`.

## 4. The feedback request

Decided (the owner, 24 December 2026, "Exactly"): these players are asked after the story's missions. And:
"Discord goes in". The moment and the words are proposals.

**Who and when.** Players whose choice was "fresh" or "riches", once, after the opening's last card (Otto's
report at home, `openingUi.ts` 615–641 `close`, where `done` is counted). Not in the same moment: that card's
button leads to the next job, and the build's browser check holds that no card comes up for 60 seconds after it.
Proposed: one card at the start of the next visit, or when the first job after the opening has ended, whichever
comes first; and a line on the menu's first tab for as long as it was not answered.

**What exists.** `src/discord.ts`: the invite (`INVITE`, 24), a link that opens it in a new tab and counts the
click once for each browser and place (`inviteLink`, 76–90; `countDiscord`, `linkCount.ts` 250–252), the line on
the menu and on the start screen (`menuLine`, 105–109). The server counts the places "1" to "8" and "menu" and
puts every other word under "other" (`docs/supabase/play_counts_opening.sql`, the line for `discord`); "start"
already lands there (`discord.ts` 11–13). **There is no feedback form and no `mailto:` anywhere in the game**
(searched `src/` and `index.html`; the only "feedback" is the benchmark page's own status line).

**The card's words (drafts).**

| | English | German | Portuguese |
| --- | --- | --- | --- |
| Title | You knew the game before | Du kanntest das Spiel schon | Você já conhecia o jogo |
| Text | How was the new beginning? One sentence helps. | Wie war der neue Anfang? Ein Satz hilft schon. | Como foi o novo começo? Uma frase já ajuda. |
| Discord button | Tell us on Discord | Auf Discord schreiben | Contar no Discord |
| Mail button (b) | Write an email | E-Mail schreiben | Escrever um e-mail |
| Box (c), under it | Stored without your name or anything about you. Please write no names or addresses. | Wird ohne deinen Namen und ohne Angaben zu dir gespeichert. Bitte keine Namen oder Adressen schreiben. | Fica guardado sem seu nome e sem nada sobre você. Não escreva nomes nem endereços. |
| Box (c), button and answers | Send · Thank you. · That did not go through. Discord works too. | Senden · Danke. · Das kam nicht an. Discord geht auch. | Enviar · Obrigado. · Não chegou. No Discord também dá. |
| Third button | Not now | Jetzt nicht | Agora não |

### The second way beside Discord: what feels more like not leaving the game?

**The owner, 24 December 2026:** "Discord goes in the other question is what feels more like not leaving the
game?" So (a) is in, and (b) and (c) are weighed on his question first, then on cost.

| | (a) Discord link: decided | (b) An email link | (c) A text box, kept in the database |
| --- | --- | --- | --- |
| What it is | The card with the button above, built on `inviteLink`. | A second button, a `mailto:` link with a subject line. The address is a constant that hides the button while it is empty, as `INVITE` does. | A box for up to 500 characters on the card; a new server function stores the text. |
| Does the player leave the game? | Yes: a new tab (`discord.ts` 78–80), and an account there. | Yes: the mail program opens over the game, on a phone the game goes to the background. Where no mail program is set up the button does nothing, or the system asks to set one up. | **No.** Typed and sent on the card, a "Thank you", and the game goes on. |
| Cost (estimate) | Half a day. | Half a day more. | One and a half to two days more, and applying the database change. |
| Risk | Few will write; what they write is public there. | The address is readable by anyone in the game's files, for good: spam, and it cannot be taken back. A reply shows his mail name; a sender shows theirs to him. The game itself stores nothing. | Free text can hold personal things whatever the line under it says, so the game no longer "keeps nothing about the player" without a footnote: the README's sentence on counts (line 507) and any privacy text of the site need a line (the site's own was not read). Anyone with the page's public key can call the function: the daily limit protects the database, not the inbox, and someone can use it up. Somebody has to read the table. |
| Needs from the owner | Nothing new. Perhaps a channel for it. | An address he is willing to show publicly, best one made for the game. **None is written in this plan or in the code until he names it.** | His word for a new table and function; his word to apply it; where he wants to read the messages; how long they are kept. |

**On his question the box wins clearly; the mail link leaves the game as much as Discord does and adds a public
address.** Recommended: Discord in the trial now, the box as the second way on his word for the database change,
no mail link.

### (c) as proposed SQL: not applied, not run, needs the owner's word

In the house style of `docs/supabase/` (tables closed, everything through one function, limits inside it). It
would live there as `feedback.sql` with "Proposed only" on top, as `play_counts_opening.sql` does.

```sql
-- Proposed only. Apply separately after the owner's word. Nothing of this is on the server.
-- A short message from a player to the owner, written in the game after the haulage opening.
-- What is kept: the day (UTC), which request it answers, the player's choice (fresh or riches), the language
-- of the game, and the text. No name, no code, no address, no time of day, nothing that ties two messages
-- together. The table is closed; a browser can only add a row through feedback_put().
-- Limits: 3 to 500 characters; 200 messages a day in all (two calls at the same instant may pass it by one);
-- messages older than a year are deleted as new ones come.
begin;

create table public.feedback (
  id bigint generated always as identity primary key,
  day date not null,
  topic text not null check (topic in ('opening-back')),
  choice text not null check (choice in ('', 'fresh', 'riches')),
  lang text not null check (lang in ('en', 'de', 'pt')),
  body text not null check (char_length(body) between 3 and 500)
);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;

-- Answers 'ok', 'no' (not a message the game sends) or 'full' (enough for today).
create function public.feedback_put(topic text, choice text, lang text, body text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  b text := btrim(regexp_replace(coalesce(feedback_put.body, ''), '[[:cntrl:]]+', ' ', 'g'));
  today date := (now() at time zone 'utc')::date;
begin
  if feedback_put.topic is distinct from 'opening-back' then return 'no'; end if;
  if char_length(b) < 3 or char_length(b) > 500 then return 'no'; end if;
  if (select count(*) from public.feedback f where f.day = today) >= 200 then return 'full'; end if;
  delete from public.feedback f where f.day < today - 365;
  insert into public.feedback (day, topic, choice, lang, body) values (
    today, 'opening-back',
    case when feedback_put.choice in ('fresh', 'riches') then feedback_put.choice else '' end,
    case when feedback_put.lang in ('en', 'de', 'pt') then feedback_put.lang else 'en' end,
    b);
  return 'ok';
end $$;
revoke all on function public.feedback_put(text, text, text, text) from public, authenticated;
grant execute on function public.feedback_put(text, text, text, text) to anon;

commit;
```

In the game it would go through `call()` (`cloud.ts` 57–68), with `feedback_put` added to `WRITES` (47) so that
a preview never writes; once for each browser (kept in `haulage-returning`); and where the server answers
anything but "ok" the card says so and points to the Discord.

## 5. Counting, checks, order, questions

### What to count

Counts are a word and a number for the day (`src/linkCount.ts` 1–37). On a preview and the dev server nothing is
sent; each word is listed in the developer console under "Counts (not sent)" (147–152), so **the trial can be
read without any database change.**

Proposed: one new kind, `returning`, with its words listed beside the others in `linkCount.ts` and in
`tests/playCounts.test.ts`:

- `asked` (the first card shown, once a browser), `asis`, `story` (the second card opened), `fresh`, `riches`,
  `later`;
- `remind-start`, `remind-line`, `remind-menu`: the second card opened from the start screen's button, the line
  over the game or the menu (how often the reminder is shown is not counted: it is every load); `swap` (a
  switch between the old and the fresh game);
- `done-fresh`, `done-riches`: the opening finished by such a player. Without them `opening: done` mixes
  newcomers and players from before;
- `fb-shown`, `fb-discord`, `fb-later`, and with (b) and (c) `fb-mail`, `fb-sent`.

**What needs a database change, on the owner's word:** the live server drops a kind it does not list, so
`returning` counts nothing live until one line of `count_play` is extended, in a file like
`play_counts_opening.sql`, written from the function then on the server, after that file is applied. A click on
the Discord from the feedback card can go through `inviteLink('back', …)` today, but the server puts it under
"other" together with "start"; telling them apart is the same change. (c) is a database change of its own.

### Tests (`npx vitest run`)

- `tests/returning.test.ts`, for the rules module: an empty store is a newcomer, and so is a language alone; a visit day alone is "from before" with nothing to
  bring; the tour done, a delivery, a home, savings, a garage or a story each make "from before"; an opening begun, or `3da-opening-day`, makes "in the story"; a kept answer wins; a
  damaged value never throws.
- Keeping and swapping: after "fresh" the slot holds every game key exactly, the settings are still there, the
  four keys of saving online are in the slot and not in the store, `haulage-*` keys are untouched; a swap and a
  swap back give the first store again, byte for byte; a store that refuses the write changes nothing.
- The two fixes of section 2, each failing before it: the story is not quiet after `done` for "riches"; a
  home's package is offered again after `done`.
- `tests/opening.test.ts`: `wanted` is false after "as is" and for a card not yet answered.
- `tests/playCounts.test.ts`: the new words. The three language files hold the same keys.

### Browser checks

A new `tools/returning-test.mjs` beside `tools/opening-test.mjs` (same stand-in map, same dev server; the
working tree is left alone while it runs), with a seeded old game:

- the first card, its words in the three languages, over the start screen, on a phone 390 px wide (pictures of
  both cards);
- "Carry on as before": today's game, no opening, no card after a reload; after every reload the button on the
  start screen, with a place in the address the line over the game once, and the line in the menu, each opening
  the second card; none of them holds the game;
- a browser with a visit day and nothing played: the first card, and a second card with one button;
- "Start fresh": the page starts again, cash 0, the opening at the lawyer, the old game in the slot, saving
  online off; "Switch to my old game" brings back every key;
- "Bring my game": cash, homes, savings and cars unchanged up to `done` apart from what the opening pays; the
  bank's own screen does not get in the way; after `done` the story is at its old chapter and a home's package
  is handed out;
- a friend's run, a party and a city to guess in the address: no card, their own start, and the card on the
  next plain visit; a fresh browser: no card; the switch off: no card and no new key;
- the feedback card once, at the moment chosen, and the click listed under "Counts (not sent)".

`tools/opening-test.mjs` and `tools/first-minute-test.mjs` must pass unchanged with and without the switch.

### The order to build it in (a trial on the preview, behind `?try=haulage`)

On the build's branch or one from it, in its pull request ("trial, preview only, keep open"). Days are
estimates, not measured; about five in all.

1. **The rules, no screen** (one day): `src/game/returning.ts` with the recognition, the list of progress keys
   and settings, keep and swap; its tests. Nothing calls it yet.
2. **A way to fake an old game** (half a day). Three exist or are near: a preview's first visit copies the live
   game's progress into its own store (`tools/preview-storage.js` 5–6), so the owner's own browser **is** a
   player from before on the preview; the developer console loads saved states before anything reads the store
   (`src/devEarly.ts` 33–46, `src/devConsole.ts` "Saved states"); and, new, a word `?first5&try=haulage,oldsave`
   that seeds a small old game in the memory-only store, as `seedCompany` does (`src/companyTrial.ts` 39–61).
   `?try=haulage,again` (`src/openingTrial.ts` 17–22) also forgets `haulage-returning`, but never the slot.
3. **The two cards, the words, the wiring** (one day): after `main.ts` 3181; the condition in `wanted`; the
   reminder in its three places.
4. **Fresh and riches** (one day): the reload, saving online set aside, the two fixes with their tests.
5. **The feedback card, way (a), and the counts' words** (half a day).
6. **The browser check and the phone pictures** (one day). Then the devlog entry, and the lines "For Now" in
   the pull request.
7. **Only on the owner's word, each on its own:** an address for (b); the table for (c); the database line for
   the counts; and, with the go-live step, the same cards without the switch.

### Questions only the owner can answer

**Answered on 24 December** ([his words](#his-answers-to-this-plans-questions-24-december-2026)): who gets the
choice; the second level; feedback after the missions; Discord; riches left to the build; the offer at every
start or load.

**Still open.** Each with the default this plan builds into the trial if he says nothing. A trial rule is not a
decision.

1. **One game, or the old version kept online?** His own question. Recommended and the default: one game; "as
   is" is the same new build with the story left off and the save free to play; no old version.
2. **The reminder at every start or load: a light one, or the card each time?** Default: the card once, then a
   button on the start screen, one line over the game where there is no start screen, and a line in the menu.
3. **"Restart fresh": is the old game kept?** It costs no server space and about half a day of work. Default:
   kept in the browser for good, with a menu line that switches between the two; an online save stays with the
   old game.
4. **Riches, on top:** the build's choice, as he left it. Does the minus still show for a rich player? Default:
   yes, the gag as it is, one drive long, nothing taken.
5. **What does the story give a player who has more than the uncle left?** Default: the same cash as everyone
   (rent, Otto's share, pay); and once the flat, the van and Otto become real, they are added on top, free.
6. **What happens to their old story afterwards?** Default: it goes on at the chapter where it stood.
7. **When is feedback asked?** Default: once, at the next visit or after the first job that follows the
   opening, never right on Otto's last card.
8. **The second way to write to him:** the box in the game is the one that does not leave the game. It needs a
   new table: his word for the change and for applying it. Default: not built until then; Discord only.
9. **An email link?** Not recommended. Default: none; it would need an address he is willing to show publicly.
10. **May the choices be counted?** One more line in the database's list of words. Default: built, listed on
    the preview, sent nowhere until he says so.
11. **The words** of both cards, the reminder and the feedback card, in three languages. Default: the drafts.
12. **A game loaded on a second device after the story was played on the first:** asked again there? Default:
    no, as soon as the game it loads says the opening is done.
13. **A browser seen before with nothing played:** one way into the story on its second card instead of two?
    Default: yes, since it has nothing to bring.

## Not checked

Nothing was run. Whether the card lies over the start screen; whether the map's bank opens its own screen during
the opening for a player with cash; whether hired drivers earn while the opening runs; whether the opening's
deliveries bring home points; how big a real old game is in characters; the site's privacy text; the function
`count_play` as it is on the server today; whether the game writes a language into the browser before a visitor
touches anything; the size of the build that is live; how much a browser's store holds on the phones players use. The SQL above was written from the files in `docs/supabase/`, not
tried against a database.
