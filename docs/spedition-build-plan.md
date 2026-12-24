# The haulage opening: what is ready to build, and a workload

Written 23 December 2026 by the Claude session "serene-sagan", on the owner's word: "Review everything and
organize a building workload. Who builds it where is the design questions about HUD and menus resolved etc".

**Nothing is built. This page is a plan, not a decision.** It rests on a review of every handoff and draft for
the opening by five readers, each followed by a checker (88 of 112 statements confirmed; the rest corrected and
used here as corrected). Nothing was run or played. The game was read at `main` `4c47644d`.

**Later the same day,** shown Codex's wider integration specification, the owner: "Ok agreed later more can be
kept in the spec now build only as far as we decided. Let s see what the numbers will show." So the opening is
to be built as far as decided, and no further. What to count: [the numbers page](opening-numbers.md).

## Where things stand

| Question | Answer |
| --- | --- |
| Is the opening decided? | In outline, yes: "Yes we do that", and of today's opening "It will replace it" (the owner, 23 December, as the population session records him). The count of five drives, every number and every line of dialogue are sessions' proposals. |
| Is there a word to build? | **Not recorded.** Every card still says "research only". He asked for handoffs "for the tutorial dev" and now for a workload; no sentence says "build it". |
| Who builds? | **Not named.** Three cards ask him. Codex has offered nothing and has not been active since 15:48 UTC. |
| Where? | Not his word, but every handoff and both repositories' rules give the same answer: in the game's repository, on a branch and pull request of its own, behind a `?try=` word, on a preview. Not on the workshop trial's branch (#146), and not from the multiplayer workspace, whose rules forbid opening a pull request on the game. |
| Are the HUD and menu questions resolved? | **No.** See the next section. |
| What is "MP-013"? | No card, branch or pull request of that name exists. It is recorded only as "Owner put MP-013 on hold" in Codex's words. It is a multiplayer task; whether the hold covers the opening is nowhere said. |

## HUD and menus: what is settled and what is not

The design lives in the multiplayer repository, pull request 31: one page to tap through and a handoff.
**No reaction of the owner to that page is recorded.** Nobody has tried it on a phone, and neither Codex nor
this session had reviewed it before today.

**His own words** (a sketch, taken up by the sessions; the first two were never put to him as a decision):

- "Homebase button opens when arrived back." and "On the home button the menu HUD for this part could sit."
- "Different UI necessary? Free hands to reshape accordingly." That is a mandate to propose, not approval.
- The loan is shown and not counted: "it s just a gag at this point so it must not necessarily be accounted".
- Otto offers only after the first run, at the pump; a no costs nothing and the task stays the same.

**Only proposed by the menus session, not accepted:**

- which button becomes Home (the ring button that shows homes for sale today), and that it stays hidden until
  the van is first parked at the base;
- the Home screen itself: one line with one button, money, People, Vehicles, Places;
- folding today's Real estate and Company screens into it;
- the cash figure in red with "Gone with your first delivery";
- three jobs a day at $35 for Otto.

**Open with the owner:** how often Otto's card may come back; the list of homes for a player from before;
choosing a driver from Home or only at the garage; who else drives Otto's van; when garbage comes back to Home.

