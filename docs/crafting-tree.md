# The crafting tree: handoff (23 December 2026)

Written by session_01SDAhzGodewHNkeJDj9BdwW for whoever takes this on next. It holds what the owner said about
a crafting tree on 22 and 23 December, what follows from it, what the game already has, and what is open.
**Nothing in this page is built, and only the lines under "Decided" are decisions.** The workshop trial
(pull request #146, `?try=works`) is the one piece that exists; its engineering notes are in `HANDOFF.md`.

## Changed on 23 December: delivery first, garbage later

**This section is newer than everything below it and wins where they differ**, including against the lines
under "Decided" further down about the gas station being earned and being the first step.
What is ready to build and in what order: [the build plan](spedition-build-plan.md).

After this page was written the owner exchanged the first step. As Codex reports him in the private
multiplayer repository (pull request 28 there): the game opens with an uncle's small haulage company and an old
delivery van, and "Garbage may be even level 3 or 4 as it s complex and needs more than one person".

The owner to this session, 23 December, asked whether this page should be marked superseded: "It s not an
error just an exchange ... delivery is easier needs no bins explanation. Follow rule complexity slowly built
up. commit to this"

So:

- **The rule: complexity is built up slowly.** The first thing a player runs is the simplest one that needs
  no explaining. Each later step adds one thing.
- **Deliveries come first.** A haulage company with one van needs no parts, no bins and no crew.
- **The garbage truck stays, as a later branch.** What is written below about it is not withdrawn; it is not
  the start. It needs more than one person, which is what makes it later.
- **The gas station comes later, and is bought.** The owner, 23 December, asked whether it is still earned
  through a story mission and owned at a later level: "It should be able to be bought later yes." So it is
  not part of the opening, where the pump is only where the van is repaired. On that repair he said the same
  day: "Every pump as a rule", and then "pumps do not repair for free i just meant every pump can do the job";
  see [the handoff](pump-repair.md). His earlier lines below
  ("You earn the gas station through the story mission", "The station is yours") are from before the
  exchange: that the player can own it stands; whether a story mission still has a part in it, he has not
  said. At which level and for how much is open.

**Later the same day,** the owner's answers as the population session records them in the multiplayer
repository (pull request 28 there; known here through that session, not said to this one):

- The haulage opening is confirmed, "Yes we do that", and of today's opening: "It will replace it". That is a
  decision on the design. Nothing is built, and going live remains his word.
- The loan is a gag: "With the first delivery after the loan was taken the minus is gone ... it s just a gag
  at this point so it must not necessarily be accounted". No debt is kept or repaid.
- Why the minus goes: Otto has kept the rent aside since the uncle died, and that pays off the bank. The owner
  to this session, 23 December, asked whether Otto's saved-up rent pays off the $750 and how: "Yes as a line
  Otto says, no sums shown". So it is one sentence of Otto's. No settlement screen, no added sums, no ledger.
- Saying no to Otto costs nothing: "the task stays same until the offer is accepted besides that nothing it
  is the tutorial".
- Otto at the gate: "He does offer the delivery and starts the tutorial doesn t he?"
- Names: "Just use the word uncle. The player s name can be taken for the name of the company".
- The player's own car: at home when needed, "no explanation game magic".

![The haulage opening: the first five drives](spedition-opening.svg)

The picture is the working sequence as Codex gives it on pull request 28 of the multiplayer repository; it is
research, and nothing in it is built.

A check of the haulage opening against the live game, step by step, is in the multiplayer repository as a
comment on pull request 19 there (23 December).

![The garbage-truck branch, now a later one](crafting-tree-garbage-truck.svg)

## Decided by the owner

22 December:
- "Yes we go as long as not necessary without an extra server. For now the worktree can be bound to a player
  and the "second" currency stays with the save game."
- A friend's help runs over link buttons: "accept the mission let know... mission done rewar let know link
  buttons". "If not we had the fallback to npc".

23 December:
- The model is a tree like the "Soul of Eternity" crafting tree of a Terraria mod, which the owner showed:
  "that one is pretty elaborated. We don t need that right now, but that s where we can want to go. And we
  can build also one after the other."
- What a branch gives: "with each branch you get (in case of soul of eternity) a skill or a certain
  enhancement, that s what id like to have for us too. Well not skills but say we already have some unicorn
  cars. Let s say you want to have it you get when fulfilling the full delivery chain and having these items
  necessary to craft it."
- The first branch (since exchanged, see above: now a later one): "You want to have the garbage truck, therefore you need the garbage company. You ll need a
  repetitive part ( say for all trucks) fetching tires a chassis somehwere (someone selling an old car on a
  scrap metal market something) you need part of the can lifting engine you ll need some cans you ll need at
  least two employers, you ll need somewhere to get fuel. and then you can set up your garbe truck and then
  you can hand off the tasks to friends or npc".
- The start: "Maybe the first thing you ll need to have is the gas station. A mission about one is coming up
  in story mode and every tile has one as we ruled."
- "You earn the gas station through the story mission."
- "The station is yours."

The owner also wrote "More realism (maybe we need to push back on that )": how real the chain should be is
open, and pushing back is invited.

## How the example tree is read

One item at the bottom; a handful of big branches, each a theme; each theme piece made of many ordinary items;
every line ends at a source in the world (a boss, a chest, a merchant), so the tree is a map of things to go
and do; stations gate where a join can be made; harder items are marked. It reuses what the game already has
and gives it a second purpose.

## The garbage-truck branch, as proposed from those words (a later branch now)

1. The story mission at the pump: the player earns the gas station, and it is theirs.
2. With the station, a garbage company can be set up in a building the player owns.
3. Parts every truck needs, the part that repeats for later trucks: a chassis (an old vehicle, a scrap
   market), tyres, fuel (from the player's station).
4. Parts only this truck needs: the can-lifting gear, bins.
5. Two employees.
6. The truck is built at the company. The reward is the vehicle and its own kind of work.
7. The player drives the round once, then hands it to a friend (by link) or to a driver.

A next truck reuses step 3 and swaps the company and step 4.

## What the game has today that this can stand on

- **Special cars earned by a mission** (`src/game/specials.ts`): three won by delivering one without a dent,
  then for sale at the garage, and three hidden gems won by a mission of their own. One gem is a rubbish
  truck (driving level 6, never for sale): a prize for one player, with no company, crew or paid round.
  (Corrected 23 December: this line first said there was none.) Car kinds are sedan, sport, van, police, bus,
  tram, train (`src/game/cars.ts`).
- **Employees** (`src/game/staff.ts`): tenants of the player's homes work as drivers on routes the player
  has driven once.
- **Fuel stations** (`src/game/services.ts`): places from the map that hand out supply jobs. Owning one does
  not exist.
- **The pump in the story** (`src/game/story.ts`, `docs/brainstorm-story.md`): a person at the fuel station
  nearest the first home ("Mira · the pump"). The brainstorm has her saving to buy the station herself; with
  "The station is yours" that sketch changes, for instance to her running it for the player. Not decided.
- **The workshop trial** (`src/game/works.ts`, `src/worksUi.ts`): one building the player owns, loads fetched
  in town, a friend by link or a driver. Its bakery and roastery are stand-ins. It is the pattern of one join.
- The multiplayer prototypes (a separate repository) have chains of goods and fictional building roles; how
  the tree stands next to them is not settled.

## Proposed by the session, not decided

- Parts are fetched, not manufactured: three or four fetch missions, no tree under each part.
- Fuel is a gate (you need the station to build trucks), not a tank that runs empty.
- Every part needs a source that exists on every tile, or a fallback as the workshop's stop in the street:
  every tile has a fuel station, not every tile a scrap yard.
- The garbage round has to be a good job to drive, or the reward is a chore.

## Open

- What the one thing at the bottom of the whole tree is, and which branches there are besides trucks.
- Where tyres, the lifting gear and the bins come from.
- Whether the garbage company is a home turned into one (as the workshop) or a building of its own kind.
- Whether "two employees" means two homes with tenants, as drivers work today.
- What the garbage round is as a job, and what it pays.
- What becomes of the trial's bakery and roastery.
- The story mission itself: which chapter, what the player does to earn the station, what Mira becomes.
- Friends: a link cannot be held to one pay without a server (see `HANDOFF.md`).
- The owner said more insight is to come; it had not been given when this was written.

## Level one of expansion: taxi or meals on wheels · the owner, 24 December 2026

Said to the ecosystem session (ECO-POPULATION) and passed on by it; not said to this session.

**The owner:** "Ok but still it stands when does the mission show up? Immediately? I wanted to look with our
business building tree. Lvl one expansion should be taxi yes and maybe let s call it meals on wheels between
these two you should decide (if there s not a third option) this is how the build up tree works the other one
can be bought too if there s enough money but then it takes longer to get lvl 2 buildings and so forth
(buildings might stand for enterprises here as well)"

The ecosystem session's reading, which it has not had confirmed: level one of expansion has two branches, taxi
and meals on wheels (a working name); the player decides between them; the other can be bought too with
enough money, and level 2 then comes later; "buildings" in the tree may be enterprises. Its proposal for when
the branch shows (visible in Home from the end of the opening as one closed line, opening after the first
list of five delivered with Otto) is in the private multiplayer repository, `claude/eco-population`,
`docs/ecosystem/population/next-business.md`. Nothing of this is built or decided beyond his words above.

**The owner, 24 December 2026, to the ecosystem session,** on how buying both level-1 branches should slow
level 2: "Not a penalty but lvl 2 enterprises cost a third more than lvl 1 and so forth... look for similar
building games. So because you should have to be decisive early. This way it als defines your entrepreneur
career. Does not have to be built instantly". So each level of enterprise costs a third more than the one
before, with no condition and no penalty; not to be built now. The ecosystem session's calculation and its
proposal to apply the third to each next enterprise bought, whatever its level, are in the same file at
`e1bd403`; that proposal is not his decision.

**The owner, 24 December 2026, to the ecosystem session,** asked whether the third should go by level or by
what is owned: "It doesn t have to be a third look on how you can implement best on of the named above build
strategies, don t forget we have driving skills and housepoints as well as second qualification possibility
avaliable we could easily set driving skills to exp points if necessary. (Trophy system can be later adapted
accordingly)". So the third is not fixed; driving skill and home points are available as a second way to
qualify; skill may become experience points; trophies are adapted later. The ecosystem session's proposal of
three gates (price by level, home points that rise with what is owned, a low driving level per tree level) is
in the same file at `c2a71ae`; not his decision.

After a review by Codex that the owner pasted to it (he has decided nothing on it), the ecosystem session
withdrew two of its three gates, home points as a price and a driving level as a gate. Its proposal now, at
`475cc04`: three drives of the kind to qualify, then buy; every enterprise costs a third more than the last
one bought, whatever its level. Not his decision.

## The haulage company's own growth: Otto's orders, staff, slots · the owner, 25 December 2026

After playing #151's preview (the opening, the first visit to Home, Otto back from his delivery), the owner to
"serene-sagan":

> "Ok i checked Otto now is shown again that leads to the question where should you be able to do the task? And
> how many are in. I d say you can Otto give only three tasks at once at the beginning. Then you develop to his
> five per day. The tasks open should be selectable to play self as well but only one after each other so you
> need as well to come back to select it. When the business is running how many employees? Two plus one
> secretary or manager who will later on allow to upgrade to 8 tasks a day each driver? Needs calculation maybe
> and an upgrade system within the business. Can be bought by money maybe exactly the slots for employees first
> lvl enterprise it s three will be more added the higher lvl the enterprise?"

To the order proposed in answer (below) he said: **"Do as you suggested"**.

**What #151 does today.** Orders are handed out at Home only. Per visit one order for Otto and one for the
player, so the player already comes back to pick the next. The list has five orders at first, one more for each
list finished, ten at most.

**Read from his words (his, to be built later):** Otto takes three orders at once at first, five a day later;
the player's own orders one at a time, picked at Home; a level-one company has three staff slots: two drivers
and a secretary or manager; the manager later allows eight orders a day for each driver; slots are bought with
money; a higher company level adds slots.

**Proposed by the session, not decided:** Home stays the one place where orders are handed out, and handing
them out from the road is what the manager brings; the list has to grow with the manager's upgrade (two drivers
at eight a day are 16 orders, the list stops at ten); a second driver's slot at $1,500 (the sum the counts
`belowcash` / `cashonly` / `cashandskill` watch for) and the manager at about $4,000. Open: whether a driver
costs a wage (Otto costs his $72 rent).

