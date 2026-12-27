# 3DA

> This repository preserves an earlier open-source version of 3DA. Active development continues separately.
>
> The existing MIT licence applies to this release.
>
> [Play the latest version of 3DA](https://mindmacher.com/3da/)

**Drive any city.** (Working title was *Drive it 3D*.) A small top-down driving game on the real 3D map of any place on Earth:
the streets, buildings, water and hills come from the same map squares as
[Your Place](https://github.com/yourplace3d/3d-city).

**[Play 3DA →](https://yourplace3d.github.io/3dcity-games/)** · start in a city straight away: [Berlin](https://yourplace3d.github.io/3dcity-games/#Berlin) · [Hamburg](https://yourplace3d.github.io/3dcity-games/#Hamburg) · [New York](https://yourplace3d.github.io/3dcity-games/#New_York) · [Tokyo](https://yourplace3d.github.io/3dcity-games/#Tokyo)

## Design references

Start with the [one-page brief](docs/game-brief.md) and [devlog](DEVLOG.md). When a rule changes, update its reference and link the evidence in the log. [HANDOFF.md](HANDOFF.md) preserves earlier engineering decisions.

| Question | Where to look |
| --- | --- |
| Where did Claude or Codex leave the work? | [Master project index](docs/project-index.md) for repositories, branches, sessions and handoffs |
| What does the player do? | [Game rules](#how-it-plays), [first delivery](src/game/firstDelivery.ts), [first three chapters](docs/arrival.md) |
| What are the first minutes? | The haulage opening: [how it is built and switched](docs/opening-build.md#as-built-the-opening-becomes-the-games-opening), [the first visit to Home](docs/opening-home.md), [its lines](docs/opening-lines.md), [its counts](docs/opening-counts.md), [the repair at every pump](docs/pump-repair.md). Built 24 December 2026, live once the owner deploys it; until then the live game opens with the tour described under [How it plays](#how-it-plays). |
| What should it look and sound like? | [Brand](#brand), [HUD colours and type](src/styles.css), [browser audio](src/sound.ts), [radio](docs/3da-radio.md) |
| How do people speak? | Short, practical lines such as “Meet me in the yellow ring.” Keep the next action clear in [English](src/lang/en.ts), [German](src/lang/de.ts) and [Portuguese](src/lang/pt.ts). |
| What stays true across cities? | [Story rules](src/game/story.ts), [regional names](src/game/names.ts) and [continuity tests](tests/arrival.test.ts). The [original brainstorm](docs/brainstorm-story.md) records ideas. |
| Where do assets come from? | [Credits](#credits), [brand files](brand/), [roof data](docs/roof-squares.md), [generated cars](src/game/carBody.ts), [trees](src/game/trees.ts) and [music](src/radio/music.ts) |
| How does the city adapt to the device? | [Graphics trial, controls, measurements and iPad test](docs/graphics.md) |

## How it plays

- **Two ways to play, chosen on the start screen** and remembered. *Compare with friends*: a run of three
  deliveries against the clock, to send to a friend to beat. *Do jobs*: the open jobs from the stations in
  town, as many as you like. The menu (☰) switches between them. A run a friend sent is always a run.
- **Christmas** (1 to 26 December, by the player's own clock; `src/game/christmas.ts`, `src/christmasUi.ts`,
  `src/game/christmasLoads.ts`; the owner's wish of 6 December, built 8 December, then changed on the owner's
  word the same evening: a bigger tree, a present on the roof, and Santa's sled instead of the food; then: every
  visit begins with it, the tree already on the car, and its end offers a Christmas wish to send). **Every visit
  begins with a Christmas run**, for every player, new or not, whichever way of playing they chose (open jobs
  too), until 26 December: the first place of a visit; not a city to guess, nor a friend's run, party or birthday
  wish. **The tree is on the car the player starts beside**: getting in begins the drive home (in a car already,
  it is on that car at once; where no car is near, it is fetched as below). Its clock waits until the car first
  moves (faster than 1 m/s), so that a new player loses no time reading how to drive; a tree that did not get home
  (too late, caught, the car wrecked) waits in a ring where its leg began, and the words say so (both live since
  13 December 2026). A run of three is the tree, the
  presents and Santa's missing sled, all to one home: the player's own in the part of town loaded, the nearest,
  else a family's (a house 250 to 550 m off, named by its street, and at most 1.1 km by road from the car with
  the tree, as far as a run's first delivery goes; where no family's home is that near by road, the nearest a
  way leads to; for a player who has never delivered anything, a home a short way on along the street, the
  tree's way about 300 m: "The first delivery is a short one" below). The presents and the sled are fetched from
  a place of their kind where the map has one as far from the home as a run's
  delivery of that number goes (the presents from a bookshop, else a shop; the sled from the post office, where
  the letters to Santa go, else a bike shop or a hardware store; a tree fetched: from a florist or garden centre,
  else a hardware store, within 520 m of the player, `TREE_REACH`, so that the run begins where they are), else from
  a street there; one ring at a time, round the home. So the clock,
  the pay and the score are a run's (the owner, 8 December: "it shouldn't work differently than the normal three
  runs": measured on runs laid out from the same spots, about $880 a run before the time left, as a run of three;
  a first visit has the first flat's $200 after it), and a Christmas run sent to a friend compares as any run
  does: its link marks the legs `t`, `g` and `l`, which a page from before reads as plain deliveries. So does the
  game out of season: a friend's Christmas run opened from 27 December on is a run of three from the same places,
  with no tree, no sleigh and no Christmas trophy (`plainLegs`; until 9 December 2026 it was a Christmas run on any
  day). Its first package lies where the tree's car stood, which is where the friend starts: it is on board from
  the start, as the tree was. On the way
  the tree lies
  on the car's roof, tied down, then a present wrapped in red with a gold ribbon (in green on a red car), with
  O Tannenbaum on the car radio; with the sled the car sits in Santa's sleigh, red with a gold edge, two
  reindeer in front (the left one's nose red) trotting as fast as it goes, and Jingle Bells plays. On foot the
  tree is on the shoulder, the present in the arms, the sled pulled behind. Brought home, the tree stands lit
  by the door, off the street, until 6 January (kept as `3da-xmas`: the newest twelve, one to a spot; not shown
  while a city is guessed). The tour and the first line say "The car beside you has a Christmas tree on its
  roof", and the run's result says "Merry Christmas!" with **"Send Merry Christmas to…"**: the wish's card (as the
  birthday wish's, `inviteUi.ts`), whom it is for, who sends it, and their address if known. The link
  (`?xmas=Anna&from=Adam`, with `home=1` where an address was given) starts the friend beside a car with a tree
  on its roof, a run's first delivery from that address (about 800 m by road), and their run goes home there
  ("your home"); with no address, where the sender
  was, to a family's. Their run ends with the same card, so the wish goes on. A wish's link opened when its run
  cannot begin (after 26 December, or with no home there a run can be laid out to) is the game as usual under the
  wish's greeting, which says why no tree is on a car ("Merry Christmas, Anna! Adam sent you a tree: it waited
  until 26 December", `xmasInviteLate`), and leaves the address. `?wish=christmas` opens the card from
  the start, as `?wish=birthday` does the birthday's. Wishes are counted as invitations (`invite`: `xmas-made`, a
  link made with an address or without, `xmas-opened`, `xmas-done`) once the owner has pasted `docs/supabase/play_counts_xmas.sql` into the server; until
  then the server drops the words. `?try=christmas` turns it on on any day, `?try=nochristmas` off. In a browser:
  `node tools/christmas-test.mjs` (with `SHOTS=<folder>`, close pictures of each load from above). Live since
  8 December 2026, 18:41 UTC (#104, "Deploy the game" run 125).
- **Snow at Christmas** (the owner, 8 December 2026: "Maybe add some snow?"; `src/game/snow.ts`,
  `src/scene/snowCover.ts`). While the Christmas runs are on, everywhere on Earth: in Rio, Sydney, Dubai and
  Singapore as in Nuremberg, New York and Tokyo, with no difference made between one town's winters and
  another's (the owner, 9 December 2026: "That's the fun of it … it's just snowing everywhere. No difference",
  and of a clip, "ever wanted to see snowfall in Rio?"). Until the evening of that day snow lay north of 35° only
  (`SNOW_LAT`, now −90, the South Pole); a snow line by longitude and height that left San Francisco, Lisbon,
  Seville and Rome without was built and taken out earlier the same day. Flakes fall over the picture: drawn
  on the screen at depths of their own between the camera and the ground, so the near ones are bigger and slide
  past faster as the car drives, a few hundred in view; they drift on a light wind, fade out above 400 m (the look
  from high up on arriving) and fall down the picture in a leaned-back view. Snow lies on what faces the sky: the
  roofs (85 %, so a roof keeps a hint of its colour), a cap on the trees' crowns and on a fir's top half (only on
  their tops, with a level edge, so a tree keeps its green and is not taken for a rock; 10 December 2026), and the
  sports grounds, whose turf and lines just show through; fields, parks, lawns and woods are painted white
  (`SNOW_PALETTE`), again when the snow comes or goes while a part of town is played. The streets and the ground keep their colours, so they
  stand out as before. Not while a city is guessed (hidden since the days snow told a city lay in the north, and
  left so, as the Christmas runs are). `?try=snow` makes it snow on any day, `?try=nosnow` never. Live from
  8 December 2026 (#105). A clip's script on it, "Ever wanted to see it snow in Rio?":
  `docs/handoff-video-snow-in-rio.md`.
- **One mission at a time, one arrow** (the owner, 6 December 2026, having played it in Paris: "Only one
  mission a time meaning only one gps a time is necessary"). On a run of three the arrow and the rings are the
  run's alone: a home's stations, whose rings flash green after it, wait until it is over (from 1 December to
  6 December they had rings on a run too, and taking one ended the run). A way asked for in the menu meanwhile
  (a chapter of the story, a home in Real estate, the bank, a station from a message) puts the run down first,
  and a line says so; a way that comes by itself waits for the run's end. While someone at your door has your
  attention (the doorbell, below), the story and the homes announce nothing new. While a home here waits for a
  station's package (its green rings have the arrow) that is not the open chapter's own step, the story says
  nothing new and the open jobs' note after a run is not shown: the chapter's line comes once the package is in.
- **A story in eleven chapters.** Since 3 December 2026 each chapter can open as soon as the previous one is
  complete. Rent, the daily home point and recurring scenes still follow the calendar. The [opening](docs/arrival.md)
  takes the player through Arrival, Making rent and A roof over your head (the first flat). Next come Safe money
  (the bank), The regulars (a job at each kind of station), Housewarming (a party), The whole building,
  Landlord (the tenants' dispute), A stolen car, Your own garage and Your first hire. The [chapter rules](src/game/story.ts)
  track progress and [the Story tab](src/storyUi.ts) shows the next task. When chapter 5 opens, earlier
  station jobs count for contacts who have already written. The player still needs a job for each of the others.
  The opening contacts keep names from the starting region, even after a language change. Later, each
  person writes on their own kind of paper. The pump's attendant writes on a till
  receipt, the fire station's on a pager, the police officer in a notebook, the neighbour on a card, the
  friends in text messages, the tenants on a green note stuck to the door. Nobody calls. These later contacts
  keep names from the region of the first home ([regional lists](src/game/names.ts)). From chapter 4 on
  the story happens in the home town; elsewhere the menu's **Story** tab says where it waits and goes there.
  What happens at a home (a party, the first building, the tenants, a package for it) waits at that home: in
  another part of the home town the tab says "Go to your flat on Lindenstraße" instead of showing a way.
  No message interrupts a run of three, and there is no story in Where am I? or on a friend's link. One line
  asks instead, once a visit: as a visit begins with a run of three or the Christmas run and a chapter from 4 on is
  open, **"Continue the story"** (11 December 2026), with the chapter and what it asks. It comes once the place's
  name and the first lines are gone (10 s of play at least, 1.5 s with nothing said), never over a card or a box of
  the game's (measured in place first: on a phone the lines lie over the panel of a building for sale), and never
  with a package on board. At Christmas, though, it comes 3 s after getting into the car with the tree on it, the
  tree on board (the owner, 11 December 2026: "It can appear three seconds after entering the car maybe?";
  `GO_ON_IN_CAR_S`). Its button is the Story tab's: the run is put down (the tree with it) and the way shown, or
  "Go to" the home town; "Not now" keeps the run (`goOnTick` in `src/storyUi.ts`). Counted (`story`: `offered`
  when shown, `go` or `town` for its button, `later` for "Not now"; `docs/supabase/play_counts_story.sql`, on the
  server since 12 December 2026). Each
  chapter finished in play is counted (`chapter`, its number), once a browser; chapters ticked for a player
  who was further on are not. (The server dropped chapters 9 and 10 until `docs/supabase/play_counts_firsthome.sql`.) The Story tab also keeps "The story so far": each choice, and how it went.
  Kept as `3da-story`.
- **Landlord, the tenants' dispute** (chapter 8, `src/game/dispute.ts`; then one of the things that happen at
  the homes). The tenants of a home in the home town stop paying (a whole building first) and ring at its door
  (the doorbell, below), in one of two moods, chosen at random: the heating is broken, or money is tight. Their
  rent waits at the building. Stop at their door, hear them out, and choose: **insist on all of it** (a rush job: the part from a fire station) or
  **accept part of it** (a supply run: what the flat needs, from a fuel station); "Not now" puts it off. The
  choice that fits the note gets a longer clock (×1.4) or a lighter load (half the slowing). In time, insisting
  brings all the rent that waited and a tip; too late, the court orders them out, and the officer and a
  colleague are a clean run from a police station to the building: a bill of 5 days' rent, taken from the rent
  that waited first, and new tenants with your next delivery. Accepting part without a new dent brings what
  waited, at a fifth less rent for 7 days; dented, the old boiler gives up, and a package from any station
  brings a new one at 3 days' rent. Tenants are made up per home (ten kinds, first names of the home's
  region) and stay until the court's order; those it went well with bring dessert to your next party there.
  From the first dispute settled on, disputes also come as events (a home bought 3 days ago or more, none
  there for 14 days since the last was settled; nothing new begins in a part of town where something is open).
- **Find the car** (`src/game/find.ts`), the pump attendant's first scene, from the day after chapter 5, in the
  home town: a customer's car was taken while she paid. It is parked 250 to 520 m away, somewhere in an orange
  circle on the little and big maps (never in its middle; after a minute it closes in). The car is pink or lime
  green, a colour no other car has. Seen within 40 m with a clear view, it gets a ring; get in and stop at the
  yellow ring **by the garage** (your own, if it stands in this part of town, else the nearest; by the pump
  only where no garage stands on a street here). Pays like a supply run of the way back, and the customer
  lends you the car for the day. While it is on there is nothing else; a run, a party or another place puts
  it off until the next day. **It comes round again five days after it was played** (`FIND_EVERY_DAYS`),
  offered once a day from then on. Handed over at a garage that is not yours, the garage is offered for sale.
  **It can be begun at a garage too**, by "Find a customer's car" in the garage's panel (`findOpen`,
  `StoryUi.findFrom`): by anyone, in any town, with no chapter to wait for, until it has been played once and
  again five days after each time. The car then comes back to that garage; the pump's person says nothing.
  The first of the chases: a tail and a wild chase are to follow. Settling the first one ends the story and earns the trophy "The whole story".
- **Where am I?**, the third choice on the start screen: you are put down in one of about sixty well-known cities without
  being told which. Drive around, then pick the city from four names (two of the wrong ones are cities
  nearby). A pick at once is worth 1,000 points, each second of looking costs 4, a wrong pick 250 and
  that name. Until the pick, the city's name, the names of its sights and the address in the link are
  kept back; street names on the big map stay, as a clue (`src/guess.ts`). A city you have guessed can be
  sent on: the link (`?g=…`) puts a friend down at the same spot with the same four names and your
  points to beat, and does not say which city it is. All of it travels in the link, as with a run.
  The radio is hidden until the pick so its music cannot give the region away.
- **The first minutes are the haulage opening** (decided by the owner on 23 and 24 December 2026; built, and
  live once he deploys it): you inherit your uncle's small haulage company, a flat, an old delivery van and a
  tenant, Otto. Five drives: to the lawyer, to the bank, the van home, one delivery, to the pump, where the
  first repair is free; then Otto offers to drive, and the first visit to Home hands out the day's orders. After
  it every pump repairs a damaged car for $40. A player with a game from before is asked once whether to see the
  story or carry on as before. On with no word in the address; `?try=classic` on a preview or the dev server
  gives the game as it was (`src/openingTrial.ts`, `src/openingUi.ts`, `src/game/opening.ts`,
  [how it is built](docs/opening-build.md#as-built-the-opening-becomes-the-games-opening)).
- Before that opening, and still wherever it keeps out (a friend's run, a party, an invitation, a city to guess,
  streets too thin for its places), the first time you play a short tour walks you through it: get in, pick up, deliver, and what the
  police are about. It moves on as you do each thing, and can be skipped. Its first card comes once the
  camera has come down to you, and says one thing: tap **Get in** (or press E). Until you do, the car
  you start beside has a yellow ring round it and the button pulses; walk off out of its reach and the
  card says how to walk back (`tour` and `firstStep` in `src/main.ts`). On a touch screen "Skip the tour"
  takes two taps: the card lies bottom left, where the thumb that steers comes down, so a first tap only asks
  ("Skip? Tap again") and a second within four seconds skips; with a mouse it is one click. The last card comes
  3.5 s after the first delivery, once the delivery's own line has been read (both live since 13 December 2026).
- You start on foot beside a parked car. Walk up to any car and get in: parked ones are free, taking one with a
  driver in it is an offence. The car you start beside stands the way its street goes on: on a one-way street
  the way the traffic goes (it stood against it on every one the map draws the other way round), and not facing
  a dead end where the other way leads on (`wayToFace` in `src/game/firstDelivery.ts`; live since 13 December
  2026). And it stands where a car fits (`src/game/startSpot.ts`; the owner on 13 December 2026: "fix the start
  car sitting in walls as well"; live since that day). It was put 1 m outside the edge of its street, as wide as
  the map gives the street, and nothing asked whether a car fits there: on a lane between houses that is
  narrower than the map says, that is inside a house, and from one such start in the old town of Nuremberg the
  game's own driver could not get the car out. Now: at the kerb there, as always, where a car fits (its middle
  and both its ends clear, as the game asks before it parks any car); else at the kerb a few metres along the
  same street, either way, the nearest place it fits within 24 m; else in the road there, as near its side as
  the houses leave room for; and in the middle of the road where not even that fits, rather than in a wall. The
  player stands on its pavement side, or on its road side, or behind or before it, wherever they are clear of
  walls. The same after being caught, when the player is put down beside a car a few streets away, and where a
  wish or a party puts them down a little way off. At 96 street corners in Nuremberg, Lisbon, Tübingen and
  Berlin a car did not fit where it used to be put at 28 (its middle inside a building at 9), and fits at all 96
  now: 68 at the kerb as before, 16 moved along the street (20 m at most), 12 in the road (8 of them in Lisbon),
  none in the middle.
- **The first delivery is a short one** (`src/game/firstDelivery.ts`; proposed in the review of December 2026,
  the owner on 13 December: "do the 1. Of the bigger ones"; built and put live that day). For a player who has
  never delivered anything (kept in the browser), the first delivery is about 300 m of road from where they
  stand to "Delivered", and begins the way the car beside them faces. In a plain run one ring waits 45 to 140 m
  on along the street, and its drop-off is 120 to 280 m on from there, the way they come to the ring (the way to
  it by road must set off that way too, not back past where they came from), in front of a shop where one is
  passed; in a Christmas run the tree on the car goes to a family's home 200 to 400 m on (where no home is that
  near by road, to "a family round the corner" at such a place, the tree standing beside the street; where the
  streets ahead wind or end before that, as in the Alfama in Lisbon, a place 160 to 230 m on). The places are
  found by going on along the streets as they may be driven (mostly straight on, a turn now and then, never
  against a one-way street, never round the block and back), not by the straight line: on the one-way streets of
  New York most places 100 m off as the crow flies are a long way round. None of them is a place whose only way
  by road, in the part of town loaded, runs against a one-way street: the arrow would lead a newcomer up it
  against the traffic (a family's home near by whose street is entered from outside the part of town loaded;
  from one street corner in the old town of Lisbon 10 of 12 lay-outs of the tree were such, now none). Its clock
  and pay are any delivery's, worked out from its way ($70 to $140 and 44 to 64 s on the clock for a package,
  $90 to $290 and 50 to 109 s for the tree, before the time left), so a first run scores a few hundred dollars
  lower than a later one; with its second and third delivery it still pays a few times the $200 the first flat
  asks for. From the second delivery on, and for anyone who has delivered before, a run is laid out as always;
  where the streets have no such place it is too; and a run sent on to a friend carries its places, so theirs
  has the same short first leg. Measured on 13 December 2026 from 24 street corners each in Berlin, Hamburg,
  Nuremberg, Lisbon, New York, Paris, Tübingen and São Paulo (`tools/first-delivery.mjs`; the middle one of each
  town's 24): before, 1.2 to 1.8 km of road to the first "Delivered" in a plain run and 632 to 878 m for the
  tree; now 269 to 306 m and 265 to 333 m. A near ring was found at 190 of the 191 corners where a run can be
  laid at all, at 166 of them at the first try; at 182 the way to it sets off the way the car faces, and at 185
  the way on to its drop-off does not turn the player round at the ring. No tree went further than 585 m (2 of
  191 over 400 m). None of these ways runs against a one-way street (of the ways laid out as usual from the same
  corners, 2 plain runs' and 4 trees' do), and 56 of the plain ones and 63 of the trees leave the middle of the
  part of town loaded, so that the next one is loaded on the way (of the usual, 166 and 118). The one corner
  without a near ring is on a viaduct in New York, where the way by road is worked out from the street below:
  there the usual three rings are laid. Played in a fresh browser from Berlin's start with the game's own driver
  (`tools/first-minute-test.mjs`): the first "Delivered" after 16 to 30 s of play in its nine set-ups, a
  Christmas run among them. And from the starts of eight towns with the tour (`tools/spawn-test.mjs`: Berlin,
  Hamburg, Nuremberg, Tübingen, Lisbon, New York, Paris, São Paulo), with the start car where a car fits: each
  first Christmas delivery was made, 18 to 54 s into the play, also from the start in the old town of Nuremberg
  where the car stood in a wall (3 drives of 3; none of 6 before). In Lisbon 9 drives of 11 delivered. In the
  two others the tree came too late; the one that was followed went to a family's home up a lane some 4 m wide
  between its walls, and the game's own driver wedged at its mouth, 28 m short. Whether a player gets a car up
  that lane was not tried.
- **One text at a time** (live since 13 December 2026). After a delivery a trophy and the homes' words
  wait their turn (`src/oneByOne.ts`): one at a time, never while another line is up, and not while a run's
  result is due. A trophy earned while the game waits behind a card, as on a right guess of the city, is said
  once the card is closed (it showed at once, dimmed under the card). The card "Private mission: your first
  home", put off with "Later", comes back after 3 more deliveries, then 6, then 12 (it came back with every
  delivery). On a phone the name of a sight keeps clear of the game's boxes and lines or is not shown, and the
  name of a song on the car radio goes under the little map.
- **The pay floats over each package's ring** (since 2 December 2026, after a look at Svrljig Auto Theft,
  a one-town game on the same map: there the pay floats over every job). A package's drop-off is chosen as its
  ring is laid (`Marker.plan` in `src/game/game.ts`), so the amount is the one the job pays, before the bonus
  for time left; a station's card says it too. Not over a mission's package (its drop-off is the mission's)
  nor in a run a friend sent.
- **A package for a shop says what it is.** A drop-off is laid in front of a shop or public place of a kind
  the map records where one lies at a fitting distance (16 kinds: pharmacy, bakery, café, restaurant, bar,
  shop, florist, hardware store, school, clinic, dentist, butcher, bookshop, hairdresser, post office, bike
  shop; `src/game/cargo.ts`), and the package is then what such a place waits for: "Flour for the bakery" on
  pickup, "Flour" on the job's line. The place is never named, only its kind; the same place always waits
  for the same thing. Elsewhere it stays a package. Station jobs keep their own line.
- **Own a flat in ten minutes.** A player without a home sees under the cash how long is left of ten
  minutes of play to own one, and how much of the flat's price they carry ("Own flat in 7:41 · $120 of
  $200"). Made in time it earns the trophy "Moved in fast"; when the time is up the line goes and the flat
  still waits, with nothing lost and no money either way. Only play in a city of the story counts, and it is
  kept as `3da-movein`, so a page opened again goes on (`src/game/moveIn.ts`; `MOVE_IN_S`, an estimate to
  tune from play). A player who owned a home before is not shown it.
- **Turquoise rings** are packages. Drive through one and a **yellow ring** appears somewhere a few hundred
  metres away: get there before the clock runs out for cash, with a bonus for time left. **No job pays
  more than $300**, with everything that comes on top (`JOB_MAX` in `src/game/services.ts`): rent is
  where the money comes from.
- **Open jobs.** A run stays three plain packages from street corners, so that runs compare. The open jobs
  are their own way to play, and a run's result also leads on to them. A short note says how to find them: a
  ring waits at the nearest fuel station, fire station and police station, as often as you go there, in the
  colour of its sign: **orange** at the pump, **red** at the flame, **blue** at the badge. Stop at it and a
  card offers the job:
  - **Supply run** (fuel station): a heavy load. The car is slower away, slower to stop and slower uphill.
    It pays a quarter more, and a fifth on top for a car without a new dent.
  - **Rush job** (fire station): a short clock, and every second left over pays three times.
  - **Clean run** (police station): pays best, but any offence on the way and the job is gone.
  An open job's own pay stops a little under $300, by kind (`PAY_TOP`: a package $260, a supply run $230, a
  rush job $220, a clean run $280), so that what comes on top still shows and a job done well reaches $300.
  The drop-off is a shop of a kind above, a sight or a public place where one lies at a fitting distance,
  otherwise a street.
- **Where a part of town has no such station on the map, one is made up**, at a spot worked out from its
  position on the earth: the same on every visit and for every player. Its symbol has a dashed ring.
- **Taxi and company.** After a run, take a local fare in a car or van. Finish it yourself before
  handing the route to a tenant in chapter 11. The first employee needs a home, a garage and a spare
  passenger car or van. Tap a taxi driver's name on foot to request a lift, or in your own vehicle
  for a passenger relay or wedding convoy. A driver can propose managing the fleet after three paid
  taxi trips. Approve each assignment or recall a driver in **Company → Fleet**.
  See [company rules](docs/roadmap.md#company-gameplay--20-december-2026).
- **A garage is bought, and keeps your cars** (the owner, 29 November). A garage has a car under a roof on
  its sign, on its roof and on both maps. It comes from the map's car dealers and repair garages and carries
  no name; where a part of town has none, one is made up, with a dashed ring.
  - **For sale:** until you own one in a city, every garage there is shown. Stopping beside one says what
    it is and what it costs: $5,000 (`GARAGE_PRICE`), then $100 a day for each car kept (`FEE`). It can be
    bought once a customer's car has been brought back for the first time ("Find the car", above; the job
    is begun in the garage's own panel, or by the pump's person asking), from its panel, and it is offered
    on a card when that car is handed over at it. "Not now", or too little money,
    says that its jobs cannot be taken and that it will be offered again: the same card, the next time. It is
    paid like a home: from the cash, and in the home town the rest from the bank.
  - **One place for a city:** the garage you bought is your one garage there (a city is what lies within
    25 km of it), and the city's other garages are no longer shown. **Garages are local:** a car is in the
    garage it was parked in and nowhere else, so in another city you buy another, and it is empty until you
    park a car there.
  - **Keeping cars:** stop beside your garage in any car you got hold of and park it: it is yours from then
    on. Three spots. A kept car can be taken out there: it stands on the street and you sit in it. Nothing
    has to be parked back: left anywhere, or wrecked, it is at the garage again.
  - **The day's fee:** $100 for each parked car, with working cars exempt, for each day you are in that city, as rent comes in for each
    day you come back; nothing for days away, and nothing on the day a car is parked. It is taken as you
    arrive, or when you stop at the garage. **Where the money does not reach, the cars stay yours and stay
    in until that day's fee is paid**; selling one there is still possible.
  - **Repair and paint shop:** the car you drive up to your garage is made whole, for nothing. A bus gets
    new paint for $50.
  - **Selling:** a kept car can be sold, at the second press, which frees its spot; it pays little ($100 to
    $200). A police car is not sold: it can only be given up, for nothing. A bus is sold once it has new
    paint; it then shows that paint on the street, and sells for $150. Trams and trains stay on their rails
    and cannot be parked.
  - **Open during a run of three too**, between its deliveries: a run is what a visit begins with unless
    "Do jobs" was chosen, so a garage shut during it would be one most players never see open. One of the
    garage's jobs taken then ends the run, and the panel says so first ("A job from here ends your run of
    three.").
  - Not while a package is on board, a car is looked for, or a city is being guessed. Kept as `3da-garage`
    (`src/game/garage.ts` for the rules, `src/garageUi.ts` for the panel). Cars kept before garages were
    bought (the preview of 28 November) stay: the garage they stand in is the player's, for nothing.
- **A garage has its own job: a car to deliver. It is its owner's**: someone with no garage does not see it.
  "Deliver a car" in the panel of your garage stands a car that
  looks like no other by the garage, with you in it, and a yellow ring at its owner's across town. **A new
  dent on the way and the job is gone**, as an offence ends a clean run; nothing is paid, nothing is lost,
  and it can be taken again at once. No clock runs. It is handed over by stopping at the ring in it; you
  then stand there, with an ordinary car at the kerb to go on with. Each delivery done well is one level up,
  to the eighth: the way is a little longer and the pay a little better ($200 to $300, never more than a
  job pays). There are three special cars, in plain words and with no makes: an old cream convertible (slow,
  and it dents most easily), a long black limousine (from the second level) and a dark-green coupé (from
  the fourth, the fastest car in the game). **A car delivered without a dent is for sale at your garages
  from then on** ($2,000, $3,000, $4,000) and, bought, is kept like any car and sells again for two
  fifths. A customer's car that was not handed over stays on the street and cannot be kept. The rules:
  `src/game/specials.ts`; the job itself: `Game.startCare` in `src/game/game.ts`.
- **Three deliveries make a run.** Each drop-off is a little farther and the clock a little tighter than
  the one before. What the three earn, less any fines, is the score; it goes on a scoreboard, with your
  name if you care to write one. The board is kept in the browser, so it is the board of one device.
- **Homes.** Cash buys flats and houses. Each pays rent once for every day you come back: on the first visit
  of a calendar day you get a day's rent ("Welcome back. Today your homes paid you…"), the same however long
  you were away, about a quarter of what the home cost. Nothing comes in while playing. Right after a run of three, the result card offers the dearest flat or house near where
  it ended that the cash will buy, and a bigger one to save up for. Stop beside any building to see its price:
  a block of three floors or more is split into flats (one flat, or the whole building); a smaller building
  is a house. Sheds, big low halls, towers and anything at a sight, school, place of worship or marked
  station are not for sale. Prices are a guess from the map, ranked within each area so every town has its
  cheap and dear streets: a dense part of town, a park, water or a sight close by raise it; a big road or
  railway outside and a district of halls lower it. The cheapest flats cost about one run's pay. Where a
  place has hardly any blocks of flats, its bigger houses hold flats. Owned buildings carry a yellow house on
  the roof and on both maps. **Real estate**, a tab of the menu (☰, or the house button beside it, whose ring
  fills with home points), lists them by town with what each pays: *Go there* starts beside one, and in the
  town you are in, *On the map* shows it blinking on the big map and then points the arrow at it (a run of three
  is put down for it first). Each
  delivery earns a home point; a flat takes 2, a house 10. The menu's **Trophies** tab lists 32 things to do, from a first car to ten homes in five towns, a police station's job, a car delivered for a garage without a dent, a package brought in a bus, and a place played far from home; one that counts something says how far along it is ("312 of 500"). A group of the seasons holds those earned only in their season, from 8 December 2026 the first, "Christmas": the Christmas run finished, Santa's sled brought home, a friend's Christmas run too while it is Christmas (the owner: "So there will be some seasonal ones").
  Now and then something happens at a home (it needs renovating, or, after the story's chapter 8, the
  tenants stop paying); its rent waits at the building until it is solved. A home that needs a station's
  package has its stations' rings flash green once no run of three is on. A station's package for a home can
  be taken up to 2 km from it: the spot at its door is kept as a place on the earth, so the next part of town
  loading on the way to a station doesn't turn the package into an ordinary job. Tapping "Bank" in the money box shows the way to the nearest bank. Cash and homes come along to every place you play: a new place is not a new game.
  Each player owns their own copy of the city. What you own is kept in the browser
  (`3da-homes`) beside your cash, so online saving carries it along (`src/game/homes.ts`, `src/homesUi.ts`).
- **The doorbell** (`src/game/doorbell.ts`, `src/doorbellUi.ts`, kept as `3da-bell`): someone rings at one of
  your homes, and a mission that fits begins at its door. A bell pops up with a ding-dong, twice, and the
  callers' note on their own paper with *Go there now* on it; under the bell, who rang (Friends, Tenants), not
  how far. Never during a run of three (the owner, having played it: a ring then waits, and sounds once the
  run's result has been seen). Otherwise whatever else is on goes on: nothing starts until you are at the
  door. Tap the bell or the note's button (or press T) and whatever is on is put down (a package on board, a
  car being looked for, a party), and from that moment the arrow points at the door and nowhere else, in the
  colour of the ring they wait in (green for tenants, pink for friends); no
  station's package is offered on the way, and nothing else is announced until you have met them. As the
  bell rings and for 45 s of play after, the story and the homes say nothing new either; a ring left for
  later lets them go on, and a tap still puts down whatever has begun since. Driving there without tapping
  does the same as a tap. At the door the callers stand in a ring (green for tenants, pink for friends):
  stopped there in the car (30 m) or on foot, their words come on their own paper while the game waits a
  moment, then the mission's card. Who rings, for now: a dispute's tenants (they want to talk; put off with
  "Not now", the bell is quiet until the next day, and they still wait at the door), and friends, for a
  party, once a day from the story's chapter 6 while a party still pays its home points, a while into a visit
  with a delivery made, at a home with nothing else open there ("We're at your door. Nobody got the food!").
  A car won and on its way home to the garage is not put down for a doorbell. Only in the home's own town; in
  another, the bell waits for you to come back. On a computer the bell is at the bottom right; on a touch
  screen, above the brake pedal, clear of a thumb on it.
- **Parties.** Stop beside a home you own (or tap *Party* beside it in Real estate) to throw one: friends
  are coming over and nobody got the food. Fetch the pizza from a restaurant, or drinks and snacks from a
  supermarket, about 800 m away by road (a pink sign; made up, with a dashed ring, where the map has none
  near), and bring it to the door before it gets cold. The clock starts at the pickup. Up a lane too narrow
  for a car you park and walk the last bit, never more than 150 m (with time on the clock for it); further
  than that, the friends meet you at the corner where a car can go. The door is always a spot on a street
  or lane with the open sky over it (`doorsOf` in `src/partyUi.ts`, `skySpot` in `src/game/services.ts`):
  where the lane at the home runs under a building (an arch, a way through a block), it is the nearest spot
  along that lane under the sky, within 24 m, and else the street in front; a door kept from an earlier party
  or sent in a link that lies under a roof is laid anew. Since 14 December 2026: until then the door could
  lie in the middle of a lane under a block, where the arrow points at a roof and nothing shows the way in
  (the owner, 13 December 2026, near Times Square: "i couldn t deliver the pizza in New York"). It pays no
  cash: the
  first party of a day pays 2 home points. Each home keeps its food place, so its party run stays the same.
  The party's food has a **pink** ring, as its sign. A station's ring flashes **green** (the colour of homes)
  while its package would go to a home of yours that needs it (`RING` in `src/game/services.ts`). Where to
  deliver is always yellow.
  At the end, one soft question: "Someone still missing for tonight's party?", with a link to send or "No,
  we're a full house". Whoever opens the link (`?p=…`) starts at that home and fetches the same food, against
  the time in it, and can send their time back. Nothing is paid for sending, and party links are not
  counted (`src/game/party.ts`, `src/partyUi.ts`, kept as `3da-party`).
- **Birthday wishes** (`src/game/invite.ts`, `src/inviteUi.ts`). Sent to the one whose birthday it is: a link such as
  `…/3da/?bday=Mia&from=Sam#53.55030,9.99350` (or `#Jungfernstieg 1, Hamburg`, looked up like a search)
  starts at that address with a card: "Sam wishes you a happy birthday, Mia! Your guests are here, and the pizza
  is still missing." Fetch the pizza from a restaurant near it and bring it back to your own party before it gets cold; while it is
  on, the car radio plays Happy Birthday, made by the game's own synthesizer (`Sound.song`; the tune is in the
  public domain). Such a link is made without code: the game's address with `?wish=birthday` (the older
  `?invite=birthday` and `?einladen=geburtstag` too) shows a card for the name, who wishes, and the address. Nothing is paid; only how many are made, opened and finished is counted.
  The other way round, a **party invitation** (`?party=<what's planned>&from=Sam#<place>`, made with a card
  of its own at `?invite=party`): whoever opens it starts a few hundred metres off, beside a car, fetches drinks and snacks on the way
  and brings them to the party; the card at the end says what is planned. With `bring=Kartoffelsalat` (the card's "What should they
  bring?") the guest fetches that instead; the host makes one link per guest. Neither has any button in the game.
- **Flats first.** A first home is a flat; houses open with your 3rd home, whole buildings with your 6th.
  A house or whole building you own can be painted, from the panel beside it. A player with no home who
  has the cash for a flat can tap **First flat** to hear about nearby homes. Stop beside a building
  and tap its price to see the details.
- **One owner per home** (the owner's decision of 5 December 2026; `src/claims.ts`, server side in
  `docs/supabase/home_claims.sql`, on the server since 5 December 2026, 19:59 UTC). Before a
  purchase the game asks the server; a house or whole building another player owns shows a grey mark and
  their paint, and its panel says "Sold" with no buy button. A block of flats can have several owners ("8
  of 12 flats are owned by other players"); a whole building only when no one else has a flat in it. The
  first-home mission's worn-down flat keeps its whole building for the player, as the story goes on to it.
  No connection: "Can't reach the realtor", and the purchase waits. Homes from before the switch are sent
  once: whoever bought first keeps a house or whole building, the other gets the price back. Homes are
  never released. The owner's name shows only if they tick "Show my name on my homes" in Real estate (with
  saving on), after a word check on the server. Buildings the map has no number for are bought as before.
  Tried in a browser against a local Postgres with `tools/claims-test.mjs`.
  **A building is its map number and its place** (6 December 2026, `docs/supabase/home_claims_positions.sql`):
  the map gives one number to groups of buildings (133 around Times Square share one), and until then one
  purchase took the whole group, grey sign and "Sold" on every building in it. Now a claim is the building at
  its place, found as a home is (nearest matching number within 5 m). Two claims are on the same
  building when they have the same number and stand within 5 m. A player can hold several homes under one
  number, and a home lost to someone who bought it first is named by its place, so no other home goes with it.
  Matching prefers the same number, with a fallback within 4 m for redrawn numbers. An ambiguous
  marker stays off the map. A stronger match wins regardless of the order in which homes were bought.
  An accepted new purchase that can no longer finish is reconciled against the homes actually kept.
  The grey sign of another player's home is above the building only, not on the maps (the owner's choice); the
  maps' key explains the yellow sign of the player's own homes.
- **Banks.** The town of your first home is your home plate. Its banks carry a symbol (made up, with a
  dashed ring, where a part of town has none); stop at one to pay in your cash. Money in the bank is safe
  from fines and pays for homes in the home plate, after the cash you carry. No interest, and rent comes in
  as cash (`src/game/bank.ts`, kept as `3da-bank`).
- **Cash stops at $1,000,000** for now (`MAX_CASH` in `game.ts`): above it, pay and rent are not added, and
  the game says so once. Open jobs pay more with each delivery made, up to the 50th; since no job pays more
  than $300, that shows on short ways only. A run of three still counts what each delivery is worth as its
  score, above $300 too, so that runs compare with those made before. The cash for it stops at $300.
  Receipts use the actual increase in cash. A garage sale waits until the whole price fits.
  A disputed home refund goes to cash first and savings second. The home save carries any unpaid
  amount until space opens, including on a later visit.
- **A place opens seen from above:** about a kilometre of it for a second, then the view comes down to you
  in three and a half seconds, so you see where in the town you are. You can move straight away. When a run ends
  the view rises again behind the result, and comes back down when you drive on.
- **The place is announced** across the screen as the game starts there; for a link with nothing but
  coordinates the game asks the place search which town it is (the point rounded to about 100 m).
- **City detail trial.** From high above the city, small trees switch to lit cards. At street height the
  renderer skips groups of buildings outside the view. A worker prepares nearby roofs and small regional
  details, with a fallback in the game thread. Signs clear the visible roofs. Slower devices can draw less
  scenery and smaller shadows automatically. Compare eight places including five monuments in
  [the PR preview](https://yourplace3d.github.io/3dcity-games/preview/pr-119/trees.html) or
  [benchmark the same drive twice](https://yourplace3d.github.io/3dcity-games/preview/pr-119/benchmark.html).
  [Measurements and controls](docs/graphics.md).
- **Roofs in the colours of the place.** Where OpenStreetMap records a building's colour or material it gets
  that colour, toned down. A building with nothing recorded takes the colour of one of its nearest recorded
  neighbours (at least 6 within 400 m; common colours spread, odd ones barely; recorded greens and blues are
  shown but never handed on). With too few nearby, the square's own mix is used, and with nothing recorded the
  plain palette. A building keeps its colour on every visit. Hamburg comes out brick, Freiburg sandstone,
  Paris pale stone; central Barcelona has almost nothing recorded and stays plain (`src/game/localColours.ts`).
- **Sound**, made in the browser with no sound files: an engine that rises with the speed and drops back as it
  shifts up, tyres on a handbrake turn, the siren of police on your tail, a train's horn as one comes near,
  and short notes for a package, a delivery, a finished run, a crash, a fine and a splash. The ♪ button turns
  it off; the choice is remembered (`src/sound.ts`).
- **Well-known sights have their names.** About a hundred in the cities the game knows by heart (the Arc de
  Triomphe, the Brandenburg Gate, Tokyo Tower): the name stands over the sight when it is in the picture, at
  the edge of the screen with the distance when it is within 320 m, and beside a gold star on the big map. The
  list is kept by hand in `src/landmarks.ts`. Where a square has none of those, public places from the map
  are named instead, one of each kind and six at most: town hall, railway station, museum, theatre, library,
  stadium, bus station, ferry terminal, cinema, marketplace, swimming pool, sports centre.
- **Small water is a basin.** The map calls every small piece of water a pond and has no word for a
  fountain, so the game goes by size and shape: water up to 25 m across and compact is drawn as a basin
  with a stone rim, and a round one gets a jet in the middle. Larger or straggling water stays a pond,
  painted on the ground. A swimming pool gets the rim and a paler blue (`src/game/basins.ts`).
- **Fuel, fire and police stations carry a symbol and no name**, on their roof and on both maps. Shops, restaurants, hotels, schools, hospitals, places of worship, courts and post offices
  are neither named nor marked.
- **Challenge a friend.** After a run, a button makes a link to it. Whoever opens the link starts where you
  started and plays the same three packages and drop-offs, with your name, score and time to beat, and can
  send their own run back. Traffic and police are not the same twice. The link holds everything, so
  no server keeps runs; it also means the score in a link is only as honest as its sender. The game
  counts challenge links made and opened, and visitors who arrive by the link under a video
  (`?ref=youtube`), each with the region of the map being played (a square of one degree, about
  100 km). It also counts how it is played, per day: a visit, once a day for each browser and only once
  the page is touched, as "new" (first time) or "back", with where it came from in one word (direct,
  youtube, search, challenge, link, or wish for the address that opens the birthday-wish card,
  `?wish=birthday`); a run begun, and a run of three finished; a home bought; rent
  collected on a return; a Where am I? round; how long a visit played, as one of four spans; each step
  of the first-time tour (1 a city loaded, 2 in a car once the camera has landed, 3 a package on board,
  4 the first delivery; once a page for each), the tour skipped with the step it was at, and the page
  left while its first card was up (live since 13 December 2026: every step that is passed is counted,
  in order, also one whose card never shows and after the tour was skipped, `src/tourSteps.ts`; at Christmas
  getting in is having the tree on board, steps 2 and 3 at once, and from 8 December only a card that showed was
  counted, so the counts read as if nobody got into the car. "A run begun" waits for its first package's clock
  to run, which at Christmas is when the car first moves with the tree. And three new words: the first package
  lost to its clock before any delivery, `tour`: `late`; a run's result on the screen and which of its two
  buttons is pressed, `result`: `shown`, `again`, `on`. The server counts these three since
  `docs/supabase/play_counts_firstminute.sql` was put on it on 13 December 2026); each step of the way to
  a first home (`firsthome`: the card "Private
  mission: your first home" shown for the first time, or again after a "Later"; its answer, "Show me the
  place" or "Later"; the marked worn-down flats reached; one of them bought, or another first flat; the flat
  repaired), once a browser but for "again" and "Later", what was counted kept in the browser (`3da-counted`)
  and never sent (`docs/supabase/play_counts_firsthome.sql`, counted only once the server has that change); and which
  city is played, once for each city in a visit: one of the well-known cities by name, or any other
  place as its square of one degree. What a visitor types is not sent, nor is "Where I am" or a
  Where am I? round (that is where they are, or a place they were not asked to pick).
  Each count is a word and a number for the day, and nothing else: nothing about the player, the friend
  or where they are. Whether a browser was here before is a date kept in it (`3da-visit-day`) that is never
  sent. Test browsers and the developer's own machine are not counted (`src/linkCount.ts`,
  `docs/supabase/play_counts.sql`). Saving
  online is offered on the first-home card and on the start screen once the player owns a home (`?try=nosaving` in the address hides it in that browser). Saving is optional: a player who enters a name on the start screen has their name and game kept on
  a server, to go on with it on another device, and can delete it there again; without a name nothing
  is sent (`src/cloud.ts`). The card says so under the button. A saved game not played for six months is
  deleted; 20,000 saved games at most for now, 150,000 characters each (`docs/supabase/saves_limits.sql`).
- **Heat.** Knocking people over, taking someone's car and ramming traffic or the police raise it (up to
  four badges). Driving the wrong way down a one-way street costs nothing, unless a police car sees you do
  it: then they follow you, at a distance, and never catch you for that alone. Turn off the street, drive
  the right way again or stop for them, and they let it go with a warning: no fine, and what you carry stays on board (a clean run is
  gone all the same). Anything on top (a crash, someone knocked over) makes it a chase like any other. One badge
  is hardly a chase (trial #118, the owner, 19 December 2026: "almost as nothing happened"): no police car is sent,
  one that sees you follows at town speed, one you drive at moves into your way, and out of their sight it goes
  in 5 s, with no escape bonus. From two badges they hunt you, and more heat brings more police cars
  (`src/game/pursuit.ts`). Stay out of their sight and it cools off; stop next to one in a chase and you're
  caught and fined. Live since 13 December 2026: a patrol car in a chase that
  drives into you is not you ramming it (it steers at the player, and head on into one keeping their lane it
  counted as "You rammed the police" and another badge); it is rammed only when you drove into it at more than
  twice its own speed towards you, so one standing across the road, crossing or creeping still counts
  (`rammedPolice` in `src/game/game.ts`). And under "Caught!" a line says what else happened: "Your load is gone,
  and you are on foot a few streets away. Take the car beside you." (the same after being knocked out or
  wrecking the car).
- **The yellow arrow** shows where to go: over the ring while it is in the picture, else at the edge of the
  screen with the distance. In a car it points the way the road goes next, a spot 25 to 70 m along the way
  to the goal (further the faster you go), so it turns before a corner and points back for a turnaround;
  on foot it points straight at the goal, as one can cut across a square (`src/game/wayAhead.ts`). Live since
  13 December 2026: with several packages waiting, the arrow, the line on the road and the little
  map lead to the one nearest by road, not the one nearest in a straight line, which in a town with a river or a
  railway is often the ring across it (chosen again twice a second and kept unless another is clearly nearer, by
  15 % and 30 m, so the arrow does not swing between two rings); and in a car the distance on the arrow and on
  the job's line is the way by road, never less than the straight line. On foot it stays a straight line.
- **People in the street are solid to someone on foot:** you step round them, and they give a little way.
- **People look like people** (`src/game/figures.ts`): a round head with a nose, so that one sees which way they
  look; hair cut short, long down the back, tied up, or none; round shoulders that turn a little with each step;
  hands and shoes. One in seven wears a cap, some carry a rucksack or a shopping bag, and each is a little
  taller or shorter, broader or slighter than the next. While snow lies, half of them have a woolly hat with a
  bobble on, nearly half a scarf, and every other one a coat in a darker colour. You on foot, the police and the
  callers at a door are made of the same parts. Everyone is grown up: people get knocked over in this game.
  Since 14 December 2026: until then a person was seven plain boxes, a square of hair on a cross of shirt (the
  owner, 13 December 2026: "We need another enhancement of the people as well").
- **The little map can be moved:** press it and drag it to any corner; it stays there on that device. A
  short tap still opens the big map. **The big map names the main streets** (the bigger streets and
  avenues, written along them); the street view and the little map stay without names.
- **The little map** in the corner shows the streets around you, north up, with the way to the next ring
  drawn in, the rings, the subway entrances, and the police while they're after you. Tap it, or press `M`, for
  a big map of all the loaded streets (1.5 km across); the game waits while it is open. Press `G`, or the
  button on the big map, to also draw the way as a line on the road; the game remembers the choice.
- Cars dent: below a third they smoke and slow down. At zero the car you sit in blows up, and you start
  again a few streets away, on foot beside a parked car, as when the police catch you; it costs 15 % of your cash. Drive into water and the car sinks: you come up on the shore
  where it went in. A stream or ditch lets a car through, slowly and with spray.
  The car you left has a white ring around it.
- **Public transport, from the map.** Trams run on the real tram tracks and buses on the bigger streets, and
  both wait at the real stops. A bus stop is a small shelter with a sign on a post, a tram stop a platform
  beside the track. The sign is the same everywhere for now: a white bus on a blue disc, a white tram on a red one;
  no operator's own symbol is drawn (`src/game/stopShapes.ts`). Trains run on the railway tracks and
  brake for nothing but another train: keep off the track. At the end of a track a train or tram waits a moment and goes back the way it came. A funicular's track (the Peak
  Tram in Hong Kong, Lisbon's lifts, Montmartre's; the tiles' `subclass`) gets one car at a time, as the real ones
  have one car going up and down: two trains met head on half way up the hill (11 December 2026). That car is its own
  (the owner, the same night: "funiculars in general … should get shorter cars maybe you can be inspired by
  Lisboa?"): 9 m long, yellow below a band of cream round its five windows a side, big windows at both ends since it
  never turns, a lamp at each, two axles and a trolley pole trailing from its roof, after the Glória's and the
  Bica's (no company's name or emblem); it runs at about 4 m/s (5 at most), waits 8 s at each end, lies along the
  slope (pitched to the ground under its wheels, at most 30°), goes by with no train's rumble, and slows for cars and
  people on its track as a tram does, waiting rather than turning back, since Lisbon's run up streets with the
  traffic (`FUNICULAR` in `src/game/cars.ts`, `funicular` in `src/game/carBody.ts`). `node tools/funicular-test.mjs` runs Lisbon's three and
  the Peak Tram on real tiles. A stretch of track shorter than 200 m (80 m for trams, 60 m for a funicular, so
  Lisbon's Lavra, 188 m, has its car), such as a bit between two tunnels, is drawn but gets no train (`TRAIN_MIN_M` in `src/game/roads.ts`). Trams and trains run on two bogies: the
  front follows the rails, the back follows where the front has been, and the body lies between them
  (`Game.onRails`). Trains have no stations yet. You can take a bus; trams stay on their rails. A subway
  entrance is a stairwell going down, with a sign on a post beside it (a white letter on a blue disc:
  U in Germany and Austria, M elsewhere; the game's own sign, no operator's symbol): walk in on foot and you come up at the station nearest to where you're headed. **Rides are switched
  off for now** (`SUBWAY_RIDES` in `src/game/world.ts`): on the iPad the ride did not start. The entrances and signs stay.
- **The ground is calmed before the town is built on it** (`src/game/ground.ts`). The height data is measured
  from above, and among tall buildings it measured roofs: the ground then bulged up between them and
  swallowed smaller houses. Around buildings every bump narrower than about 155 m is taken down to the
  ground around it; slopes and wider hills stay. The sea is put at sea level.
- **Stations stand apart:** of several of one kind within 250 m one is kept, and no two symbols lie within 70 m.
- **Windows and doors** on the walls, for everyone (a trial with `?try=windows` until December 2026;
  `?try=nowindows` switches them off in that browser, until `?try=windows`). Drawn as a pattern, not from
  the map. Buildings differ by size and by a number from their place on the earth, with the bays counted
  from the building's own middle, so a building keeps its windows when the next square loads; sights stay
  bare; and the part of the world nudges the odds (glazing bars in Britain, shutters and a rail below the
  window around the Mediterranean, and so on: `src/game/windows.ts`).
- **Rooms behind the windows** ("interior mapping"): the glass is no longer a flat dark pane. Each window
  shows a room behind it (walls, floor, ceiling, some lit, some with curtains, blinds or a sofa) that shifts with
  the camera as a real one would, all worked out in the walls' own shader: no shapes, no pictures. Only where a
  window is big enough on the screen to show it; further off the glass stays flat. `?try=norooms` switches them
  off in that browser, until `?try=rooms` (`ROOMS` in `src/game/windows.ts`).
- **Cars with shapes** (December 2026): every car is drawn from its side outline, pushed out to its width with
  the edges cut off and the ends rounded, with a cab that leans in to the roof, side windows in black frames,
  lamps, a grille, number plates, door lines and round wheels with rims in their arches,
  as one mesh with one shared material (the police lamps stay apart, to blink). The measures did not change, so
  driving and crashes are as before. `?try=boxcars` shows the cars of boxes, as they were, to compare. Traffic
  and parked cars follow the place (`src/game/carRegions.ts`): kei cars and two-tone taxis in Japan, pickups,
  SUVs and yellow cabs in North America, black cabs in London, cream taxis in Germany, more scooters around the
  Mediterranean and in Asia; box vans, ambulances and fire engines among the vans everywhere. No makes or names
  of real cars. Pictures: `docs/cars-*.jpg`, from `tools/car-shots.mjs` and `tools/car-street.mjs`.
- **[3DA Radio](docs/3da-radio.md)** plays original browser-generated music and in-game bulletins.
  Tap FM in a car, then tune between five stations. Local FM follows the map. The tuner is silent
  on a fresh page and remembers track numbers, station, volume and local voice preference on this device.
  Live streams are limited to an opt-in comparison on PR 118. The test listening room at `radio.html` lets you audition
  cities and save a WAV. Run `VITE_PREVIEW=radio npm run build` then `npm run preview` to try it.
- **Hills show and are felt.** The light treats every slope as about three times steeper than it is, so the
  side of a hill away from the sun is clearly darker. Streets that climb more than 1 in 10 carry arrowheads
  pointing uphill. The car you drive is held back uphill and carried downhill (never so much that a hill
  can't be climbed), and stays put when it stands with your foot off. Stairways are striped strips, and a
  street that stops at one has a round end.
- Where the map says so, traffic keeps left (Britain, Japan, Australia, India, parts of Africa: rough boxes).
- **Thin places.** Where OpenStreetMap has few buildings or streets, the start screen says so, links to the
  place on OpenStreetMap and to how to add to it, and lets you play anyway.
- **Driving skill** (since 28 November 2026, the owner: "our next collectible points", which will open up
  vehicles and hidden gems): a near miss (passing moving traffic within about a metre at speed) and a drift
  (sliding about 19° or more off the nose for half a second) each earn points, shown popping up beside the car.
  Moves within 3 seconds build a combo that multiplies (up to ×5), banked when it goes quiet or you get out. A
  crash loses the combo and takes 10 off the total, never below the start of the level reached. Skill is never
  spent; 30 levels are where later unlocks will hang, each taking longer than the one before, "like Diablo"
  (the owner): level n+1 takes 40 × n² more, so level 2 comes after a couple of good moves, 5 in about an
  hour, 10 in an evening or two, 20 in weeks and 30 in months (at a guessed 1,000 to 2,000 points an hour).
  Ranks name them in fives: Rookie, Regular, Skilled, Pro, Ace, Master, and Legend at 30. Driving has its own levels (the owner's choice: "its
  own driving levels", not one player level): the level and a bar to the next sit under the cash, the open
  combo shown paler on the bar, and reaching a level brings a "Level up!" banner with a fanfare. The counts of
  each move are at the top of the Trophies tab. Kept as `3da-skill`, so saving online carries it.
  More since (the owner, 28 November: "We need to get more additional points, successfully escaped the police.
  180? Certain missions with a perfect time… beating the friend's challenge"): a **180** (the handbrake held at
  full lock until the car has turned 140° in one slide (on a touch screen: the brake held at speed with the
  stick pointed back, and the slide holds as the car swings round); the handbrake now swings the car you drive round at up to
  3 rad/s, `HANDBRAKE_YAW` in `cars.ts`, where before a slide stopped at about 110°) is a move worth 40 in the
  combo. Three **bonuses** go straight to the total, outside any combo: shaking off a chase (30 a star, so up to
  120; the police letting the wrong way go pays nothing), a perfect delivery (40% of its clock left, in the car it
  came on board in, no dent: 30, a rush job 45, a mission's package 60) and beating a friend's challenge (150,
  once for each run sent, kept as `3da-beaten`).
  On a touch screen, which has no handbrake, holding the brake in a hard turn at speed slides the car. Every
  number is one line in `src/game/skill.ts`, to tune from play. Also new: tyre marks while sliding, a burst
  and the pay floating up at each delivery, a slow moment after a run's last, and a camera that can turn with
  the car (off by default: `C` or the menu, kept as `3da-turnview`, and on a touch screen apart as `3da-turnview-touch`).
- The map loads one 1.5 km square at a time on a fixed grid, and the next square loads as you near the
  edge, so you can keep driving.

| | Keys | Touch |
| --- | --- | --- |
| Walk, drive | `W` `A` `S` `D` or arrows | drag on the left of the screen, towards where you want to go |
| In and out of cars | `E` | **In / out** |
| Brake, reverse | `S` | **Brake** |
| Handbrake, to drift | `Space` | hold **Brake** in a hard turn at speed |
| Camera turns with the car, or north up | `C`, or the button in the menu | the button in the ☰ menu (chosen apart from keys; the stick, held to one side, then steers that way) |
| Big map of the loaded streets | `M` | tap the little map |
| Menu: pause, real estate, trophies | `P` or `Esc` | **☰** at the top; the house button opens real estate |
| Route line on the road | `G` | the button on the big map |
| Back onto the road when stuck | `R` | |

## Languages

English, German (since 28 November 2026) and Brazilian Portuguese (since December 2026). The game speaks the
language picked under the start screen's English/Deutsch/Português switch (kept as `3da-lang`), else the
browser's (any `pt-…`, Brazil's or Portugal's, gets the Brazilian table), else English. Every text a player
reads lives in `src/lang/en.ts`, with the German of each in `src/lang/de.ts` and the Portuguese in
`src/lang/pt.ts`: tables of the same shape, so a text missing in either fails the type check. A text with
numbers or names in it is a small function, so each language builds its own sentence. The page's own texts
carry `data-t`, `data-th` or `data-ta` in `index.html` (`src/i18n.ts`). **A new text goes into all three
tables.** German needs the case of a home or a car in a sentence, so lines about them take a `Case` and ask
`T.homeRef` or `T.car` for the words; Portuguese ignores the case but needs the gender of a thing (o
apartamento, a casa, a van), which its table knows. The game never knows a person's gender, so the
Portuguese is written not to need it: "Lucas te mandou uma árvore" (no "o"/"a" before a name), "Boas-vindas",
"Valeu". Money is dollars in every language, written "$1,250", "1.250 $" and "US$ 1.250" (`money`, `num`
and `metres` in `src/i18n.ts`). The story's messages are kept as they were said: those received before a
switch stay in that language. Not translated: the link previews in chats (the `og:` tags in `index.html`
are read by crawlers that run no script) and the add-on in 3da-full.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/ (relative paths, host it anywhere)
npm test           # game, storage and engine regression tests
```

For browser checks (real public map tiles, simulated cloud failures):

```bash
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tools/ui-test.mjs # starts its own local Vite server
```

Use `CHROME_CHANNEL=chrome node tools/ui-test.mjs` to use an installed Chrome instead.
The checks workflow runs tests and the production build without deploying. See
[the bugfix verification notes](docs/bugfix-verification.md) for reproduced cases and test limits.

Add a place to the link to start there: `#52.5163,13.3777`, or a name: `#Hamburg`, `#Freiburg_im_Breisgau`.

**The developer console** (`src/devConsole.ts`), for testing and filming, hidden from players: on in every pull request's
preview; elsewhere add `?dev` to the address once (`?dev=off` turns it off, in a preview too) and that browser shows a small 🛠 at the left edge; on a keyboard the key
left of 1 opens it too. It is only downloaded when on. Three tabs:

- *States*: ready-made test scenarios (a new player; Paris at level 6 with 30 homes bought at the new rent, or
  30 from before 1 December, rent due; level 1 and level 10 for job pay; the tenants' dispute waiting, or with
  "insist" chosen; all the cash there is), game states saved by hand and loaded again (and copied to another
  device as text), and **Back to my own game**: the game as it was before the first state was loaded. A state is
  the game's `3da-…` keys and where the player stood; loading one starts the page again in it (`devEarly.ts`
  puts the keys in place before anything reads them). Saving online is left out of every state, so a test
  state never reaches an online save. Homes in a scenario are bought on the buildings for sale nearest the
  start, once the place has loaded.
- *Quick start*: straight into a city, with the tour skipped, keeping the game as it is.
- *Send to Claude*: the game as it is (its keys, where the player stands, the lines on screen, the page's errors
  since the console opened, a note) as a `.json` file and a picture of the map view as a `.jpg`, handed to the
  share sheet (or downloaded). Nothing is sent by itself. A report file opened in *States* becomes a state to load,
  so whoever reads it can play from the same spot.
- *Record*: hide all the buttons, and move the camera smoothly from a start to an end (each with its own
  height, lean and turn), for clips. Keys: 1 start, 2 end, 3 play, H hide the buttons.

**How a device copes.** Add `?fps` before the place (`…/?fps#Hamburg`) for a readout at the top: frames a
second, the slowest frame, the size the picture is drawn at, and how much is drawn. It stays on until
`?fps=off`. When frames drop below 48 a second the game draws a coarser picture, a step at a time, and goes
back to the full one when there is room (`Game.tune`).

**Publishing.** `.github/workflows/pages.yml` ("Deploy the game") builds the game and uploads `dist/` to
https://mindmacher.com/3da/ (Hostinger, by FTP), only when run by hand from the Actions tab, so that nothing
goes live before it has been looked at. It then puts a forwarder at the old address,
https://yourplace3d.github.io/3dcity-games/, that sends visitors on with the place, any challenge and the
browser's progress (`tools/site/forwarder.html`, taken in by `tools/carry-in.js` where the new address
has no game yet, or one with no home, no delivery and no save online). That happens by itself, and nothing on
the start screen asks a player to fetch an earlier game: a line that did ("Bring your game over") was taken
out on the owner's word of 20 December 2026. A player who comes back by a link to the new address never passes
the old one and starts with the game their browser has here (played in `tools/bring-test.mjs`). One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**, and
the repository secrets `FTP_SERVER`, `FTP_USERNAME` and `FTP_PASSWORD` (an FTP account in hPanel limited to
`public_html/3da`).

**Previews.** Each open pull request from a branch of this repository is built (`preview.yml`) and put up
beside the live game at `…/3dcity-games/preview/pr-<n>/` (`publish-preview.yml`), with the link posted on the
pull request; closing it takes the preview down. The GitHub Pages site lives on the `site` branch: the forwarder
at the root (replaced only by `pages.yml`) and the previews in `preview/`. A preview build (`VITE_PREVIEW`)
keeps its own store in the browser, starting from a copy of the live game's progress
(`tools/preview-storage.js`), does not count plays, and never writes to the online save. Previews are not
linked from anywhere, but anyone given the address can open one. Previews appear once `pages.yml` has run
once with this setup.

**The preview check.** Each pull request's build is also played in a browser on GitHub
(`preview-check.yml`, `tools/preview-check.mjs`): the start screen and a city on a tablet and on a phone,
with the pictures and a report kept on the `preview-shots` branch under `pr-<n>/<commit>/`. A pull request
adds pictures of what it changes in one of two ways. Steps in the city the check has just loaded:
`tools/preview-steps.mjs`, one file, which each change replaces with its own. Or a scene with a stored
player of its own, a file in `tools/preview-scenes/`: each file there is played after the common scenes,
takes its pictures into the same folder, and what it returns goes into the report under its name.
`garage.mjs` is one: the garage's panel, a car delivery from the offer to the hand-over, and the
Trophies tab. Neither fails the check. To play it all here: `VITE_PREVIEW=pr-test npm run build`,
then `NODE_PATH=$(npm root -g) node tools/preview-check.mjs dist <folder>`.

**Without outside requests.** `VITE_BAKED_AT="52.5170,13.3889" npx vite build` makes a build that plays in the
nine squares around that point and reads its map from `./map/` beside the page instead of the tile servers:
terrain tiles as `t-{z}-{x}-{y}.png`, vector tiles as base64 text in `v-{z}-{x}-{y}.txt`.

## Code

- `src/game/world.ts`: one square: loads the model, builds the road network, walls and water.
- `src/game/roads.ts`: the road lines as a network that cars and people follow.
- `src/game/solids.ts`: building walls (circles are pushed out of them) and the water raster.
- `src/game/roadMesh.ts`: roads as ribbons on the terrain, sharp from close up.
- `src/game/sharpGround.ts`: parks, gardens, woods, water and paths are painted into one picture over the
  square (0.37 m a pixel on a computer, 0.73 m on a tablet), which the close camera stretched into soft
  edges. A step in the ground's shader cuts each blend between two colours down to about a pixel of the
  screen. `?try=softground` turns it off, to compare.
- `src/game/cars.ts`: the car: how it moves and collides, its measures (`SPECS`, `LOOK_SPECS`) and paint.
  `src/game/carBody.ts`: how it looks: each car a side outline pushed out to its width, with glass, lamps and
  round wheels, one mesh a car. `src/game/carRegions.ts`: which cars drive where (the regional table).
- `src/game/trees.ts` and `src/game/treeImpostor.ts`: trees in woods, parks and gardens from the map, with solid trunks. What was
  measured and the parked plan for trees from satellite data: `docs/trees.md`.
- `src/game/game.ts`: you, traffic, people, police, jobs, camera.
- `src/game/homes.ts`: which buildings are for sale and their prices, what the player owns, and the rent.
  `src/homesUi.ts`: the offer after a run, the panel beside a building, the roof marks and the rent on return.
  `src/homesList.ts`: the list of homes by town, in the menu. `src/game/homePoints.ts`: home points.
  `src/trophies.ts`: the trophies. `src/game/bankMission.ts`: the mission to the bank and its reminder.
  `src/game/party.ts`: a party at a home, its food place and its link; `src/partyUi.ts`: its cards.
- `src/addon.ts`: where an extra feature plugs in. The game loads an add-on only when it is handed its
  address (`loadAddon(address)`); on its own it loads none.
  For such a file the game can stand a car in the world, take one out, lay a ring, put a symbol on a
  roof and on the maps, stand still while a menu is open, and tell which buildings are walls.
- `src/full.ts`: a tester's way to extras that are not public: a private key in the address (`?full=<key>`)
  asks a gate for an add-on. Without a key the game contacts no one. `?full=off` forgets the key.
- `src/challenge.ts`: a run as a link (`?c=…`): the places of its deliveries and the score to beat.
- `src/game/skill.ts`: driving skill (near misses, drifts, 180s, combos, bonuses, levels), fed by `Game.drivingSkill`.
- `src/game/input.ts`, `src/main.ts`: keys and touch, the start screen and the numbers on screen.
- `src/geo/`, `src/scene/`, `src/export/`, `src/data/`: the 3D engine, copied from Walk it 3D / Your Place
  (MIT). Changed here: the tile cache's name, and `geo/tiles.ts` also hands on the colours mappers recorded for buildings and each building's map number. It also marks which footpaths are stairways, and which streets are one-way.
  Bug fixes cover date-line tile requests, cache failure and cancellation handling, nested polygon
  holes, terrain edge patches and clipped road/bridge export heights; see the verification notes above.

Heights of tall buildings are squashed (above 18 m only 30 % counts) so the camera can stay close.
Traffic keeps to one-way streets as the map has them (`oneway` in the map tiles; a car the map leaves at a dead end on one turns off at the
first way out, or goes if you can't see it). You may drive any way you like; only a police car that
sees you going the wrong way follows you, without catching you for it (`wrongWay` and `soft` in `src/game/game.ts`).
The arrow's way keeps to one-way streets too, and on a street the map has as two carriageways takes the one that goes its way: it leads
against a one-way street only where the map has no other way (`wrongWay` in `src/game/roads.ts`). So a place just behind you on a one-way
street is shown round the block, and a job's distance and clock are those of that way. A way says when it does run against one (`against`
of `RoadNet.route`): a player's very first delivery is not laid out to such a place (live since 13 December 2026).
The arrow's way keeps out from under buildings as well, where it can (the owner, 19 December 2026: "Fix the
arrow leading through covered lanes"). Seen from above, a lane under a building cannot be seen at all, and a car
in it is only an outline drawn over the roof; so on a lane (the map's `service`: a way through a block, a
hotel's drive under its tower, a yard's entry) every metre under a roof counts as twenty, and the way goes round
the block by the streets one can see. On a side street only what a roofed stretch is longer than 15 m counts so:
an archway or a town gate is driven through as before. Bigger streets are left alone: their underpasses show,
and traffic drives them. A place that lies behind such a roof is still led to under it, there being no other
way; and a job's distance, pay and clock are those of the way shown, the real metres, so a longer way round has
its time (`cover`, `ROOF_COUNTS` and `ROOF_FREE_STREET_M` in `src/game/roads.ts`, told of the roofs in
`World.load`). Live since 19 December 2026.
There are no traffic lights or level-crossing barriers, and bus and tram lines are not the real routes: vehicles follow
the streets and tracks and mostly carry straight on. On double track a tram keeps to the track of its side of the road (the right-hand
one, the left-hand one where traffic keeps left): the map says of neither track which way it is run, so that is told from the other track
beside it (`railSides` in `src/game/roads.ts`); on single track trams run both ways. Where a street or
path runs through a building (gateways, archways, passages into courtyards, gates in a town wall), a corridor is
cut through it at ground level: walls either side, the floors above as a roof you pass under, and you are drawn
over that roof while beneath it (`src/game/passages.ts`). No ring is laid under such a roof, where it would be
hidden, nor a car to be found: a step along the street into the open, else somewhere else (`openSpot` in
`src/game/services.ts`). A street bridge high over what the map has under it (North
Bridge over Waverley station in Edinburgh) cuts that away along its deck, open to the sky, and trains under a road
bridge pass the cars on it.

`game.auto = true` in the browser console makes the game drive the jobs itself: for tests and for filming.

## Tools

- `tools/story-test.mjs`: the story played through in a browser on real map tiles: a first visit to the first flat,
  a chapter on each following day with the people's messages, a player who is further on, the story away from the
  home town, and a phone. `SHOTS=<folder>` keeps a screenshot of each step.
- `tools/firsthome-time.mjs`: a new player's first visit timed on real map tiles, from getting into a car to the
  first flat repaired: for each step (each package of the run of three, the card "Private mission: your first
  home", the drive to the marked flats, buying one, a station's package and the drive back) the game seconds, the
  metres driven and the way by road. The game drives itself and is stepped by hand with the picture off, so the
  slow test browser does not matter; where the car makes no headway it is put on along its way, and that is
  counted. `PLACES="Cologne;Dresden=51.0504,13.7373"`, `SHOTS=<folder>`, `OUT=<file.json>`.
- `tools/trophies-test.mjs`: the trophies in a browser on real map tiles: a player who is further on earns what
  fits at once, in one line; the tab lists all 32, and says how far along a counting one is; the ones earned
  in play, Christmas's too. `SHOTS=<folder>` keeps screenshots.
- `tools/christmas-pay.mjs`: what a Christmas run pays against a plain run of three, on real map tiles, none of it
  driven: from the same spots a plain run, a Christmas run with the tree on the car and one with the tree fetched are
  laid out, and each leg's way by road and its pay before the time left are worked out by the game's own rule.
  Measured 9 December 2026 over 24 spots each: Nuremberg $895, $890 and $896 a run, Berlin $885, $885 and $873.
  `PLACES="Paris=48.8566,2.3522"`, `SPOTS=40`, `OUT=<file.json>`.
- `tools/christmas-review-test.mjs`: what the review of Christmas and snow found (8 December 2026), in a browser on
  real map tiles, each as it should be: the firs' own snow, a wish's link whose run cannot begin and its greeting,
  the parks white after Where am I?, Rio in the snow as everywhere (`anywhere`), a wish counted without an address,
  the trees at homes as the next square comes in. On the code before the review each check fails.
- `tools/pump-test.mjs`: the repair at a pump (a trial behind `?try=pump`, [notes](docs/pump-repair.md)) in a
  browser on the stand-in map: the card and its price, the condition bar and the cash before and after, "Not
  now" until the pump is left, too little cash, a job on board with and without `pumpjob`, and nothing at all
  without the switch. `PHONE_SHOT=<file.png>` keeps a picture of the card on a phone.
- `tools/garage-test.mjs`: the garage in a browser on real map tiles (Nuremberg, then Munich): its symbol on
  the maps, a car parked and kept, three spots, a kept car taken out, left somewhere and taken out again, one
  sold, the page loaded again, and another city with spots of its own. `SHOTS=<folder>` keeps screenshots.
- `tools/care-test.mjs`: the garage's own job in a browser on real map tiles: taken, lost to a dent, taken
  again and handed over, paid, "Not a dent" earned, a level up, the car for sale, bought, kept and taken out.
  `SHOTS=<folder>` keeps screenshots.
- `tools/preview-steps.mjs`: steps the preview check (`tools/preview-check.mjs`) runs once the city is up, to
  play the change being looked at and take its own pictures; each change replaces them (now: the pay over the
  rings, a package for a shop on board, and the first flat's clock).
- `tools/takeaways-test.mjs`: the same three on the stand-in map (`node tools/takeaways-test.mjs`; `PHONE=1`,
  `LANG2=de`, `SHOTS=<folder>`): a row of bakeries put in by hand, the clock shown and kept, the pay over a
  ring in the picture, and the job paying what its ring said.
- `tools/stand-in-map.mjs`: a stand-in map (flat ground, a grid of streets and blocks) answered to a
  Playwright page in place of the map servers, for trying the game where those can't be reached (the cloud
  sessions). `tools/skill-test.mjs` uses it to play a drift and a near miss and check what is kept; it runs
  straight from the dev server (`node tools/skill-test.mjs`).
- `tools/pay-test.mjs`: what a job pays, in a browser on real map tiles: after 500 deliveries an open job of
  each kind pays $300 and no more, and a run of three counts what a delivery is worth while its cash stops
  at $300.
- `tools/opening-test.mjs`: the haulage opening from a fresh browser to its end and the loop after it, on the
  stand-in map (`NO_WORD=1` for no word in the address, as the live game is opened). `tools/returning-test.mjs`:
  the cards for players from before (`TRIAL=1`, and `WORD=` for no word). Every other check here plays the game
  as it was before that opening, with `classic` in its address.
- `tools/first-minute-test.mjs`: a first visit in a fresh browser on real map tiles, from "Play in Berlin" to
  the first delivery: phones upright and on their side by touch, a desktop with keys, English and German. The
  tour's card only after landing and over no button, the Get in button and the ring round the car, what
  is counted, and that the first ring and its drop-off are a short way on. Those eight are a plain run whatever
  the day; a ninth is a Christmas run (the tree on the car, its clock waiting, its way a short one). Then the
  tour skipped (two taps, and the steps after still counted) and left, and a browser that has done the tour.
- `tools/first-delivery.mjs`: how far a player's very first delivery is, on real map tiles: from street corners
  in a town (`PLACES`, `SPOTS`), a plain run and a Christmas run laid out as the game lays them, for a player
  who has never delivered and for one who has; the way to the ring, its drop-off's way, the tree's way, what
  each pays, at how many corners the way sets off the way the car faces and the drop-off lies on from the ring,
  at how many it runs against a one-way street or leaves the middle of the part of town loaded (so that the
  next one is loaded on the way), and how long the laying out took.
- `tools/tram-test.mjs`: trams on double track, in a browser on real map tiles (Augsburg, Dresden, and Melbourne
  where traffic keeps left): trams put on the tracks and run for two game-minutes, none on the wrong track.
- `tools/route-test.mjs`: the route and one-way streets, in a browser on real map tiles (Dresden: Wilsdruffer
  Straße and the Hauptbahnhof): routes between a few hundred pairs of places, none against a one-way street
  where the map has a way that isn't, and each carriageway of a street mapped as two used the way it goes.
- `tools/selfdrive-test.mjs`: the game drives itself for eight game-minutes per place and reports deliveries
  and mishaps. A quick check after changes to roads, traffic or collisions.
- `tools/film.mjs`: films a scene frame by frame at 1080p for trailers.
- `tools/intro.mjs`, `tools/intro-still.mjs`, `tools/intro-cut.mjs`: the "guess the city" intro. The first films the tutorial steps in one place and the rise over the city, the second takes the square picture of the city from above, the third cuts both in the trailer's look (neon opener, pixel titles, the city as a tilted slab). The pixel font (Press Start 2P, OFL) is passed in as a file. `tools/intro-sound.py` writes its sound: a synthwave bed with hits on the cuts.

Both need Playwright (`npm i -D playwright && npx playwright install chromium`) and a preview server
(`npm run build && npx vite preview --port 4173`). `HANDOFF.md` has the project's state and history.

## Brand

`brand/` holds the wordmark, the app icons and the social card as SVG, with the PNGs made from them. The A is a
road running to the horizon. Colours: asphalt `#1c1f24` and `#565b63`, road yellow `#ffd400`, paper `#f4f1ea`,
kerb `#bdb7a8`; in the game, blue `#2bd4e0` is a package and red `#ff5a4d` is the police.

## Credits

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL), vector tiles by
[OpenFreeMap](https://openfreemap.org). Terrain: Mapzen Terrain Tiles on AWS Open Data. Place search:
[Photon](https://photon.komoot.io) by komoot, with [Nominatim](https://nominatim.openstreetmap.org) as a fallback;
sixty big cities are built in and need no search at all. Built on the Your Place 3D engine (MIT, see LICENSE).
