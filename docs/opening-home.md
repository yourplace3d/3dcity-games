# The haulage opening: the first visit to Home (build plan)

Written 24 December 2026 on `claude/haulage-opening` (pull request 151, a trial on a preview). **A plan; both
parts were built the same day.** Part A as built is in [`opening-build.md`](opening-build.md#as-built-the-first-visit-to-home),
Part B in ["Part B as built"](#part-b-as-built) below. For two builders who work one after the other: Part A (rules and the Home screen), then Part B (the
look). It continues [`opening-build.md`](opening-build.md); the lines go into
[`opening-lines.md`](opening-lines.md).

Everything here stays behind `?try=haulage` (`src/openingTrial.ts`). With the switch off nothing a player
sees, saves or counts changes. **A trial rule is not a decision**: the rules below are built so that the loop
can be played, and are listed as trial rules in their own section.

## The owner's word

- 24 December 2026, after driving the preview: "This is after the split run. Really good gameplay until there.
  Now we need to either do the next run (already possible) or look into the Homebase see Otto s card and
  address tasks ... starting with maybe the one we already delegated we could use that as a set up example."
- 24 December 2026, to the proposal below: "Yes do it accordingly, in the trial the menu, dialogue hand t had
  the new design yet. Check if there s already something available that fits."
- Earlier, on Otto's work: "Otto can make an amount of deliveries per day. One alone is worth the rent but more
  is in question how many. I would introduce it as first only few available demand rises. Until one driver is
  not enough. I d start with five and max ten he can do".
- 23 December 2026, on the painted study of Home: "Yes that s good let s go with this. Menu looks good too".
  On its arrangement: "Architecture wise it s good".
- His rule, 23 December, as the devlog has it: "Follow rule complexity slowly built up. commit to this".

What he said yes to on 24 December:

1. The card at home becomes the **first visit to Home**. It shows two things only: Otto's card and the list of
   orders. Everything else of Home stays hidden until needed.
2. Otto's card uses the delivery already given to him as the worked example, shown as done: one delivery, $96
   for the player, against $72 rent.
3. The order list shows today's five orders. The player taps one for Otto and one for themselves, then drives.
   That is the next run, started from Home.
4. Coming home again shows the result on the same two cards. The loop: assign, drive, come home, see what both
   earned.
5. A "Just drive" button stays for players who do not want the board yet.
6. Three picks, as trial rules: the five orders are one shared list that both draw from; Otto drives while the
   player drives and reports at home; demand rises by one order for each day on which all were delivered, up
   to ten.

Standing from before: hiring Otto stops his rent, and the first rent stays credited. The player keeps 60% of
what a driver's delivery pays (`src/game/staff.ts`, `WAGE` 0.4). `OTTO_BRINGS` is 96.

## What exists that fits

| Piece | Where | Used how |
| --- | --- | --- |
| The opening's record, one key outside `3da-` | `src/game/opening.ts` (`KEY`, `readRecord`) | Gets one optional field, `board`. `v` stays 1. |
| The closing card at home | `OpeningUi.close` in `src/openingUi.ts` | Replaced by the Home screen. Its payment rule (once, written with `done`) is kept. |
| The way after the card | `OpeningUi.next`, `leadNext`, `endNext` | Reused for "Show the way home". No longer leads to a station. |
| An order of the game's own | `Game.startOrder`, the `delivered` event with `order` and `cash` | The player's order from the list, as `opening-more` is today. |
| What an order pays by distance | `orderPay(km)` in `src/game/depot.ts` ($60 and $160 a km, in tens) | The list's pay. A 0.6 km order pays $160, of which 60% is the $96 of `OTTO_BRINGS`. |
| A driver's share | `WAGE` in `src/game/staff.ts` (`tripPay` rounds `pay * (1 - WAGE)`) | Otto's share of an order. |
| Road spots some way off | `dropFor` and `pickPlaces` in `src/game/opening.ts` | Where the list's orders go. |
| The house button with a ring and a badge | `#btn-estate`, `#estate-free` in `index.html`; `estateButton()` and its click in `src/main.ts`; `src/styles.css` 486 to 500 | Reused as the Home button inside the trial. |
| A card that holds the game | `missionCard`, `closeMission` in `src/main.ts` | The dialogue cards stay on it. Home is a screen of its own that holds the game the same way. |
| The approved look | `Home.html` (study), `home-art/` (nine paintings, `home.svg`, `README.md` with crops) | Part B. |
| The depot's board, the staff book, the homes screen | `src/depotUi.ts`, `src/game/depot.ts`, `src/game/staff.ts`, `src/homesUi.ts` | **Not used as screens or stores.** They read and write `3da-` keys, which travel into a game saved online; the trial keeps its own record. Only `orderPay` and `WAGE` are imported. |
| How the game counts a day | `dayOf(Date.now())` in `src/game/homes.ts`: a calendar day on the device | Not used. See "A day" below. |

Two things the study shows and the game does differently today, left as they are:

- In the study the free repair has a button ("Repair for free"). In the game the pump repairs as the van stops
  (`pumpUi.ts`, `does === 'free'`), and the pump man's line comes after. Mechanics stay; see the open questions.
- In the study a refused repair is a line on the card. In the game it is a toast (`T.pumpShort`). It stays a
  toast and is not restyled.

---

## Part A · rules and the Home screen

### A1. Stages and the record

**No new stage.** `back` still ends at home, and `done` still means the opening is over (fines, harm and the
menu are as in any play; `countOpening('done')` is sent where it is sent today). The loop lives after `done`,
in one new optional field of the record:

```ts
/** one order of the day's list */
export interface BoardOrder {
  id: string;            // 'opening-d<day>-<n>', the name given to Game.startOrder
  drop: LngLat;          // where it goes, on the earth
  km: number;            // from the home, as the crow flies
  pay: number;           // orderPay(km), $
  at: 'open' | 'mine' | 'otto' | 'done';
  by?: 'me' | 'otto';    // who delivered it, once done
}
export interface Board {
  day: number;           // 1, 2, ... : the number of the list
  demand: number;        // orders in this day's list, DEMAND_START to DEMAND_MAX
  orders: BoardOrder[];
  out?: { id: string; left: number };   // Otto is out on this order; active seconds left
  owed: { n: number; sum: number };     // Otto's finished deliveries not yet paid at Home
  own: { n: number; sum: number };      // the player's deliveries from the list since Home was last closed
  ottoDay: number;       // orders given to Otto on this day
  ottoSum: number;       // what they brought the player on this day ($), for his card
}
// in OpeningRecord:  board?: Board;   absent until the first visit to Home
```

New constants in `opening.ts`, all numbers of the plan and none the owner's except where quoted:

| Name | Value | Why |
| --- | --- | --- |
| `DEMAND_START` | 5 | "I d start with five" |
| `DEMAND_MAX` | 10 | "max ten he can do" |
| `OTTO_DAY_MAX` | 10 | the same sentence: what Otto can drive in a day |
| `ORDER_KM` | 0.4 to 0.9 | `orderPay` gives $120 to $200, so Otto's share is $72 to $120: never under the rent ("One alone is worth the rent") |
| `OTTO_ROAD`, `OTTO_KMH`, `OTTO_LOAD_S` | 1.35, 30, 30 | what one delivery takes Otto, by the order's distance (`ottoTripS`): 160 to 322 s. Until 24 December `OTTO_TRIP_S`, 45 s for every order. A guess of the session's; see [the owner's answers](#after-the-owners-answers-24-december-later) |
| `HOME_NEAR_M` | 30 | this near the home, Home hands out orders |
| `HOME_AWAY_M` | 40 | this far away, Home is armed to open by itself again |

`readRecord` reads `board` strictly: any field that cannot be read drops the whole board (the list is made
again on the next visit) and never the rest of the record. An order read as `mine` becomes `open` (see A8).
`earned`, `brought`, `otto` keep their meaning.

Pure functions to add to `opening.ts` (no screen, no DOM, tested in `tests/opening.test.ts`):

- `share(pay)`: `Math.round(pay * (1 - WAGE))`.
- `makeOrders(world, home, day, n, rnd)`: the day's list (A4).
- `assign(board, ottoId, myId)`: the board after "Drive"; refuses an order that is not `open`, a second order
  for Otto while he is out, and more than `OTTO_DAY_MAX` for him on a day.
- `ottoTick(board, dt)`: runs `out.left` down; at zero the order is `done` by Otto, `owed` grows by its share,
  `out` goes.
- `mineDelivered(board, id, cash)` and `mineLost(board, id)`: the player's order is `done` and `own` grows by
  what the game paid; or it is `open` again.
- `settle(record)`: Home is closed at home. Returns the record with `owed` and `own` emptied and `brought`
  set, and the sum to pay (`owed.sum`, plus `OTTO_BRINGS` where `brought` was not set).
- `dayOver(board)`: every order is `done`. `nextDay(board, orders)`: `day + 1`, `demand` one more up to
  `DEMAND_MAX`, the new list, `ottoDay` and `ottoSum` at 0; `owed` and `own` are carried.
- `homeView(record, atHome)`: everything the screen shows, as plain data (A3). The screen renders this and
  decides nothing.

### A2. The closing card becomes the first visit to Home

In `OpeningUi.tick`, stage `back`, arrived at home: instead of `close()`'s card, `openHome(true)`.

- If the record has no `board`, one is made and written at once: day 1, `DEMAND_START` orders. A page loaded
  again shows the same list.
- The screen opens and the game waits behind it, as behind a card (`game.held`, the controls off,
  `screenBusy()` true). `OpeningHost` gets one function for that, `hold(on)`, which `main.ts` fills with what
  `missionCard` and `closeMission` do to `welcoming`, `controls.enabled`, `game.held` and `before`.
- Nothing is paid and no stage changes while it is open. The stage stays `back` until one of the two buttons
  closes it. A page loaded again in between starts at the home (as today) and shows the first visit again.
- Either button closes the first visit the same way as the closing card's button does today: `settle` (the
  $96, once), `countOpening('done')`, stage `done`, `game.onSave()`, `game.forgetLast()`, then the toast
  "Otto delivered: +$96", the delivery sound and the cash's blink. These come after the screen is gone, so the
  sum is seen arriving on the street and not behind the screen.
- The station list of the closing card ("Open now: Supply run (420 m) ...") and its button to the nearest
  station go: the order list takes their place. `openJobs()` is removed. The strings `openingOrdersOpen`,
  `openingOrdersNone`, `openingNext` and `openingOttoReport` are no longer shown; take them out of the three
  language files and mark their rows in `opening-lines.md` "not shown since the first visit to Home".
- The police's job card is still kept back over the first 60 m from the home after Home is closed
  (`POLICE_AFTER_M`; "Police jobs can stay optional"). Today that hangs on `next`; give it its own counter.

### A3. The screen: two cards

A screen of the trial's own, made in JavaScript only when the switch is on (new file `src/openingHome.ts`,
no markup in `index.html`). It renders `homeView` and reports taps; it holds no rules. Structure and class
names, fixed here so that Part B can style them:

