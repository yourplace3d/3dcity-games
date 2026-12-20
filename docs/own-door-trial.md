# Trial: your own street first (`?try=owndoor`), 19 December 2026

A trial behind its switch. **Not live, not merged, not decided.** It changes a newcomer's first run, so nothing of
it goes live before the counts of 23 December are read, and then only on the owner's word
([Now](../DEVLOG.md#now), "On hold").

The owner on 19 December 2026: "Start building the last three suggestions you had form the Reddit post". This is
the first of the three in the devlog's proposal of that day; the [handoff](handoff-own-street-and-best-times.md)
has the reasoning.

## The player problem

"Drive any city" and "Choose a city" name no place a newcomer cares about, and most newcomers stop before their
first delivery. The game can start at a street already (the search takes one, "Where I am" asks the device), but
the first delivery then goes to a stranger's door a short way on.

## What the switch changes

Open a pull request's preview, or the game on a developer's machine, with `?try=owndoor` (with other trials:
`?try=owndoor,nochristmas`). On [the preview of #124](https://yourplace3d.github.io/3dcity-games/preview/pr-124/?first5&try=owndoor,nochristmas) add `first5`: a
preview starts from a copy of the player's own game, and own door is for someone who has never delivered;
`first5` makes each load of the page a first visit. The switch is read once as the page opens and does nothing in the live game.

1. **The start screen asks for the player's own street.** Two lines change, in all three languages:

   | | today | with the switch |
   | --- | --- | --- |
   | under the title, en | Choose a city, take the wheel and make your first delivery. | Type your own street, take the wheel and deliver to your own door. |
   | de | Wähle eine Stadt, steig ein und mach deine erste Lieferung. | Gib deine eigene Straße ein, steig ein und liefere bis vor deine Haustür. |
   | pt | Escolha uma cidade, entre no carro e faça sua primeira entrega. | Digite a sua rua, entre no carro e entregue na sua porta. |
   | in the search box, en | City, street or lat, lon | Your street, a city or lat, lon |
   | de | Stadt, Straße oder Koordinaten | Deine Straße, eine Stadt oder Koordinaten |
   | pt | Cidade, rua ou lat, lon | Sua rua, uma cidade ou lat, lon |

   The title "Drive any city" and the list of cities stay.

2. **A newcomer who names a door delivers to it first.** A place counts as a door where the search found a
   street or a house rather than a town, where coordinates were typed or came in the link, and where "Where I
   am" asked the device. A player who has never delivered anything is then put down about 300 m of road from
   that place, beside the car, which faces the way there.
   - *A plain run:* one yellow ring a short way on, as for any newcomer. Taking it says "Package on board: it is
     for your own door, at the yellow ring", and the drop-off is on their street at the place they named. The
     end says "Delivered to your own door (1 of 3)". Pay and clock follow the first delivery's rule of today.
   - *A Christmas run* (every visit until 26 December): the tree on the car goes to the door; the card names
     "your own door" where it named a family's.
   - A package lost to its clock is offered again, for the door again.
3. **Everything else is as today:** someone who has delivered before starts at the street they named; a town
   or a well-known city starts as now; a friend's run, a party, a wish and a hidden gem keep their places.
   Where nothing can be laid to the door (no street within 200 m, no way that keeps to the one-way streets, the
   edge of the part of town loaded), the first delivery of today is laid from the place they named.

Nothing new is sent anywhere. The search asks the same two services as today; the game does not count where a
visitor is nor what they typed, and the trial counts nothing.

## The numbers, and why

All in `src/game/ownDoor.ts`. Those marked estimate were chosen, not measured against a player.

| | | why |
| --- | --- | --- |
| way from start to door | 240 to 380 m, 300 m looked for | a newcomer's first delivery of today: 269 to 306 m in the middle, none over 386 m (`firstDelivery.ts`, the owner's rule of 13 December) |
| a second, wider go | 200 to 480 m | where one-way streets, a dead end or a river leave no such place: 11 of 192 street corners without it, 1 of 192 with it. Estimate |
| the ring before the door | at least 120 m | the first delivery's own lower bound, so the package is not delivered the moment it is taken |
| street for the door | within 200 m | estimate |
| places tried for a start | 48 | in a stand-in town of one-way blocks, of 400 starts 24 tries found none 8 times, 40 once, 60 never |

The start is looked for first where the next part of town is not asked for at once. The door is kept as a place
on the earth, so a way that crosses into the next part of town still ends at it.

## What was measured

- **Laid out on map tiles, none of it driven** (`tools/first-delivery.mjs`, 24 street corners each in Berlin,
  Hamburg, Nuremberg, Lisbon, New York, Paris, Tübingen and São Paulo; each corner taken as a door, the nearest
  home within 80 m where the map has one):
  - a plain run laid to the door at 190 of 192 (one with no start: the first delivery of today from the place
    named; one with a start and no ring on the way: the first delivery of today from where they were put down);
    the tree at 190 of 192;
  - none of them against a one-way street; every one sets off the way the car faces;
  - ring and delivery together 295 to 304 m in the middle of each town, 211 m the shortest, 448 m the longest;
    the tree's way 295 to 308 m in the middle, 475 m the longest;
  - a plain delivery pays $90 to $110 in the middle with 52 to 55 s on its clock; the tree $150 with 67 to 69 s;
  - the car stands where the next part of town is asked for at once at 5 of 190 plain starts and 8 of 190 tree
    starts; 20 and 24 of the ways pass such a place somewhere. Today's first delivery does at 8 of Berlin's 24;
  - finding the start took 33 ms at the most.
- **Played in the browser** (`tools/own-door-test.mjs`, Chromium, one street in Berlin, the game's own driver):
  the start screen's words in the three languages; a street searched, put down 243 m off, the ring after 75 m
  and the door 239 m on, the first "Delivered" after 21 s of play; the Christmas tree at the door after 22 s
  (a second run: 23 s and 20 s); coordinates in a link; a town searched; a player with deliveries; and without
  the switch, where nothing changes.
- **Unit tests:** `tests/ownDoor.test.ts` (21) and `tests/places.test.ts`.
- **Without the switch, on the tree that holds both trials:** all 1,089 unit tests, and in the browser
  `tools/christmas-test.mjs`, `tools/first-minute-test.mjs` (nine set-ups) and `tools/spawn-test.mjs`. The
  Christmas check failed once, at its last step, while other checks loaded the same machine, and passed when
  run again.

**Not checked:** a real player, a phone or an iPad, a search against the live place services (they cannot be
reached from the cloud session, so the browser check answers them itself), whether the search's "street or
house" holds for addresses outside the towns tried, and how long a newcomer who drives it themselves takes.

## Open, for the owner

- **The words.** The two start-screen lines and the two delivery lines above are drafts. Suggested on 20
  December, not decided: keep them as they are. The line under the title says what to do and what happens, and
  the search box still names a city, so nobody who wants Tokyo is turned away. The title "Drive any city" stays.
- **Coordinates in a link count as a door.** A newcomer who opens a link to a place is put down 300 m from it.
  That suits a link to one's own house and may surprise on a link to a sight.
- **"Where I am" counts as a door** as well: the device's place is used for the start only, as today, and is
  never counted.
- **Counting.** How many newcomers start at a door, and whether more of them reach the first delivery, cannot be
  read today. It would need one more value in the play count on the server, which only the owner can change.
  Not built.
- **When.** Not before 23 December's counts; it would otherwise change the first run inside the weeks compared.