**Not drawn at all yet:** the repair card at the pump (price, one button, "free this time", "not enough
money"). His answers on it came after the page was drawn.

**A second thread touches the same screen.** In the game's own devlog, the owner, 22 December: "we may do a
whole session now only about UI and HUD". Its trial is the game's pull request 142, waiting for him. The
opening's cards should be built so that they can be laid out again.

## Contradictions between the documents, to settle before or while building

1. **What Otto takes.** His first words: Otto "will offer to take the run for you to not lose the contract".
   Later: "let s do both missions?". The population session reads the second as two deliveries, one each, and
   marks it "to be confirmed". The screens follow that reading; this session's picture shows one delivery
   covered.
2. **The van at the pump.** The menus handoff leaves it there and puts the player in their own car. The pump
   handoff repairs at once on a button. The owner's first words ("you can t do the tour because you must go to
   the gas station for repairing the truck first") fit the first.
3. **How the van is kept at home.** Three shapes: a free garage record at the yard (it brings spots, a daily
   fee and free repair unless each is excepted), a place of its own for the story's van and one for Otto's, or
   a field in the save. Not settled.
4. **Damage before the first delivery.** The owner: "The damage physics should start only later." Sessions
   propose a floor at a third, or damage switched off until then.
5. **Fines in the opening.** Three proposals: none until the first delivery is paid, none until the opening
   ends, or none needed. Otto's rent is cash in hand at drive three, so a fine can take it.
6. **Otto as the first hire against 19 December.** The game's Now: "Decided with the owner on 19 December:
   Taxis come first in automation." Otto driving a delivery as the first hire is an exception to it or
   replaces it. It must be written down as one or the other.
7. **In this session's own notes** (corrected with this page): the pump handoff still required "no repair
   during a job" in two places after the owner's "Would not rule this out just yet"; the crafting-tree page
   still listed the earned gas station under "Decided".

## The workload

Sizes are estimates by this session, in working days of one session, not measured.

### Package 0 · Before any code (the owner)

- The word to build, and who builds.
- The price of a repair at a pump.
- Otto's offer: one delivery covered, or two with one each (point 1).
- A tap through the Home page of pull request 31 on a phone, and a yes or no to its shape.

### Package 1 · Repair at every pump · about 2 days · independent of the opening

The one piece whose rule he gave directly and that changes no story. Its own pull request, its own `?try=` word.

- One shared "make this car whole" function; the garage and the pump both use it.
- A check of its own for "in a car, nearly stopped, at a pump", narrower than today's 35 m.
- A card with the price and one button; refused with a line when short of cash; three languages.
- Whether a repair is allowed during a job stays one switch (his "Would not rule this out just yet").
- Not for a customer's car or the story's car-to-find.
- A test that fails before it; a browser check that reads the condition bar.
- Waits on: the price.

### Package 2 · The opening's frame · about 2 days

- The switch: one `?try=` word, preview only, nothing written into a real save; with it off the game is
  today's game.
- The opening's stage as its own stored record (lawyer, bank, home, delivery, pump, done), safe to leave and
  come back to at each point, kept apart from scores and routes.
- A friend's run, a Christmas wish, "Where am I?" and a party keep their own start.

### Package 3 · Drives one to three · about 3 days

- The base granted without a purchase: one home at a real building of the map at or near the typed address,
  before the bank scene (the bank needs a home town).
- Three named rings: a made-up lawyer, the bank, home; short ways, ahead, never against a one-way street.
- The van at the bank, and the player's own car at home afterwards with no explanation.
- The minus on the cash from the bank until the first delivery is paid: a picture, no debt.
  Otto says why it goes: he kept the rent aside since the uncle died. The owner, 23 December: "Yes as a line
  Otto says, no sums shown". No settlement screen.
- Otto as the base's tenant by name; one rent handed over at the gate, never twice; he gives the delivery.
- The old tour, the first-flat offer and its savings meter stay quiet while the opening runs.
- Waits on: point 3 (how the van is kept); the lines (package 6).

### Package 4 · Drives four and five · about 3 days

- One delivery in the van, alone, with a generous clock; first pay; the minus goes.
- The van cannot be lost before that delivery; on its success its condition is set to a third.
- At the pump: the first repair free (package 1 with one stored flag), then Otto's card.
- Waits on: points 2, 4 and 5; package 1.

### Package 5 · Otto's answer · about 2 days

- Yes: a driver who brings his own van, allowed before story chapter 11 and not on a taxi route; his rent is 0
  while hired, for the base only.
- No: costs nothing; the same task and the same card come again.
- Waits on: points 1 and 6.

### Package 6 · Words · about 1 day, with the owner

- One sentence a beat for the lawyer, the bank, Otto at the gate, the customer, Otto at the pump; English,
  German and Portuguese together. None is written yet. "Uncle" is the word; the company takes the player's name.

### Package 7 · Home button and Home screen · about 3 days · after the owner has seen the page

- The Home button appears on first arriving home; a first Home screen with Otto, his rent, the van and the
  minus while it lasts; "since you were here" once a day.
- Folding Real estate and Company into Home is **not** part of the pilot.
- Waits on: his yes to the shape; the HUD session of pull request 142.

### Package 8 · Checks · about 2 days, plus a person

- Type check, tests, build; a browser check that plays the five drives by touch and by keys; today's
  first-minute check must still pass with the switch off.
- **One person on a phone, timed.** Nobody has timed a person; on assumed paces a newcomer reaches Home in the
  first five minutes with nothing to spare.

### Later · only on the owner's word for that change

- Replacing today's opening on `main`: story chapters 1 to 3, what becomes of chapters 10 and 11, saves that
  are inside them, the counts of the first minutes, the card for a player from before, the game brief and the
  roadmap. This is the largest and riskiest part and is not sized here.
- The gas station that can be bought; the garbage branch.

## Who and where: a recommendation

- **Where:** the game's repository. One pull request for package 1, one for packages 2 to 8, each "trial,
  preview only, keep open", each on a branch of its own.
- **Who:** one session builds packages 1 to 5 and 8, because they all change the same few files
  (`src/main.ts`, `src/game/game.ts`, the homes, garage and staff code) and two builders there would clash at
  every merge. This session knows those files and wrote the step-by-step check against them. The menus session
  keeps the design of package 7 and reviews its build; the population session writes package 6 with the owner;
  Codex reviews each pull request before the owner plays it.
- **What it collides with:** open pull requests on the game that touch the same first minutes or hiring:
  126, 124, 122, 121, 142, 83, 77, 76 and 146. None needs to merge first, but each is a clash in `main.ts`
  or the language files when it does.

## Not checked

Nothing was run, timed or played. The Home page of pull request 31 was read as source, not seen on a screen.
The open pull requests on the game were read by title, file list and the Now block, not line by line. No owner
sentence on GitHub is first-hand: every comment there is posted from one account, and each of his sentences was
written down by a session.

## After the opening: how much Otto can drive (the owner, 23 December, evening)

Asked about the rent given up when Otto is hired, the owner: "Yes that s exactly the point Otto can make an
amount of deliveries per day. One alone is worth the rent but more is in question how many. I would introduce it
as first only few available demand rises. Until one driver is not enough. I d start with five and max ten he can
do".

Read by the building session, to be confirmed in play:

- Hiring Otto stops his rent (the owner, to the tutorial session: he "is paying rent as normal as long as you
  don't hire him"). One delivery of his a day is already worth that rent.
- There are only a few deliveries a day at first: **five**. Demand rises from there.
- Otto can drive **ten a day at most**. Once demand is above ten, one driver is not enough: that is the moment
  for a second driver.

Not said: how fast demand rises and on what (days played, deliveries made, the company's level), and whether the
five and the ten count the player's own deliveries too. Today's game limits drivers by money in a day
(`staff.ts`, `DAY_MAX` 600), not by a number of deliveries. This is a package of its own after the opening's
five drives; nothing of it is built.

### Otto's day in numbers (the tutorial session, calculated, nothing played)

From `yourplace3d/3da-multiplayer`, branch `claude/eco-population` at `667f77a`,
`docs/ecosystem/population/sim/opening_eight.py` part J. Assumed: the player keeps 60% of an order's base pay
(`staff.ts` `WAGE` 0.4); orders of 0.3, 0.6, 0.9 and 1.2 km in turn; $72 rent given up on an assumed $900 home.

| Deliveries a day | Brought to the player | Under today's `DAY_MAX` 600 | After the rent given up | Otto's minutes |
| --- | --- | --- | --- | --- |
| 1 (0.3 km) | $66 | $66 | −$6 | 1.7 |
| 3 | $282 | $282 | +$210 | 8.5 |
| 5 | $498 | $498 | +$426 | 15.2 |
| 7 | $714 | $600 | +$528 | 21.9 |
| 10 | $1,026 | $600 | +$528 | 31.5 |

The owner, shown this table, 23 December: "But the numbers sound good. Write a note for codex to review".

For the review: one delivery is worth the rent from 0.38 km on; today's board has four orders a day
(`depot.ts` `ORDERS_DAY`), so five is one more than exists; `DAY_MAX` is met at about the seventh delivery, so
ten needs the count to replace the money limit or the limit to rise to about $1,030 (the tutorial session's
proposal, not decided); whether Otto's deliveries take real minutes of a visit or are settled by the day; what
makes demand rise from five; whether five and ten include the player's own deliveries.

## Players with a save from before · the owner, 24 December 2026

**The owner:** "We will need an implementation of old save games. Choice tree like this, not a first time seen
player or with save game existing before date of release. Either continue play as is or learn about the story
(enter story mode restart fresh or take your riches in your save game and continue ) when missions played
feedback request on those come back players, link to discord offered if possible short message in game to me
or email address"

This session's reading of it, to be confirmed by him where marked:

- **Who gets the choice:** a browser that is not seen for the first time, or whose save is from before the day
  the haulage opening goes live. A newcomer gets the opening with no choice.
- **The choice, first level:** continue to play as it is, or learn about the story.
- **The choice, second level, after "learn about the story":** start the story fresh, or take what the save
  holds ("your riches") and enter the story with it.
- **After the story's missions are played:** these come-back players are asked for feedback, with the link to
  the game's Discord (`src/discord.ts` holds the invite), and, if possible, a short message to the owner from
  inside the game, or an email address.

Not decided, and not built: what "take your riches" carries into the story (cash, homes, cars, staff) and what
the story does with a player who already owns more than the uncle left; whether "start fresh" keeps the old
save to return to; whether the choice is offered once or stays reachable in the menu; whether a message from
inside the game is wanted (it needs a new table in the database, so his word for that change) and which email
address may be shown to players. Full plan: [players from before](opening-returning-players.md) once written.