```
section#opening-home.over            (appended to <body> on first use; hidden when closed)
  article.oh
    header.oh-head        h1 "Home" · small "Yard & haulage office" · button.oh-x (×)
    div.oh-body           (the only part that scrolls)
      div.oh-otto         i.oh-face · label "Otto" · p.oh-says (his line) · small.oh-today
      h2.oh-h             "Orders today · 3 of 5 open"
      p.oh-own            the player's own result, when there is one
      p.oh-step           the step: "Tap one for Otto" / "Now tap one for yourself"
      button.oh-row × n   span.oh-what ("420 m") · b.oh-pay ("$160") · em.oh-who ("Otto · $96 for you" / "You")
    footer.oh-foot        button.oh-go (yellow) · button.oh-skip
```

No vehicle rows, no people list, no places: two cards. (Since the owner's answer of 24 December one plain
cash row, `p.oh-cash`, stands between Otto's card and the list: [below](#after-the-owners-answers-24-december-later).) Escape and P answer as `button.oh-skip`.
`×` is the same as `button.oh-skip`.

**Otto's card.** His name, his line and one line of the day's tally.

| When | His line | Tally line |
| --- | --- | --- |
| First visit (`brought` not set) | "Mine is delivered: $96 for you. The rent was $72. Which one do I take next?" | "Today: 1 delivery · $96 for you" |
| At home, he has one to report (`owed.n > 0`) | "Delivered. $96 for you. Which one next?" (the sum is `owed.sum`) | the day's tally |
| At home, he is out | "I'm on the road with one. Back soon." | the day's tally |
| At home, he is free | "Ready. Which one is mine?" | the day's tally, or nothing on a day with none |
| At home, the day was just completed | "All 5 delivered. Word gets around: 6 orders today." At ten: "All 10 delivered. Ten a day is all I can drive." | nothing yet |
| Away from home, he is back with a report | "I'm back. Come home and I'll report." | the day's tally |
| Away from home, otherwise | the line for out or free, as above | the day's tally |

The first visit is the worked example: one delivery, done, $96 for the player, against $72 rent. It is the
opening's own delivery of Otto's (`OTTO_BRINGS`, `OTTO_RENT`); it is not one of the five.

**The order list.** Heading "Orders today · N of M open". Under it, when the player delivered since Home was
last closed: "You delivered: +$214" (`own.sum`); on the first visit the existing line "Your own deliveries
brought $330." (`earned`). Then one row for each order that is `open`: the straight distance from the home and
the pay. Orders that are done are counted in the heading and not listed. An order Otto is out on is listed
with "Otto" on it and cannot be tapped.

**Tapping, at home.** Two taps, guided by one line above the rows:

1. "Tap one for Otto" (skipped while he is out or at his day's limit): the row tapped shows "Otto · $96 for
   you" (`share(pay)`).
2. "Now tap one for yourself": the row tapped shows "You".
3. Tapping a row that is marked takes its mark off. Nothing is written by a tap.

**The buttons.**

| Where | Yellow button | Second button |
| --- | --- | --- |
| At home, one marked for the player | "Drive": `settle`, `assign`, the record written, the screen closed, then `Game.startOrder` for the player's order from where they stand | "Just drive" |
| At home, one marked for Otto only | "Send Otto": the same without an order for the player | "Just drive" |
| At home, nothing marked | "Drive", disabled | "Just drive" |
| At home, no row to tap (Otto is out on the last one) | none | "Just drive" |
| Away from home | "Show the way home": the way leads home (`next`, named "Home") | "Back to driving" |

**"Just drive"** closes Home and assigns nothing. At home it still settles: Otto's report is paid (on the
first visit the $96, and the opening is done). Then the game is today's open play: the stations' rings and
their job cards, as after the closing card today. The list stays as it is for the next visit.

### A4. The five orders

- Made by `makeOrders` when a day begins: `demand` road spots around the home, each `ORDER_KM` away as the
  crow flies, inside the square less `EDGE_M`, not in a tunnel, no two nearer each other than 80 m. The same
  sampling as `dropFor` (`roads.randomPlace('traffic', ...)`), tried up to 30 times an order; a band that
  yields nothing is tried once wider (0.25 to 1.2 km), as `pickPlaces` widens.
- Pay: `orderPay(km)` from `depot.ts`. The game pays on top of it what any delivery pays on top (time left
  over, a fifth for a van without a new dent), as for `opening-more` today. The row shows the pay before that.
- Otto's share of an order: `share(pay)`.
- Thin streets: the list is as long as the streets yield. With none, the orders card says "No orders in these
  streets today." and only "Just drive" is offered.
- The list belongs to the home. The orders are kept as places on the earth; in a square where the home lies
  outside, Home is not offered at all (A7).

### A5. One for Otto, one for the player; "Otto drives while you drive"

- **One shared list.** An order is `open`, or it is the player's (`mine`), or Otto's (`otto`), or `done`.
- **Otto's order.** At "Drive" or "Send Otto" the order becomes `otto` and `out = { id, left: ottoTripS(km) }`
  (until 24 December 45 s for every order). `left` runs down with the game's own clock while the trial is on
  and a game is being played, in any square and in any car or on foot. It does not run while the game is held
  in a page in sight (a card, Home, the pause menu). While the page is closed or out of sight it goes on by
  the wall clock (since the owner's answer of 24 December; until then it stood). It is written with the record
  every 5 s (`KEEP_S`), as the page goes, and when it ends.
- **His delivery completes** when `left` reaches zero: the order is `done` by Otto, and `owed` grows by his
  share. Nothing is shown on the road and nothing is paid then: no toast, no sound, no van of his on the map.
  The Home button's badge shows 1 (A7).
- **It is paid at Home**: when Home is closed at home by either button, `game.cash += owed.sum`, the save is
  asked for, and after the screen is gone the toast "Otto delivered: +$X", the delivery sound and the cash's
  blink follow. Never while a card or Home covers the cash. Away from home nothing is paid.
- **One at a time.** While he is out he takes no second order. He takes at most `OTTO_DAY_MAX` on a day.
- **The player's order.** `Game.startOrder({ id, pick: where the player stands, drop, pay, say: '' })`: the
  goods are on board at once, as today. `OpeningUi.orderName` calls every `opening-` order "The delivery".
  Its clock is the game's own and is not held: it can be late. Delivered (`delivered` event with this id): the
  order is `done` by the player and `own` grows by the cash the game paid; the game's own "Delivered +$X" is
  the sign. Too late, put down or wrecked: the order is `open` again in the list, and nothing else happens. It
  is not begun again by itself (that was the tutorial's rule, and the tutorial is over).
- Any car carries it, as in `shared` today. No van is stood beside the player after `done`.
- While an order of the list is on board, the stations offer nothing (the game's own rule for an order).

### A6. A day, the refill and demand

- **A day of the trial is one list.** It ends when every order of the list is `done`, whoever drove it. It is
  not a calendar day: the game's own days (`dayOf`, rent, the depot's board) turn at midnight on the device,
  and a preview played in one sitting would never see a second one.
- **The refill.** When Home opens at home and `dayOver` holds, the next day begins at once and is written:
  `day + 1`, a new list of `demand` orders, Otto's tally for the day back to zero. `owed` and `own` are carried
  and shown on this visit, so the result of the last run and the new list are on the same screen.
- **Demand rises** by one with each day completed: 5, 6, 7, 8, 9, 10, and stays at 10. An unfinished list
  never refills and never shrinks.
- **Otto's limit** is ten on a day. With one order at a time and a list of at most ten, the limit is reached
  only when the player gives him every order of a ten-order day. His line then says so.

### A7. Opening Home again: the Home button

Reuse `#btn-estate` inside the trial; do not add a second button. It is already placed, sized for touch and
part of the boxes the arrow keeps clear of. With the switch on and the opening begun in this browser:

- **Hidden** until the first visit to Home has been closed (stage `done` with a `board`), and in a square
  where the home lies outside. (The study hides it "until first parking at home"; here it appears one step
  later, when Home has something in it.) Until then the Real estate tab is still reached through ☰.
- **Its tap** opens Home instead of the pause menu's Real estate tab. One early return in the click handler
  and one in `estateButton()`, both behind `opening?.homeButton()`. The tappable toast's rule on touch stays.
- **The ring** is empty (no home points in the trial). **The badge** `#estate-free` shows 1 while Otto has a
  delivery to report (`owed.n > 0`), else nothing. The label is "Home".
  (Since 25 December the number is `ottoToReport`, the task box and the pause menu say so too, and the button
  is painted again as the page is seen again: [below](#otto-is-back-with-something-to-report-25-december).)
- Part B swaps the house for `home.svg`'s path and sets the badge's colour, scoped to the trial.

**Home also opens by itself** when the player stops at the home (`arrived`: within 12 m, slower than 1.2 m/s)
with no job, order, party or search on, and after having been `HOME_AWAY_M` away since it was last closed.
That is "coming home shows the result". It does not open again while the player stays standing there.

**At home or away.** Opened within `HOME_NEAR_M` of the home it hands out orders and settles. Opened anywhere
else it shows the same two cards to read, with "Show the way home".

### A8. A page loaded again, stage by stage

| Where | After loading again |
| --- | --- |
| `lawyer` to `offer`, `shared` | as today |
| `back`, on the way | starts at the home (as today); the first visit opens |
| `back`, first visit open | the same: the same list (it was written when made), nothing paid yet, no mark kept |
| `done`, Home open (at home or away) | Home is closed. Nothing was written by opening or tapping. At home it opens again only after 40 m away or by the button |
| `done`, nothing on | the list, Otto's tally, `owed` and `own` as kept |
| `done`, the player's order on board | the game does not keep an order over a reload: `readRecord` turns `mine` into `open`. Nothing paid, nothing lost |
| `done`, Otto out | `out.left` as last written (at most 5 s old); it goes on running |
| `done`, Otto back, not reported | `owed` as kept; the badge shows; paid at the next closing of Home at home |
| `done`, the day just completed, Home not yet opened | the old list, all done; the next day begins when Home opens at home |
| `?try=haulage,again` | the record is cleared, board and all, as today |
| The switch off | the key is neither read nor written; the house button is today's |

Check on the dev server where a visit starts after `done` (the opening no longer owns the place then): if it
does not start near the home, the Home button and "Show the way home" are what bring the player back. Write
what you find into the "As built" section.

### A9. What is counted

**Nothing new.** `src/linkCount.ts` has the kinds `opening` and `otto` with fixed words; a new word would need
a database change. `countOpening('done')` stays where the first visit is closed, by either button. Previews
and the dev server send nothing: the developer console lists "Counts (not sent)", and that list must be the
same as before this build.

### A10. Words (drafts, the owner has not read them)

All go into `src/lang/en.ts`, `de.ts` and `pt.ts` together and as rows into `docs/opening-lines.md` under a
heading that says: drafted 24 December for the first visit to Home, not read by the owner, German and
Portuguese not read by a native speaker. Sums and distances keep number and unit on one line (`whole()`).

| Key | English | Deutsch | Português |
| --- | --- | --- | --- |
| `openingHome` | Home | Zuhause | Casa |
| `openingHomeSub` | Yard & haulage office | Hof & Spedition | Pátio e transportadora |
| `openingOttoFirst(sum, rent)` | Mine is delivered: $96 for you. The rent was $72. Which one do I take next? | Meine ist ausgeliefert: 96 $ für dich. Die Miete waren 72 $. Welche fahre ich als Nächste? | A minha já foi entregue: US$ 96 para você. O aluguel era US$ 72. Qual eu faço agora? |
| `openingOttoBack(sum)` | Delivered. $96 for you. Which one next? | Ausgeliefert. 96 $ für dich. Welche als Nächste? | Entregue. US$ 96 para você. Qual agora? |
| `openingOttoOut` | I'm on the road with one. Back soon. | Ich bin mit einer unterwegs. Bin bald zurück. | Estou na rua com uma. Volto logo. |
| `openingOttoReady` | Ready. Which one is mine? | Bereit. Welche ist meine? | Pronto. Qual é a minha? |
| `openingOttoAway` | I'm back. Come home and I'll report. | Ich bin zurück. Komm nach Hause, dann berichte ich. | Já voltei. Venha para casa que eu conto. |
| `openingOttoNewDay(done, next)` | All 5 delivered. Word gets around: 6 orders today. | Alle 5 ausgeliefert. Das spricht sich herum: heute 6 Aufträge. | Todas as 5 entregues. A notícia corre: hoje são 6 pedidos. |
| `openingOttoLimit(n)` | All 10 delivered. Ten a day is all I can drive. | Alle 10 ausgeliefert. Zehn am Tag schaffe ich, mehr nicht. | Todas as 10 entregues. Dez por dia é o meu limite. |
| `openingOttoToday(n, sum)` | Today: 2 deliveries · $192 for you (1 delivery) | Heute: 2 Lieferungen · 192 $ für dich (1 Lieferung) | Hoje: 2 entregas · US$ 192 para você (1 entrega) |
| `openingOrders(open, of)` | Orders today · 3 of 5 open | Aufträge heute · 3 von 5 offen | Pedidos de hoje · 3 de 5 em aberto |
| `openingOrdersNoneToday` | No orders in these streets today. | Heute keine Aufträge in diesen Straßen. | Hoje não há pedidos nestas ruas. |
| `openingOwn(sum)` | You delivered: +$214 | Du hast geliefert: +214 $ | Você entregou: +US$ 214 |
| `openingPickOtto` | Tap one for Otto | Tippe eine für Otto an | Toque em uma para o Otto |
| `openingPickYou` | Now tap one for yourself | Jetzt eine für dich | Agora uma para você |
| `openingForOtto(sum)` | Otto · $96 for you | Otto · 96 $ für dich | Otto · US$ 96 para você |
| `openingForYou` | You | Du | Você |
| `openingDrive` | Drive | Losfahren | Dirigir |
| `openingSendOtto` | Send Otto | Otto losschicken | Mandar o Otto |
| `openingJustDrive` | Just drive | Einfach fahren | Só dirigir |
| `openingWayHome` | Show the way home | Weg nach Hause zeigen | Mostrar o caminho de casa |
| `openingBackToDriving` | Back to driving | Zurück zum Fahren | Voltar a dirigir |

Kept: `openingYouEarned` (first visit), `openingOttoPaid` (the toast), `openingDelivery`, `openingBackHome`.

### A11. Files, tests, notes

- `src/game/opening.ts`: the types, constants and functions of A1. `src/openingUi.ts`: `openHome`, the board's
  step after `done` (a branch beside `leadNext`: Otto's clock, the arrival at home, the lost order), the
  `delivered` handler for the list's ids, `homeButton()`, `homeBadge()`. `src/openingHome.ts`: the screen.
  `src/main.ts`: `hold` in the host, the two early returns for the button. `src/styles.css`: only what the
  screen needs to stand (the layout, the scrolling body, 44 px targets), every rule under `#opening-home`.
- `tests/opening.test.ts`, each failing on the code before: the board is read back and a damaged one is
  dropped alone; `mine` reads as `open`; `share(160)` is 96; every order of a made list pays at least $120
  and lies inside the square; `assign` refuses a second order for Otto and an eleventh on a day; `ottoTick`
  finishes once and adds to `owed` once; `settle` pays `OTTO_BRINGS` once and `owed` once; the first visit
  pays nothing until closed and pays once over a reload; demand 5 to 10 and no further; an unfinished day does
  not refill; the lost order is `open` again; "Just drive" on the first visit ends the opening and assigns
  nothing; with the switch off nothing is read, written or made.
- `docs/opening-build.md`: a section "As built: the first visit to Home". `docs/opening-lines.md`: the rows.
  `DEVLOG.md`: an entry under "Entries" (not the **Now** block). `HANDOFF.md`: an entry at the top.
- Checks: `npx tsc --noEmit`, `npx vitest run`, `npm run build`, `tools/opening-test.mjs`.

---

## Part B · the look

The reference is `Home.html` (approved 23 December: "Yes that s good let s go with this. Menu looks good
too") and `home-art/README.md`. The arrangement of the cards stays as built; this part changes how they look.
Its example balances and actions define no rule. Its top selectors and street are the study's own.

### B1. Scope: nothing changes with the switch off

- `main.ts` sets `document.body.classList.add('haulage')` once, only where `OPENING_TRIAL.on`.
- The dialogue cards stay on `#mission`. Which painting a card gets is an attribute, `data-opening`, set by a
  wrapper around `missionCard` that only the trial's hosts use (`OpeningUi`'s `card`, and `PumpUi`'s `card`
  where `OPENING_TRIAL.on`; with `?try=pump` alone the pump's card is today's). `missionCard` itself removes
  the attribute as it opens, the way it removes `data-contact`, so a card of today's game shown later in the
  same visit (a station's job, a party) is never painted.
- **Every new rule in `src/styles.css` starts with `body.haulage`** and, for cards, with
  `body.haulage #mission[data-opening]`. No existing rule is edited. Home's rules start with `#opening-home`,
  an element that exists only in the trial.
- The paintings are copied one by one into `src/home-art/` and named in the stylesheet by relative address, as
  `src/contacts.webp` is today (`url('./contacts.webp')`, line 824). The build's base is `./`, and the bundler
  rewrites such addresses; a file in `public/` named from the stylesheet would need the base by hand. A
  browser fetches a background only for an element that matches, so with the switch off none is requested:
  the browser check proves it. Copy only the files used: `otto`, `yard`, `pump-damaged`, `pump-repaired`,
  `van-uncle`, `van-damaged`, `van-otto` (.webp, 410 × 410 each). `ana` and `people` are not used yet.
  `home.svg` is not copied: its one path goes into the button's markup.

### B2. The values, from the study's stylesheet

| What | Value |
| --- | --- |
| Backdrop | `#07142583`, `backdrop-filter: blur(2px)`, 6 px padding at 320 px |
| Card | `#151e29`, 1 px `#ffffff32`, radius 18 px, shadow `0 8px 26px #050e1bab`, no outer padding |
| Header band | `#101d2d`, 68 px high (92 px at the pump); the painting right-aligned, its left edge faded; over it `linear-gradient(90deg, #101d2d 2%, #101d2dcb 30%, transparent 63%)` (pump: `#101d2ddd 26%`, `transparent 58%`) |
| Title in the band | 23 px, weight 800, letter-spacing −0.6 px; line under it 12 px, weight 600, white, shadow `0 1px 3px #142334`, at most 137 px wide |
| Speaker label | 11 px, uppercase, letter-spacing 1.4 px, weight 850; `#70e1e6` (Otto), `#ffcb98` (the pump) |
| Spoken line | Home: 14 px / 1.2, weight 500. Dialogue cards and the pump: 16 px / 1.35 |
| Lead box (Otto's card in Home) | `#213747`, 1 px `#36505e`, radius 12 px, padding 8 px |
| Row | `#252f3b`, radius 12 px, padding 5 px 8 px, 5 px apart, at least 52 px high; second line 12 px `#becbd5` |
| Section heading | 11 px uppercase, `#b9c9d4`, margin 14 px 3 px 4 px |
| Yellow button | `#ffd400`, text `#1b2028`, weight 850, `box-shadow: inset 0 -3px #e9aa00`, radius 12 px, at least 44 px high, full width |
| Second button | `#313d4b`, 1 px `#ffffff20`, radius 12 px, at least 44 px high, full width, under the yellow one |
| An instruction from the game | `#1b3444`, 2 px `#6f96a6`, the label led by "➜" |
| Money gained | `#79e3ab`; "On the house" `#70e1ac`; a struck price `#bcc8d1` |
| Focus | 3 px `#2bd4e0`, inset |

Paintings, per `home-art/README.md`, always `cover`:

| Use | Painting | Box | Position |
| --- | --- | --- | --- |
| Home's header | `yard` | 183 × 68, right-aligned, left 22% faded | 50% 64% |
| The pump's header | `pump-damaged` or `pump-repaired` | 197 × 92, right-aligned, left 22% faded | 50% 66% |
| Otto in Home's lead and on dialogue cards | `otto` | 56 × 56, radius 10 px | centre |
| Otto at the pump (his offer) | `otto` | 76 × 76, radius 10 px | centre |
| A portrait in a row | `otto` | 42 × 42, radius 10 px | centre |
| A van | `van-uncle`, `van-damaged`, `van-otto` | 53 × 42, radius 10 px | centre |

On `#mission` the band is the card's `::before` and the portrait or van is `#mission-text::before`, floated
left; the title (`#mission-title`, the company's name) sits in the band at 18 px, two lines at most, so that
"Mindmacher Haulage" fits; the buttons stack. Compare each card with the study's picture of the same moment
before calling it done.

### B3. Which card gets what

| Card | `data-opening` | Header | In the text | Buttons |
| --- | --- | --- | --- | --- |
| The lawyer | `lawyer` | `yard` (what is inherited) | none | Got it, yellow |
| The bank | `bank` | plain band | `van-uncle`, 53 × 42 ("The van is outside.") | Got it |
| Otto at the gate, both cards | `gate` | `yard` | `otto` 56 | Got it; Take the job |
| The customer | `customer` | plain band | `van-uncle` | Got it |
| The van breaks down | `breakdown` | plain band | `van-damaged`; the box as an instruction from the game, label "Your uncle's van" with "➜" | Got it |
| The free repair (since 24 December asked for before it, not said after it) | `free` | `pump-damaged`, 92 px | none; two fact rows: the van's condition with its bar, the price struck out | Repair for free, yellow |
| The paid repair (`PumpUi`, trial on) | `pump` | `pump-damaged` | none | Repair · $40, yellow; Not now, second |
| A refused repair | none: it is a toast and stays one | | | |
| Otto's offer, and his line after a yes or a no there | `offer` | `pump-repaired`, 92 px | `otto` 76 | Take one, Otto, yellow; I'll drive myself, second |
| Otto asks again, away from the pump (more than 60 m from it) | `otto` | plain band | `otto` 76 | the same |
| Home | `#opening-home` | `yard` 183 × 68; "Home", "Yard & haulage office"; × at the right, 44 px | Otto's card: lead box, `otto` 56, label, line, tally. Rows as above; a row given to Otto carries `van-otto` 53 × 42 at its right, one for the player `van-uncle` | yellow, then second, in a footer with a 1 px `#ffffff15` line above |
| The Home button | `body.haulage #btn-estate` | the house path of `home.svg` (`M10 22l10-10 10 10h-3v1h6v8H22v-7h-5v7h-4v-9z`, fill `#f4f1ea`), 37 px in the 44 px target; track as today; badge `#ffd400` with `#1c1f24` text; a green border (`#5fd38a`) the first time it appears | | |

One new word, in the three languages and as a row in `opening-lines.md`: `openingVan`, "Your uncle's van",
"Onkels Transporter", "A van do seu tio" (the study's).

Not painted: the toasts, the task box, the line under the cash, the pause menu, the map, and every card of
today's game.

### B4. What must fit

At 320 × 568 and at 390 px wide, touch, in English, German and Portuguese:

- No card and no part of Home is wider than the screen; nothing scrolls sideways; the page itself never
  scrolls.
- Every button and every row is at least 44 px high and 44 px wide.
- Each dialogue card shows its whole text and its buttons without scrolling. The longest are Otto at the gate
  (German) and Otto's first line in Home (German).
- Home at 320 × 568 with five orders: the header, Otto's whole card, at least three rows and both footer
  buttons are in view without scrolling; only `div.oh-body` scrolls, and the footer stays. With ten orders the
  same holds. At 390 × 844 all five rows are in view. (An estimate from the study's sizes: header 68, Otto's
  card about 100, five rows 285, footer about 110, which is some 30 px more than 556. Measure it.)
- A sum or a distance never breaks from its unit. One yellow button a screen.
- The Home button keeps its place among the corner buttons and does not cover the cash or the map at 320 px.

Measured after the owner's answers of 24 December (the free repair's card, and Home with its cash row):
[below](#after-the-owners-answers-24-december-later).

Pictures go to the scratchpad's `home-shots/`; look at each. Phone pictures for the pull request through
`PHONE_SHOT` as today.

### Part B as built

Built 24 December 2026, after Part A, behind the same switch. **The look is the trial's; nothing here is a
decision for the live game, and no rule of Part A was changed.** What a player sees and what was measured is in
the [devlog](../DEVLOG.md); the mechanics for the next session are at the top of [`HANDOFF.md`](../HANDOFF.md).

Where the build differs from B1 to B4, or settles what they left open:

| The plan | As built | Why |
| --- | --- | --- |
| A wrapper around `missionCard` sets `data-opening` | `OpeningHost.look(which)`, optional, called right after `host.card`; `openingLook()` in `main.ts` sets the attribute. The pump's own card is wrapped where `PumpUi` is made | The class already calls `host.card` in three places with the same six arguments; a second call keeps `card`'s signature, and the tests' host, as they were |
| The breakdown: "label 'Your uncle's van' with '➜'" | The card's kicker is `openingVan` (it was empty); the arrow is the stylesheet's | The label is a word a player reads, so it is in the three language files |
| The Home glyph "37 px in the 44 px target" | 37 px where the button is high enough; the button keeps today's size, so in a corner button 38 px high (the test's phones) the glyph is 36 px | "The Home button keeps its place among the corner buttons"; making it higher than its neighbours was not asked for |
| "a green border the first time it appears" | From the moment the button comes into view after having been hidden on this page, until Home is next shown. Not kept: a page loaded later shows none | The record is Part A's and was not to change; a mark in the page is enough for the moment after the first visit |
| The house path "goes into the button's markup" | `estateButton()` sets the path's `d` in its trial branch and puts the page's own back otherwise | `index.html` is the same with the switch off |
| Backdrop and 6 px padding "at 320 px" | Up to 540 px wide the card is centred, full width, 6 px from the edges. Wider, it stays at the bottom left at 360 px, as today's cards, with the study's backdrop | The study shows a phone only |
| Title "at 18 px, two lines at most" | So, and at most 64% of the card wide (230 px at most). A long name runs over the faded edge of the painting, with the study's text shadow | "Mindmacher Haulage" on two lines at 320 px; "A repair at the pump" on one |
| Otto's offer "more than 60 m from" the pump | `OFFER_AT_PUMP_M` = 60, from the opening's own pump spot; his answer after a yes or a no keeps the look of the ask before it | |
| Home's rows | A grid: distance, pay, and the van at the right of a row that is given out (also the one Otto is out on). The step line is led by "➜" in the label's cyan | The study leads an instruction from the game with that arrow; a box around the line would have cost a row at 320 px |
| A painting that fails | Its box keeps `#294052`; the header band keeps `#101d2d`. Nothing else depends on a painting | Checked with every request for `home-art` cut off |

Measured in a browser (the dev server, the stand-in map, a desktop Chromium set to the two sizes; English,
German, Portuguese): every one of the opening's twelve cards whole in view at 320 × 568 and 390 × 844, between
203 and 321 px high, nothing wider than the screen, every button at least 44 px, one yellow button each. Home at
320 × 568: 556 px, header 68, Otto's card 103 (120 in Portuguese), footer 109, three of five rows in view (four
of ten on a day of ten), the rest scroll. At 390 × 844: all five; nine of ten. The estimate in B4 ("some 30 px
more than 556") was low: five rows need 94 px more (110 in German and Portuguese).

With the switch off, measured: no class on `<body>`, no request for a painting, and 20,793 computed style
values of one ordinary card and of the house button the same with the look's 68 rules in the stylesheet and
without them.

Not done: Safari, a real phone, a wide screen in three languages, a pixel comparison with the study (it was
compared by eye, side by side). A station's own job card after the opening was not brought up; the card
function it goes through was called and left no mark.

---

## After three reviews (24 December)

Three reviewers played Part A and Part B and compared the cards with the study. What was real was fixed the
same day, behind the same switch; the devlog's "After three reviews of Home" says what a player gets. **Every
rule here is a rule of the trial, not a decision.** Where this section and the parts above disagree, this one
is right.

| What was found | What is built now |
| --- | --- |
| Home opened with the player's order on board offered "Now tap one for yourself"; "Drive" or "Send Otto" began the order on board again, with a new clock | `stepOf`, `tap` and `homeView` know an order that is `mine` (`meFree`); `shutHome` starts only the order given out at that closing. With both out no row answers and there is no yellow button |
| The Home button opened Home over a station's job or a run of three, and "Drive" dropped it without a word | Home notes `busy` as it opens (anything on that is not an order of the list). Otto can be sent and is paid; the player gets none, and the step line says "You have a job on board: finish it first" |
| Another town chosen with the first visit still open kept the old list | `lay()` drops `board` when it lays new places. Nothing of it was given out or paid: that happens as the screen closes, which ends the stage |
| A record that finished the opening before Home existed never got the first visit; read on the road it said "0 of 0 open" | The record has `visited`, set as Home is closed at the home. Without it the visit is the first: Home is armed from the start of the visit and opens at the home; `settle` pays nothing twice (`brought`), and nothing where Otto was never said yes to. The first list is made wherever Home is first read |
| After the player's own delivery nothing led home | The way leads home (`homeward`, then `next`, as "Show the way home"), until the player is there, has a job or asks for another way |
| The visit that completes a day showed no figure of Otto's | His line there is "Delivered: $78 for you." before "All 5 delivered …" where he has one to report |
| Otto's tally stood at "1 delivery" while the sum fell | His delivery of the opening is the first of his first day on every visit (`homeView`, `eg`) |
| "5 of 5 open" with one of them Otto's on the road | `open` counts orders nobody has |
| A row for Otto showed two sums that did not add up | "Otto · $78 for you, $52 for him": both parts of the row's pay |
| A bare row, "610 m $160" | "Delivery · 610 m"; German and Portuguese name the list with the same noun (see the lines page) |
| "Ten a day is all I can drive", whoever drove them | The line `full`: "All 10 delivered. 10 again today." |
| "One more delivery, and you can buy yourself some property" in the loop | `HomesUi` asks its host `inherited()` before its word and its card about a first flat; true only with the trial's switch on and the opening begun |
| The free repair's card: the smoking van, no price | The look `free`: the pump with the van whole, and one fact under the line, "Price", "$40" struck out, "On the house" (`OpeningFact`, `#opening-fact`, made the first time a card has one) |
| Otto's offer at the pump: "OTTO" in the pump's orange over the company's name | "At the pump" over "Otto", the title at 23 px, as the study. Away from the pump as before |
| The paid repair's title ran onto the painting; it showed the uncle's van for any car | Every band's title is at most 52% of the card wide (47% at the pump); a car that is not the van gets the look `repair`, the plain band |
| Rows given out were dimmed with their vans | Only a row nobody can take is dimmed |
| "+96" and "$" on two lines | The toast's sum goes through `whole()` |

New rules of the trial, added to the list above ("Trial rules invented for this plan"):

19. With something on board that is not an order of the list, Home sends and pays Otto and gives the player
    no order.
20. After the player's own delivery from the list the way leads home by itself.
21. A browser whose opening ended before Home existed still gets the first visit, once.
22. The first list is made around the home wherever Home is first read.
23. The paid repair's painting is for the van alone.

Checked and left to the owner (the open questions above, with what the reviews added):

- **8, the pay shown and the pay given.** Still open, and it is the largest gap a player will see: a row reads
  $130, the game pays what any delivery pays with time left over (in the reviewers' plays "+$300" and "+$330",
  with the car stood at the door by hand; what a real drive leaves is not measured), and "You delivered" on
  Home repeats the game's sum while Otto's share is reckoned from the row's.
- **6 and 7, the free repair.** The card now shows the price struck out. It still has no bar for the van's
  condition and no cash row, and the van is still repaired as it stops, not at a button. (Later the same day
  the bar and the button were built on the owner's answer; the cash row on that card was not:
  [below](#after-the-owners-answers-24-december-later).)
- **Otto's example** names $96 and no order's pay beside it; the rows now show both parts.
- **An order row has no painting**: none of the nine approved paintings is a parcel or a door.
- **The German and Portuguese nouns** ("Lieferungen heute", "Entregas de hoje") are a choice between two
  drafts; English keeps "Orders today".

**Checked** (24 December, on the dev server and the stand-in map, a desktop Chromium, the car stood from place
to place by hand): `npx tsc --noEmit`; `npx vitest run` (102 files, 1,312 tests; `tests/opening.test.ts` has 94,
six of them new, and those six fail on the code before, as do fourteen older ones that were changed for the new
words and rules); `npm run build`; `tools/opening-test.mjs` whole, once, after the last change to the game's
code (23 minutes, passed to its last line); `tools/pump-test.mjs` (passed). In the whole script: the three
languages, 320 × 568 and 390 × 844; every card whole in view with its title clear of the painting (a new
measurement; it found the company's name 14 px inside the yard in Portuguese, which is why every title is
narrower now); the free repair's price struck out on one line; Home with an order on board; the way home after
the player's delivery; Otto's figure on the visit that turns the day; no line about a first flat on a page that
saw one delivery.

**Not checked:** a real drive, a real phone, a real map, Safari. Played in a browser: the order on board left
alone, the way home, the day turned, the cards. Held by unit tests only, not played in a browser after the fix:
a station's job or a run of three on board, another town with the first visit open, the record older than Home,
and the first-flat card after a second delivery (read in the code: the same gate as the word, which was
watched). One earlier run of the whole script stopped where the player, stood on the road for Otto's 45 s, was
knocked out by traffic and paid for it ($210); the next two runs passed that point. The German label "AN DER
TANKSTELLE" on Otto's offer reaches the painting's faded edge at 320 px; a row marked for Otto is two lines
there (62 px, was 52).

## What `tools/opening-test.mjs` must newly prove

It answers `**/*.supabase.co/**` with 503 itself, as now. New, in the play that ends with a yes:

1. Stopping at the home in `back` opens `#opening-home`, not `#mission`. It shows exactly two cards: Otto's and
   the orders. Otto's line names $96 and $72. Five rows. No station is named.
2. While it is open: `game.cash` is unchanged, the stage is `back`, `brought` is not set, the game is held.
3. A page loaded again there: the same five orders (same places and pay), still nothing paid.
4. Tap a row, then another: the first reads "Otto · $X for you" with X = 60% of its pay, the second "You". Tap
   a marked row: the mark goes.
5. "Drive": the screen is gone; cash rose by 96 once; the toast "Otto delivered: +$96" is on the street with no
   card over it; "opening done" is in the console's list once; the stage is `done`; an order named "The
   delivery" is on board; the Home button is in view with no badge.
6. Otto's clock: after his order's time (`ottoTripS`) of the game's time his order is done, nothing was paid,
   no toast came, and the badge shows 1. While a card is up the clock stands. (Since 24 December the check
   reads that his clock runs with the game's time, then moves it to its last seconds by hand: it does not wait
   his minutes out. It also loads the page again as if closed for a minute and for twelve days.)
7. The player's order delivered: the game's "Delivered +$X" shows; nothing of the opening covers it.
8. Stopping at the home again opens Home by itself: Otto's line names his share; "You delivered: +$X" names
   what the game paid; "3 of 5 open". Closing it pays Otto's share once, with the toast after.
9. Closed with "Just drive" while standing there, it does not open again; after 40 m away and back, it does.
10. The button away from the home: the same two cards, rows that do not answer, "Show the way home", and the
    way then leads home. Nothing is paid there.
11. A reload with the player's order on board: the order is open again, nothing paid twice. A reload with Otto
    out: his clock goes on from where it was written.
12. A lost order (its clock run out by hand) is open again and nothing was paid for it.
13. All five delivered: the next opening at home shows six rows and Otto's "All 5 delivered" line. Run on to
    ten with Otto's clock and the deliveries set by hand: ten rows, and after that day ten again.
14. A second play that answers the first visit with "Just drive": the opening is done, $96 paid once, no order
    on board, the Home button in view, and for 60 s of the game's time no job starts and no card comes up (the
    check that exists for the closing card today).
15. What the browser keeps: still the one key `haulage-opening`, and none of the counts'. The console's list
    of counts is the same as before this build.
16. With the switch off: no `#opening-home`, no `haulage` on `<body>`, no request for a file of `home-art`, the
    house button opens the Real estate tab, and `#mission` is as today (compare a station's job card's
    computed background and radius with and without the switch).
17. With the switch on: a station's job card after the opening is not painted (no `data-opening`).
18. Sizes, in the three languages at 320 × 568 and 390 × 844: the points of B4, measured, for every card of the
    opening and for Home with five and with ten orders.

The whole script takes about 25 minutes; while it runs, leave the files on disk alone.

## After the owner's answers (24 December, later)

Five answers of the owner on 24 December 2026, each to a question put to him, and what was built on them the
same day behind `?try=haulage`. **Each is a rule of the trial. None is a decision for the live game**, and the
numbers in them are this session's guesses. With the switch off nothing of it is read, written, shown or made.

**1. The free repair waits for its button.** Asked whether it should wait for a "Repair for free" button and
show the van's condition as his drawing has it, the owner: "Do we have enough space especially on phones if
not leave it". It was measured, it fits, and it is built:

- The van stays at a third until the card's one yellow button is tapped. The card is the study's: the label
  "At the pump", the title "Repair", the pump man's line, a row "Your uncle's van · ⅓ left" with a red bar at
  33%, a row "Price" with $40 struck out and "On the house" in green, and "Repair for free". Its header is the
  painting of the damaged van at the pump (`pump-damaged`): the van is not whole yet.
- `PumpUi` asks its host before a free repair (`PumpHost.freeAsk`) and hands it the repair to run at the
  button; `OpeningUi.askRepair` shows the card. The made-up pump (a square with no pump on a road) goes through
  the same card. Counted as before and once: `pump: free`, `opening: repaired`. Nothing is written until the
  button, so a page loaded again with the card up finds the van still to be repaired and shows the card again
  at the pump; a page loaded after the button gets no second one. Otto's offer follows with no card between
  (the pump man's "Got it" card after the repair is gone: his line is now read before it).
- Measured in a touch browser on the dev server and the stand-in map, in English, German and Portuguese: at
  320 × 568 the card is 308 × 321 px, from 124 px to 444 px of the 568; at 390 × 844 it is 378 × 321 px. In
  all six it is whole in view, neither the card nor the page scrolls, nothing is wider than the screen, no
  text is cut, each fact stands on one line, the bar is 90 of 274 px, and the button is 274 × 44 px (344 × 44
  at 390). The study's own card is 379 px high at 320 × 568.
- Not built from the drawing: its "Cash" row on this card. The question named the bar, the price and the
  button; the cash is in view above the card.

**2. A cash row on Home.** Asked whether Home should show the player's cash, which it covers at the top of the
screen, the owner: "I guess so i m not sure what you mean". One plain row under Otto's card, "Cash" and the sum
in whole dollars as the game's own cash shows it (`p.oh-cash`). On the first visit it is the cash before Otto's
share, which is paid as Home is closed.

- So that the row costs the list none of its rows on the shortest phone, Home is set a little closer on a
  screen up to 600 px high (a rule in `src/styles.css` under `#opening-home`): the body's top 5 px, the row
  30 px high, list rows 46 px high (44 is the least a finger needs) and 4 px apart.
- Measured at 320 × 568 on the first visit with five orders: the card 556 px, header 68, Otto's card 103 (120
  in Portuguese), the cash row 30, a row 46, the footer 109. **Three of five rows are in view, as before the
  row**, with 23 px to spare in English and 6 px in German and Portuguese; with two rows marked, three in view
  with 20, 4 and 4 px to spare. Both buttons, Otto's whole card and the cash row are in view; nothing is wider
  than the screen. With Otto out (one button) five of five are in view. At 390 × 844 five of five, the row 36 px.

**3. How long Otto is out.** The owner: "I think we should make it longer maybe, more realtime. So in the
mechanics it is first almost a question if you use him cause there s not so many tasks yet. The real advantage
shows in the build and when more tasks are available". His delivery took 45 s of play whatever the order. Now
it is a drive of the order's distance: out and back along roads, taken as the straight distance × 1.35
(`OTTO_ROAD`), at 30 km/h (`OTTO_KMH`), and 30 s of loading (`OTTO_LOAD_S`); `ottoTripS(km)` in
`src/game/opening.ts`. **The three numbers are this session's guess. Nobody measured a drive.**

| The order, from the home | By road, out and back | Otto is out for |
| --- | --- | --- |
| 0.4 km (the nearest a list has) | 1.08 km | 160 s (2 min 40 s) |
| 0.6 km | 1.62 km | 224 s (3 min 44 s) |
| 0.9 km (the farthest of the band) | 2.43 km | 322 s (5 min 22 s) |
| 1.2 km (the widened band, thin streets) | 3.24 km | 419 s (about 7 min) |

Home says how long he is still out, in whole minutes rounded up: on his line ("I'm on the road with one. Back
in about 4 min.") and on the row he is out on ("Otto · back in about 4 min") in place of his bare name. What
follows from the answer and is not built: with five orders and one at a time, a list that Otto drives alone
takes him some 13 to 27 minutes, so on the first days the player often comes home before him.

**4. His trip goes on while the game is closed.** Asked "Let his trip go on while the game is closed, paid when
you come back", the owner: "Yes". (The reason given to him: most visits are under five minutes, so a visit
shorter than his order would pay his rent for nothing. To that too: "Yes".) This replaces the rule that his
clock stood across a closed page.

- `storeRecord` puts the wall clock's moment with his clock each time the record is written while he is out
  (`board.out.at`, ms). A page that loads takes the time since then off his delivery (`ottoAway`); at its end
  the order is done by him and owed, once. **It is still paid only at Home**, as Home is closed at the home,
  and once: a page loaded again, any number of times, pays nothing and owes nothing twice.
- The page out of sight (another tab, another app, the phone locked) counts as closed: the moment is written
  as it goes (`pagehide`, `visibilitychange`), and the time between is taken off as it is seen again
  (`OpeningUi.away`). The game's own clock does not run then.
- **Chosen by this session, to be said:** in a page that is open and in sight his clock is still the game's
  own, and it stands while a card, Home or the pause menu holds the game. That is seconds in most plays, and
  what Home says of him does not change while the player reads it. A player who leaves Home open and in sight
  for ten minutes finds him no further.
- Guards: a clock set back counts nothing and gives nothing back (never negative); one set far forward ends
  his one delivery and no more (he drives one at a time, so never more than his trip); a record from before
  this rule has no moment and counts nothing; a moment that cannot be read is dropped.
- Known and left: if the browser is ended without telling the page (a crash, the battery), the moment is the
  last writing's, at most five seconds of play old, or older by the time a card or Home was up. That time
  then counts for him.

**5. Otto off for the day.** The owner: "when all his task s are done he can be seen back in the menu
feierabend für haute" (he means "Feierabend für heute"). On Home, when he is not out and nothing of today's
list is left that he can take (every order is delivered or taken, or his ten of a day are reached), his card
says "Done for today." / "Feierabend für heute." / "Por hoje, encerrei." (`otto.line` is `off`). Where he still
has a delivery to report it stands first: "Delivered: $102 for you. Done for today." It never shows while an
order is open for him, on the first visit, or on the visit that turns the day (which says the next day's
line). In play it is seen when the last order of the list is the player's own and still on board, or when the
player's own was the last and is delivered away from the home.

**Not wanted.** Asked whether Otto should be given the shortest order by default, the owner: "No". The player
picks his order by tapping, as built.

**Otto's share and the staff book's day.** `staff.ts` lets all drivers together bring $600 on a calendar day
(`DAY_MAX`). The trial does not use the staff book, so the limit does not touch him; a unit test now holds
that: three lists in one sitting (5, 6 and 7 orders, eighteen deliveries) pay every one of his shares whole,
more than twice $600.

**The owner's to say:** the three numbers of his drive; whether his clock should also run while a card or Home
is up; whether the free repair's card should have the drawing's cash row; the new words (drafts in
[`opening-lines.md`](opening-lines.md), not read by him, German and Portuguese not by a native speaker).

## Otto is back with something to report (25 December)

**The owner, 25 December 2026,** after playing the preview on an iPad in German, Otto's first delivery of the list
done: "At this point the game told me Otto is back from the first delivery but to me it seems nothing s going on."
Proposed to him: a task line, a button in the pause menu, and the Home button's badge whenever Otto has something
to report. He answered: "Yes build the task box, menu button and badge". **Rules of the trial. Not agreed and not
built: any way to leave the opening's five drives early.**

**Why the badge was missing.** The rule was right: `owed` is written at the moment his delivery ends, by the
game's clock (`ottoTick`) and by the wall clock (`ottoAway`) alike. The painting was not. The game puts the pause
menu up by itself when the page goes out of sight (`main.ts`, `visibilitychange`), Otto's delivery goes on
meanwhile, and the Home button was painted only in a running frame (`estateButton` in `frame`, which returns
early while the menu is up). So a player who left the page with Otto out and came back after his delivery saw the
menu, "You are doing open jobs.", and a Home button without a number, until the menu was closed. Played again in
a test browser (1024 × 768, touch, German): `owed` 1, the menu up, no number. Now the button and the menu's first
row are painted again as the page is seen again (`seenAgain`, `pauseTop`).

**One rule for the three** (`game/opening.ts`): `ottoToReport(record)` is the number of his finished deliveries
not yet paid at Home, exactly what `settle` pays (`owed.n`, and his delivery of the opening where an older
build's record finished the opening without it); `ottoReports` is "more than none"; `reportShown(record, { idle,
atHome, homeOpen })` gives the badge's number and whether the line leads (`lead`).

- **The badge** is the number, on the road and at home, also where the home's street is not among the loaded ones.
- (Since later that day the task line and the way come after a beat and Otto's line:
  [below](#the-beat-before-the-way-leads-home-25-december-later). The badge and the menu are at once.)
- **The task box** (`OpeningUi.reportLine`, asked in `paint` after every other task): "Drive home: Otto has news"
  and the straight distance to the home, while `lead`: nothing of the player's own is on (no job, order, fare to
  pick up again, party, car looked for, run of three, shared job's way, door someone rang at), the player is
  farther than `HOME_NEAR_M` from the home, and Home is not up. A job begun has the box until it ends; then the
  line is back. While the way home is shown ("Show the way home", "Drive home", or after the player's own
  delivery of the list) the line is the same words with the way's own distance by road, where it said "Home".
- **The pause menu** (`pauseTop` in `main.ts`): the same line in place of "You are doing open jobs.", and
  `#btn-home-way` "Drive home" as the first button of the row, yellow as "Continue" is. It closes the menu and
  calls `OpeningUi.wayHome()`: the way leads home as "Show the way home" does, a way asked for before gives way
  to it, and Home opens by itself as the player stops there. The other buttons are untouched.
- **Nothing is forced:** no card, the game is not held, and free play (taxi, a run of three, the stations' jobs)
  is as it was. (As first built no way was set before the button; since the beat the way leads home by itself.)
- **It ends** as Home is closed at the home (`settle`). Home read on the road does not end it.
- **Never** during the opening's five drives (the last drive home has its own task, "Otto is waiting"), on a
  visit that is not a plain one, or with the switch off.

**Measured** (the stand-in map, a test browser): at 320 × 568 the task line is on two lines in a box 180 px wide
in English, German and Portuguese and lies over nothing; "Drive home" / "Nach Hause" / "Para casa" is 42 px high
in the menu, as "Continue" is. Portuguese says "Vá para casa: Otto tem novidades", without "Dirija" and without the article that the
opening's last task has: with either the line took three lines at 320 px.

**Open, for the owner.** (a) Answered and built, see the beat below: as first built, the arrow and the little map
led to the nearest package while the task named the home with its own distance. (b) Where a company's row is shown the
menu has three yellow buttons ("Drive home", "Continue", "Pick up a passenger"). (c) Standing at the home as Otto
comes back, only the badge says so: Home does not open by itself and there is no "drive home" there.

### The beat before the way leads home (25 December, later)

**The owner, 25 December 2026,** to open point (a) below: "Arrow could lead home after some time let s say a few
seconds felt like free driving no mission then it pos up. Must keep the tension like in the original so maybe
some message pops up in the aftermath to stretch time?" Built as rules of the trial; **the two numbers are this
session's reading of "a few seconds", not his, and nobody has played them.**

`reportStep(cue, dt, { due, free, skip })` in `game/opening.ts` is the rule, pure; `REPORT_BEAT_S = 6`,
`REPORT_SAY_S = 4`. `OpeningUi.reportBeat` asks it each step of the game after the opening (`after`), so it does
not run while the game is held or the pause menu is up.

| The game's time, with nothing of the player's own on | What happens |
|---|---|
| Otto's delivery ends | the badge; the pause menu's line and "Drive home" (`reportMenu`). Nothing on the road |
| 6 s later | his line as a line of the game's (`game.onToast`, 6 s on the screen): "Otto: " and `openingOttoAway`. No card, the game not held. Once for each report |
| 4 s after his line | the task line, and the way leads home (`game.guide`, `next`): the arrow, its distance and the little map agree with the task |
| from then until Home has reported | it stays; after a job the way leads home again at once |

- **Something of the player's own on, a card or Home up, at the home** (`free` false): nothing leads. Before his
  line the 6 s begin again afterwards (the beat is unbroken free driving); between his line and the way the
  count waits; once the way has led there is no second beat and no second line.
- **A tap skips it** (`skip`): "Drive home" in the menu (`wayHome`), the Home button (`tapHome`; the way leads
  home as Home is closed on the road, by either button), or the way already leading home as he comes back
  ("Show the way home", or the player's own delivery of the list just made). No line of his follows.
- **A way the player asks for** on the big map after the way has led is theirs: it is not taken back (`ledWay`),
  and the task line then names the home with the straight distance (`reportLine`).
- **Free play is not blocked:** with `guide` set the stations' packages still lie out and their cards ask when
  the player stops there (checked in the browser: a rush job taken with the way leading home).
- **Kept in memory only** (`cue`, `ledWay`): no new field in the record. A page loaded again before Home has
  reported begins the beat again and his line is said once more.
- This open point (a) is thereby answered; (b) and (c) stand.

**Measured** (the stand-in map, a test browser): his line after 5.8 to 6.0 s of the game's time and the way 4.0 s
after it, on a desktop and on both phones in three languages; the line's box at 320 px is 176 px wide, on two
lines in English and three in German and Portuguese, over nothing; the task's distance and the arrow's are the same.

## The owner's four points of 25 December: the offer at home, the bar, the taxi, the ring

**The owner, 25 December 2026,** having played the preview on an iPad:

- On Otto's card at the pump ("Zwei Lieferungen warten. Eine könnte ich mit meinem Transporter fahren."):
  "Should this be shown directly at the gas station, i thought we established these actions should take place in
  the home s/business menu. When the card shows now first go back to talk to Otto it give s the perfect real to
  show the slot and build up system of the home s menu?"
- On the Home list with two marked orders: "on the last pic there s as well to selectable options. But it s not
  easy to distinguish and maybe for first don t have that option anyways?"
- "maybe after returning your tour you check home on Otto and you can see a progress bar in home menu? Then a
  text box. Try taxi in the meantime to earn money."
- Led home after his own order, at "Zuhause · 20 m": "I like it also that there s no ring" and later "Good but
  then maybe the ring of home was missing?"

Proposed to him and answered with "Sounds good"; the details below are the builder's. **All of it is the trial's,
none a decision for the live game.**

### 1. At the pump: one line, then the sixth drive

`repaired()` puts one line of Otto's in the queue (`openingOttoComeHome`, the pump's painting, one button) and
goes to the stage `offer`, as before. The stage `offer` now leads home (`homeStage` in `game/opening.ts`): the
way as a shared job's, the ring, and the task "Drive home: Otto is waiting" (the words of the last drive home).
A page loaded again in that stage does not say the line again; the task says where to go. The card at the pump
with its two buttons, its two answer cards and the card "Two again" where a delivery ended are gone, with their
words (`openingOttoOffer`, `openingOttoYes`, `openingOttoAfterYes`, `openingOttoAgain`).

### 2. The first visit: one fixed step

Stopped at the home in the stage `offer`, Home opens with `offerView` (pure): two rows, `can: false`; Otto's card
with `act: give`; "Drive" off; the second button `self`. `HomeAct` has a fourth kind, `otto` (the button on his
card). The tap sets `given` in the open screen and writes nothing. "Drive" is the yes (`ottoAfter(r, true)`: his
rent stops, the stage is `shared`, counted `yes`); the second button, ×, Escape and P are the no (`asks + 1`,
counted `no`, his line as a toast, `driving`). Either way the player's own of the two (`opening-more`, $120)
begins from where they stand, to the place Home showed. After a no the delivery ends (or is lost), the way leads
home again, and the offer is shown again with "Two again. Give me one this time?" (counted `again`).

- Otto's order is the first row, $160: the order whose 60% is the $96 his delivery brings at home
  (`OTTO_FIRST_PAY`). Its distance is the player's times 160/120: made up, as his delivery is.
- × is a no because it is the screen's second button everywhere in Home. The alternative (× closes and decides
  nothing) would leave a player at home with nothing on and nothing said.
- The visit after the player's own delivery (stage `back`) is unchanged: Otto's delivery as the example, the
  day's five orders, choosing. It was "the first visit" until now and is still `first` in `homeView` (it is
  the first with the list; `visited` is set as it closes, and `done` is counted there).
- **Players from before** (a record kept in the stage `offer`, which until now showed the card at once): the way
  leads home and they meet the step there. A record in `shared` or later never sees it.

### 3. The bar and the taxi

`ottoPart` (pure): 1 − what is left of his delivery over the whole trip of its order, so it follows the game's
clock in sight and the wall clock out of sight. `HomeView.otto.part`; on the screen `div.oh-bar` with
`role="progressbar"`, shown whenever he is out.

`taxiDue` (pure): Home shows him out (the line `out`, so not while he has something to report), nothing is on
the player's board, and the record has no `taxi`. Asked as Home opens; the record is written then, so it is once
a game. His line is "I need about N more min. Drive a taxi meanwhile." (N as on his row) and his card's button is
"Drive a taxi": Home closes as by its second button (what he is owed is paid at home), then `host.taxi`, which
is `CompanyUi.drive()`: the same call as the company's "Pick up a passenger" and the board's "Next fare". It
starts a fare at once; nothing pulses. Taxi pay and rules are untouched.

- **A new field in the record**, `taxi?: true`: "once a game" cannot be read off anything else it holds.
- In today's game the taxi company comes with the old story's chapter 11. Otto's button begins a fare without
  it. Whether a player of the opening should have the taxi at all is the owner's to say.

### 4. The ring

In `after()`: a ring at the home (`RING.home`, as the opening's own) exactly while `next` is set, which is every
way home after the opening: Otto's report after its beat, the player's own order delivered, "Drive home" in the
menu, "Show the way home" in Home. Taken away as the way ends (arrived, a job begun, another way asked for).
Only inside the loaded square, as every ring of the opening.

### Measured (stand-in map, headless Chromium, `FOUR_ONLY=1 node tools/opening-test.mjs`)

| | 320 × 568 | 390 × 844 |
|---|---|---|
| The first visit, all of it in view without scrolling | en, de, pt | en, de, pt |
| Otto's card there | 126 px (136 in English: his line on 3 lines) | 126 px |
| Otto's card while he is out, with the bar and the taxi button | 152 px | 152 px |
| The bar at a quarter of his trip | 53 to 55 of 211 px | 70 of 281 px |

Not checked: an iPad, a real city, a screen reader, how the yellow outline's pulse feels.

## Trial rules invented for this plan (not decisions)

1. The loop begins only after a yes to Otto, at the first visit to Home, and the opening is counted done there
   as before.
2. The opening's own split (Otto's $96 and the player's delivery) is the example on Otto's card and is not one
   of the five orders: the first list has five open orders.
3. A day is one list, not a calendar day. It ends when every order of it is delivered; an unfinished list
   stays as long as it takes.
4. Demand rises by one with every completed list, from five to ten. (With days that end only when complete,
   every day is one "on which all of them were delivered".)
5. One order for Otto and one for the player at a visit; Otto drives one at a time.
6. Otto's delivery takes the time of a drive of its distance (160 to 322 s; until 24 December 45 s), of the
   game's own time, wherever the player is; it stands still while the game is held in a page in sight, and
   goes on by the wall clock while the page is closed or out of sight (until 24 December it stood then too).
   He is not shown on the road.
7. His delivery is paid when Home is closed at home, never on the road and never while a card or Home covers
   the cash. Away from home Home can be read, not used.
8. Otto's share is 60% of the order's pay by distance (`orderPay`, `WAGE`); orders are 0.4 to 0.9 km from the
   home, so each pays him at least the rent given up.
9. Otto drives at most ten on a day. Today's cap on what all drivers bring in a day (`DAY_MAX`, $600 in
   `staff.ts`) is not applied to him: ten shares can come to more. (Held by a unit test since 24 December.)
10. The player's order from the list can be lost (late, put down, wrecked) and is then open again; it is not
    begun again by itself. After a page loaded again it is open again.
11. Any car carries the player's order. Fines and harm are as in any play.
12. Home opens by itself on stopping at the home, once for each time the player comes back from 40 m away, and
    not with a job on board.
13. The house button is hidden in the trial until the first visit to Home is closed, then it is the Home
    button; it is hidden in a square where the home is not.
14. "Just drive" assigns nothing and still settles what Otto has to report when pressed at home.
15. Where the streets yield fewer spots, the list is shorter; with none there are no orders that day.
16. Nothing new is counted.
17. The lawyer's card carries the yard's painting, the bank's and the customer's the uncle's van: no painting
    of those three people exists.
18. (Part B) The breakdown's card is labelled "Your uncle's van"; the Home button's green edge lasts until Home
    is next opened and is not kept over a page loaded again.
19. (After the owner's answers) The numbers of Otto's drive: roads 1.35 times the straight distance, 30 km/h,
    30 s of loading. Home names his time left in whole minutes, rounded up.
20. (After the owner's answers) A page out of sight counts as closed for his trip; in a page in sight a card
    or Home still holds his clock.
21. (After the owner's answers) Otto is off for the day also where his ten are reached with orders open, and
    where the last order is the player's own on board; what he has to report is said before it.

## Open questions for the owner (none blocks; the default is built)

1. **Is a day one list, or a real day?** Default: one list, so that rising demand can be played in one
   sitting. With real days an unfinished list would be replaced at midnight and demand would rise only after
   a complete day.
2. **May Otto be given more than one order at a time?** Default: one for him, one for you, as in the split.
   With five to ten orders a day that is three to five runs a day.
3. **How long does Otto take?** Default: 45 s of play for each delivery, an estimate. Shorter and he always
   waits at home; longer and the player comes home to "on the road". **Answered 24 December:** "I think we
   should make it longer maybe, more realtime. So in the mechanics it is first almost a question if you use him
   cause there s not so many tasks yet. The real advantage shows in the build and when more tasks are
   available". Built: [above](#after-the-owners-answers-24-december-later). The numbers are still a guess.
4. **Do the two deliveries of the opening count among the first five?** Default: no, five new ones.
5. **Should the Home button appear at the first parking at home**, as in the study, with Otto's gate line in
   it? Default: it appears after the first visit to Home, when Home has something in it.
6. **Should the free repair wait for a button**, as the study draws it ("Repair for free")? Default: the van
   is repaired as it stops, as built, and the card says so afterwards. **Answered 24 December:** "Do we have
   enough space especially on phones if not leave it". It fits; built.
7. **Cash in Home?** The study shows a cash row. Default: left out; "two things only". **Answered 24
   December:** "I guess so i m not sure what you mean". Built: one plain row.
8. **The pay shown and the pay given.** A row shows the pay by distance; the game adds for time left over and
   an undented van, as for every delivery. Default: unchanged (already open in `opening-build.md`).
9. **The lawyer, the bank and the customer have no portrait.** Default: the yard and the uncle's van.
10. **The lines of A10**, in the three languages.

## Not checked while writing this plan

Nothing was built or run. The study was opened in Chromium at 320 × 568 and four of its moments were looked
at (Home with two vans, the first repair, Otto's offer in German, the parked street with the Home button);
its stylesheet was read for the values in B2. Whether Home with five rows fits 320 × 568 is an estimate.
Whether the game's ticks stand while a card holds the game, and where a visit starts after `done`, were read
from the code in passing and not tried: Part A checks both.