**The estimate given to him** (from #151's values, not measured): an order pays $120 to $200; driven by Otto
60% comes to the company, about $96 on average; one trip takes him about 3 to 5 minutes. Three orders for Otto
are about 12 minutes and about $290; the player drives about three in that time, about $480; together about
$770 against $480 alone. Two drivers at five a day use up a list of ten.

**The order agreed ("Do as you suggested"):**

1. #151 goes live as built, with the way-home guidance of 25 December (task box, "Home" button in the menu, the
   Home button's badge). Each of merge, counts and deploy still needs his word. The counts then show how many
   players finish a list and reach $1,500.
2. The first change after that: Otto takes three orders at once. Home only.
3. Slots, the second driver, the manager and company levels as one design, together with the ecosystem session,
   once the game has run a while.

## After the owner's second drive on the iPad: Home is where the business happens · 25 December 2026

He played #151's preview (head `7a8065cb`) with his own long game and sent screenshots. His words:

- On Otto's offer at the pump: "Should this be shown directly at the gas station, i thought we established these
  actions should take place in the home s/business menu. When the card shows now first go back to talk to Otto
  it give s the perfect real to show the slot and build up system of the home s menu?"
- On Home's list: "Should one here get explained you can give up to 3 tasks? Over the day he can do 5 for you.
  So come back once he s done. Maybe this is one card deep down and first you d select Otto between the empty
  slots cards. Maybe as well a fixed step like in the intro."
- On the two marked orders: "it s not easy to distinguish and maybe for first don t have that option anyways?"
- On the wait for Otto: "maybe after returning your tour you check home on Otto and you can see a progress bar
  in home menu? Then a text box. Try taxi in the meantime to earn money. Arrow takes you to taxi tutorial? Quick
  one as is pretty much selfexplaining"
- On being led home: "I like it also that there s no ring" and then "Good but then maybe the ring of home was
  missing?"
- On one order for Otto per visit: "again only one mission can be selected for Otto ... but this way also looks
  good"
- On the friends' doorbell he got (from a flat of his old game): "for this an apartment needs to be owned
  already. So after tax mission there s the first apartment tutorial to buy one. We almost had that established
  in the old version. Showing where cheap apartments are ... telling drive there and buying one. After that the
  apartment missions can start and we get towards our second employee. The circle is almost done for making it
  self proficient"
- On the trigger: "So the apartment task will only pop up when a certain price is reached? That could lead a way
  into starting the first apartment buying tutorial. As well as the second one which is then turn it into a
  business or buy a business?"
- To the plan below: "Ok write it into the shared notes and keep going"

**The plan (the session's, agreed by "keep going"; numbers in it are not decided):**

| Stage | What | When |
|---|---|---|
| 1 | Otto's first offer at home, not at the pump (the opening gets a sixth drive, pump to home); the first Home visit as one fixed step (tap Otto, then drive; no choosing, no "just drive" button); a progress bar on Otto's card and his once-only hint to drive taxi while he is out; a ring at home whenever the way leads there; Otto's row and the player's row easier to tell apart | In work on #151, before the release |
| 2 | Release of #151: merge, the counts SQL, deploy | On his word for each |
| 3 | Otto's own card one level down, with three places; five a day; his lines for both limits ("Drei Adressen kann ich mir merken", "Zwei schaffe ich heute noch"); counts for the batches | First change after the release |
| 4 | The first flat: offered in Home by a line of Otto's once the cash reaches the cheapest flat nearby plus a reserve (an estimate: about $1,500, the sum the bench counts watch); cheap flats marked, the way there, the old game's buying tutorial reused; then the flat missions (the friends' doorbell) | After stage 3 |
| 5 | A business: the same pattern at a higher sum, turning a flat into one first, buying one (the gas station, which he decided can be bought later) after; the second employee out of a tenant; slots, manager, company levels | After stage 4, one design with the ecosystem session |

**Rules the session proposed with it:** an offer appears once the money is there and blocks nothing; no empty
staff slots are shown before slots are designed; Home's layout is settled once (Otto's card, room for later
people) before stage 3, with the menus session; the money calculation (how long taxi and deliveries take to a
flat's price, what a slot may cost: the card `ECO-REWARDS`) is done before stage 4 is built; if the longer
opening loses players before the first Home visit, it is shortened again.

**Open:** whether the uncle's inherited flat counts as an owned flat for the old game's flat missions (being
checked); which of "turn a flat into a business" and "buy a business" comes first, and their sums.

### The list grows by the day · the owner, 25 December 2026 (for stage 3 and the slot design)

After the first figures of `ECO-REWARDS` (Codex's draft #34 in the private repository, calculated and not played:
a street job or taxi fare about $155 to $160 a minute, an order of Home's list about $35 to $42 a minute, Otto
alone about $24 a minute) the owner said: "Maybe size is easy to handle with a daily? Every day one job more
available than the last time that makes you want to get the slots of Otto and additional stuff. Because you ll
see missions on the third day which will need level up. Or jobs could grow randomly. One moment more one less
creates the fomo and can adapt to businesses say you already have two delivery enterprises or more". To the
shape below: "Ok add it to the notes and keep going".

**The shape (the session's, not decided in its numbers):**

- A base that only grows: one more order for each day played, never fewer. (#151 today: five at first, one more
  for each list finished, ten at most.)
- Extras at random on top, marked as for today only: the pull, without taking anything away.
- Orders that cannot be served stay visible in Home, greyed, with what they need (a second driver, the next
  level).
- Each business brings its own list and its own drivers.
- It answers the wish for capacity, not the pay of one order. The session's view: Otto's money comes in while
  the player drives street jobs and costs the player no time, so more drivers multiply it; Home should show what
  the company earned today beside what the player earned driving.

### The first day and the way to the first upgrade, step by step · the owner, 25 December 2026 (after playing stage 1)

His words: "The second time i ve been home i still could only add one job for Otto that moment would be good if
you could make the step explanation Otto takes three for the rest for the day. Then there s one left for the
player i counted four altogether before. So that would give the feeling that you have done everything. When
those are done home will not be used as mission goal and only when coming back the player sees one job on the
list again. Meaning self drive or Otto if Otto s back it explains about his maximum drives and says after so
many he will only be able to do tomorrow. Beside you have an upgrade achievable through buying your first flat
or business. Flat may have been already as the mission in between (when going back home stops as an proactive
mission) then with enough money flat is offered if not enough moneyy is there yet reminder is sent do taxi or
pick up job at home. Flat can be bought. Look home flat means first tenant. Tenant possible new employee.
Mission short taxi or one of the open missions. Then tenant can t pay rent. Therefore meet at home with tenant
Otto says position open for receptionist. She can be hired. Otto s first slot upgrade he s that euphoric you can
do it immediately and has jobs open (think7 and four at once was next) so you ll have five jobs in the menu".

And, decided: **"This is not negotiable you will hire her"**: hiring the receptionist is a fixed step of the
story, with no choice.

As the session read it:

1. First visit: two orders, one for Otto, one for the player (built, stage 1).
2. Second visit: four orders; Otto explains he takes three for the rest of the day, one is left for the player.
3. After those the way no longer leads home. A player who comes back finds one more order, for themselves or for
   Otto; given to Otto, he says it is his last for today (his five: one, three, one).
4. The flat is the mission in between: offered with enough money, else a reminder to drive taxi or take an order
   at home.
5. Flat bought: the first tenant; a short mission (taxi or an open order).
6. The tenant cannot pay the rent; a meeting at home; Otto says a receptionist's position is open; she is hired
   (fixed, see above). The old game's tenant who lost her job can be reused up to the outcome.
7. Otto's first upgrade at once: four at a time, seven a day; five orders in the menu.

Steps 4 to 7 wait on what a flat costs in money or points (Codex's review, the owner's decision).
