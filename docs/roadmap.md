# Roadmap: from a good first drive to a company of your own

Written 19 December 2026 from Codex's "Gameplay and Management Simulation Roadmap" of the same day, reviewed with
the owner and revised. The dated update below takes precedence over the original plan.

## Company gameplay · 20 December 2026

The owner lifted the December wait. The first-flat offer opens on tap. In open play, a local
passenger can call between station jobs. A car or van can take a fare. Retrying an interrupted
fare keeps the passenger and the destination.

- **First hire.** Drive a taxi route yourself, then hire a tenant with a spare car or van in your
  home town in chapter 11. The driver takes 40% of the base fare. Earnings accrue during active play.
  Working cars are exempt from the $100 daily garage fee. Recall the driver to use the vehicle.
- **Work together.** Call a nearby taxi driver for a free lift on foot. Only trips expected to beat
  walking appear. In a car or van, take a $120 passenger relay or a $180 wedding convoy. The limit
  is six minutes. Any police light ends the job. Completed team jobs count separately from the
  three paid taxi trips that qualify a driver to propose managing the fleet.
- **Company.** A home can house a tenant and serve as the depot. A van can work proven lines.
  Depot upgrades take storage from 4 to 8 to 12 units and the daily staff limit from $600 to $900
  to $1,200. Property services become available at 5, 8 and 12 homes. A second branch uses city
  travel and a final delivery by the player. These are the initial settings from the trial.
- **Progress.** Players keep their own game. The sample shift, test balance and external radio are
  confined to [the separate #122 preview](https://github.com/yourplace3d/3dcity-games/pull/122).
  The public game uses 3DA Radio. See the [devlog](../DEVLOG.md) for deployment status.

## Trial status · 19 December

The owner asked for the whole roadmap on a test branch. `codex/roadmap-trial` combines the #118 opening
with the first-hire decision in #121 and selected systems from #76. The #118 opening and covered-lane
routing have since reached main. [Test the company in #122](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio#Nuremberg).
**Trial only.** Use the
[playtest guide](company-trial.md) to start with a clean opening or skip straight to chapter 11.

| Area | Playable in the trial | Check before a release |
| --- | --- | --- |
| First drive | Lighter one-star pursuit, quieter invite, payment cue, next fare, low-speed recovery and brake delay | Play on iPad, measure actual frames, check Lisbon and the first flat |
| Taxi | Cars and vans, timed drop-off, retry the same passenger, regional names, daily target and city records | River recovery, traffic, distance and bonuses |
| First employee | Tenant, car, proven fare, costs, shift, earnings, recall, chapter 11 | A second player job during the first shift, reload and return |
| Transport | Proven parcels, depot orders, storage, two stock legs, upgrades, vans and a two-crate truck | Short-session fleet income, depot changes and scarce businesses |
| Property | Three paid service levels after 5, 8 and 12 homes | Compare net rent before and after each hire |
| Further travel | One second branch, regional cargo and a playable last leg via city travel | Continuous long-distance travel remains a performance question |
| Presentation | Company menu, map destinations and order overlay, optional local solar light, existing collectible cars | Physical phones and iPads, especially night contrast and crowded intersections |

The trial records milestones locally. Production counts and online saves stay separate.
The owner decisions below remain open for release. The trial changes how players open the first-flat invitation.
It keeps the existing qualification, prices and chapter order.

### What gets the screen and directions

1. **Recovery and police** take priority. Resume the current task when safe, or give the player the retry decision.
2. **An interrupted fare** reserves its passenger and both stops. Retry returns to pickup, with a new clock only
   after boarding. Dismiss gives five seconds of play before unsolicited offers resume. Neither pays or unlocks a route.
3. **An active job** owns navigation from acceptance through drop-off. During a run the next package stays in charge.
   Drivers can earn in the background without redirecting the player.
4. **Optional work** waits. First home and the station guide open on tap. Nearby flats show a price at the edge
   after a brief stop. Getting into a vehicle, walking away or changing buildings closes the details.
5. **Discovery in open play** on #122. After a paid station job, offer one local passenger while driving.
   The next station job or a completed fare gives the first-flat contact a turn when eligible. Keep the
   station loop available. A suggestion takes over directions only on acceptance. [Try the sequence](company-trial.md#find-the-next-job-without-the-menu).

## 1. The idea in one paragraph

3DA is a driving game on real streets that grows, slowly, into running a business. The player starts with
nothing, earns by driving, buys a first flat, keeps cars, hires people and in the end runs a small transport and
property company. The real world is the board. The rule that holds it together is the owner's: **"Drive it first
yourself one time."** A taxi fare is the first job we plan to automate. Drive a passenger yourself and, later,
your first employee can take the next passenger on the same route.

What stays true throughout: play anywhere, run anywhere (phones, older iPads, desktop browsers, no install);
driving is fun without any progress attached; short sessions work; free driving is always there; content is made
in the browser; management gives reasons to drive, it never replaces driving.

## 2. Starting point before the combined trial (19 December)

- **Live:** the short first delivery, regional names and the new opening of chapters 1 to 3 (#117's deploys),
  3DA Radio, adaptive city graphics and monuments (#119), the wider play counts.
- **#118, the first five minutes (Codex), live since 19 December, 15:37 UTC** (deploy run 145, with the arrow
  out of covered lanes). The owner played its preview: "Is good but the cops are too aggressive and the discord
  hint is too prominent and maybe too early". Both were changed before it went live (`ef5cb8a7`): one star is now
  a light follow and the old chase starts at two; the Discord hint is one quiet line after the first flat.
  **Waiting for the owner's word on how they feel live.**
- **The opening's numbers** (17 and 18 December, event counts, not players followed one by one): 29 newcomer
  journeys started, 9 first deliveries, 2 second deliveries. Too few to prove much, but they say where players are
  lost: before the first delivery, and between the first and the second.
- The owner lifted the hold on 20 December. When comparing 16–22 with 8–14 December, account for
  the Christmas run and both releases. A green station ring and rent before repairs are separate ideas.
- **#76, staff and depot (3 to 6 December), open, not merged, two weeks behind `main`** (35 files, +3,447 lines).
  Working drivers, a depot with orders, the big map's tappable places. See section 6.

## 3. Original order of work

The management game only matters to players who get far: hiring needs a home, a tenant, a garage and ten
chapters. Today almost nobody gets there (2 second deliveries in two days). So the order is: **the opening first,
then something every player meets early, then management.** Each step is a trial on its own branch, can be
tested on its own and can be taken back.

### Now: the first five minutes (#118)

1. The owner's word on the gentler police and the quieter Discord line, live since 19 December (#118 is merged).
2. Frame rates on real devices. Measured on 19 December on an iPad Pro 11″ M5 (#120's four reports, Berlin and
   Tokyo): 60 FPS while driving with the renderer before #119 and with #119's, which is the test's ceiling and
   shows no headroom. Not measured: an older iPad, a modest phone, and #120's Compact and Detail trials.
3. 23 December: read the counts, then decide the first home's next step (the green ring at the nearest station,
   rent before repair, or neither: `HANDOFF.md`).
4. Still open in the opening, after the hold: panels that overlap (a home's offer, a mission, the tour), missed
   turns, being stuck against buildings, lanes too narrow to drive (Lisbon's Travessa do Arco da Graça).

### Next: earning feels good, and taxis

5. **A delivery that feels like a win** (the drop from 9 first deliveries to 2 second ones): a short payment moment
   with sound, the way to the next job straight away, a result screen that invites another. Built as a trial during
   the hold, shown after it. Check first whether many jobs really hit the $300 cap (`JOB_MAX`): Codex thought so,
   it was not found in the counts.
6. **Drive a taxi fare yourself.** Offer an optional job early, before the player owns a home or garage. Stop
   beside someone hailing a ride, read their request, take them to a nearby place and earn the fare at
   drop-off. Give passengers local names and use real places, with #98's fallback where landmarks are scarce.
   Make it all in the browser. Keep the pickup and destination of a completed ride for later, even if the player
   has yet to choose a home town. A cancelled ride unlocks nothing.
7. Driving feel, by measurement first: low-speed steering, touch steering on the iPad, braking and reversing.
   No change to the car's physics until it is measured.

### Then: a taxi driver as the first hire

Only once the opening holds players better (the counts after 23 December say so). Before any code:

8. Sort #76 into what carries over and what does not (section 6).
9. A small economy model: what an hour of the player's own driving earns at each stage, against rent and drivers
   (section 5). It sets `WAGE`, `DAY_MAX` and the garage fee with numbers, not guesses.
10. A drawing of the Company panel for a phone held upright and the narrow iPad window (613 × 551).
11. The owner answers the questions in section 7.

**Chapter 11, "Your first hire".** Start mission automation with one taxi driver. The player already knows
both stops and can recognise their own car taking someone there. A home, a tenant, a garage and one suitable
car or van are enough. Depots and stock come later.

**Trial #122, 19 December.** [Meet the first driver](company-trial.md#meet-the-first-driver) through
a tenant's request for a lift. A completed local fare lets the player consider a specific shift.
The driver's first paid trip introduces the depot, then a business offers an actual order. A proven
delivery line can introduce another employee. These contacts share one street slot. The player
confirms each decision. Keep the garage and Company screens for choosing alternatives and recall.

**Trial #122, 20 December.** [From passenger to taxi fleet manager](company-trial.md#from-passenger-to-taxi-fleet-manager).
Remember the first destination, paid work, earnings and returning customers across visits. A tenant
such as Anna can propose managing taxis after three paid fares. She keeps driving and suggests a
free tenant and vehicle for a route the player proved. The player approves each assignment. Try
the pacing on iPad before deciding the threshold, responsibilities or pay for release.

**Trial #122, 20 December.** [Call Anna and drive together](company-trial.md#call-anna-and-drive-together).
Recognise a colleague on the street by the same portrait, name and car number as in Fleet.
Call your taxi driver for a lift, take over a passenger or share a wedding booking. Remember trips
together separately from solo earnings. Check whether meeting and waiting for the driver feels
worthwhile before adding more joint jobs.

1. **Choose a route you have driven.** Offer a completed ride inside the home town, for example the station to
   the market. If none qualifies, offer a short local fare to drive now. Free driving stays available.
2. **Hire a tenant as a taxi driver.** At the garage, choose the tenant, car and route. Show the driver's
   share and what the player would keep before they agree. The car is out of the garage until recalled.
3. **See the first shift.** While the player takes another job, the employee picks up a new passenger
   at the station and drops them at the market. Only that direction is proven. The empty return earns nothing.
4. **Check the fare and call the car back.** In the Company menu, show the fare, wage and net income. Players can
   recall the driver and use the car again. Keep the player's own job and directions on screen throughout.

**Trial check.** Complete one fare yourself, then let the driver complete one while you do another job. Confirm
one payment per completed fare, no pay for an interrupted ride, no duplicate on reload and a usable car on
recall. Try it in a village and in the narrow iPad window. Test this before automating parcel and depot jobs.

### Later systems (now prototyped in the trial)

- Reuse the same hiring and recall steps for proven parcel routes, then van orders from a home depot.
- Depot levels and bigger vehicles than vans (the owner: "start with vans maybe building up bigger slowly").
- Stock: one kind of goods, supplier → depot → customer, a small store. #76 already records each order's `flow`
  (in or out), so it can be switched on without changing saves (the owner: "keep in mind that it could get the
  stock added later").
- Property staff: caretakers, then letting agents and managers; the old plan's five homes managed yourself before
  the first caretaker.
- A second business town, regional goods, intercity runs when the frame rates allow it.
- Daily local challenges, records by city, collectible cars that handle differently, night with each city's own
  local time (after real-device frame rates).
- Not planned: live multiplayer, a map editor, ray tracing or heavy lighting, required cloud AI, a second currency
  (on the wishlist since 23 November), big story additions before the opening works.

## 4. The screen: driving first

- **The driving screen is for driving:** money, the job in hand, the way, the car's condition, the police when
  they matter. No company counters, staff lists or accounts on it.
- **One "Company" entry in the menu,** shown only once there is something in it: overview, homes, cars, people,
  orders, money. Locked parts don't show to a new player.
- **One thing at a time,** in this order: driving and safety; the police and getting back on the road after being
  caught; the job in hand; the story; homes and company; invitations (Discord). Staff earnings come as one summary,
  not a line per trip. No purchase or company panel opens by itself during a chase, the tour or a manoeuvre.
- **The big map** can later show homes, garages, the depot, drivers and open orders, with filters. The little map
  stays readable while driving.
- Every new mechanic answers: what is happening, what do I do, where do I go, what did I get, what comes next.
- Test on a phone upright and on its side, the iPad full screen and in the narrow window (613 × 551), and
  desktop keys.

## 5. Money: what the model has to answer

- **Personal driving stays the best way to earn and to progress.** Drivers add income; they earn no driving skill,
  no story progress, no leaderboard score and no new routes. Time bonuses and skill bonuses stay the player's.
- **Taxi trial.** Compare the player's earnings with a hired driver's on the same route. Include time spent
  returning empty. Model the wage as a share of the base fare and test short and long rides before setting it.
- **#76's numbers:** a driver keeps 40 % of a route's pay (`WAGE` 0.4); all drivers together bring at most $600 a
  day (`DAY_MAX`); the last 10 home-town deliveries are the routes (`ROUTES_MAX`). A trip pays up to $300
  (`JOB_MAX`) less the wage, so up to **$180**. Three such trips earn $540, leaving $60 for a fourth.
  A van or bus counts two trips on a return day. A second van may earn nothing if the first reaches the cap.
  Step 9 measures a day of the player's own jobs before setting the cap, which could rise with depot levels.
- **The garage fee:** `main` charges $100 a day for each car kept (`FEE`). The owner took it out on #76 ("100$ per
  car take it out for now", 3 December) and asked whether payroll makes it obsolete; that was never answered, and
  production still charges it. A car out with a driver pays no fee (the owner: "guess so"). The fee changes for
  everyone only on the owner's word for production.
- **Rent and business at once:** whether one home can give rent, a driver, storage and a depot all together, or
  whether the player chooses. A real choice is better than every home doing everything (estimate; for the model).
- **Property staff** are paid a wage of their own, not a share of the rent (the old plan). Driver shares are a
  different thing.

## 6. #76: what to bring over

Do not merge #76 as it is. Bring over parts, on a fresh branch from `main`:

- **Carry over well:** `src/game/staff.ts` and `src/game/depot.ts` hold the rules alone, with no screen, and have
  their tests (`tests/staff.test.ts`, `tests/depot.test.ts`): routes from deliveries, hiring a tenant with a car,
  trips, the day's pay, the depot's 4 orders a day between businesses 0.3 to 1.2 km apart, each order's `flow`.
- **Adapt for taxis first.** #76 remembers deliveries. Save passenger routes separately so ten later parcel
  jobs cannot erase the player's first fare. Match both stops in order and check the car can carry passengers.
  Use the regional taxi looks in `src/game/carRegions.ts` where available. An ordinary passenger car should
  work even in a town where no marked cab appears. Leave depot orders for the next trial.
- **Rewrite against today's screens:** the garage's hiring buttons, `depotUi.ts`, `crewUi.ts` (drivers seen in the
  street), the big map's tappable places, chapter 11's lines.
- **Leave behind unless the owner wants them back:** chapter 1 as a fuel tutorial ("Running on empty", the owner's
  request of 6 December), because #118's opening has replaced chapter 1 since; the garage fee at $0 (section 5).
- **Saves:** `3da-staff` and `3da-depot` are new keys; old saves without them must load as before, saving online
  carries them along. Test a missing, old and half-written save.

## 7. Questions for the owner

**Decided on 19 December.** Taxi jobs lead into automation. The first employee can be a taxi driver.
Section 3 proposes one route for the trial. The remaining questions are below.

1. **Do drivers pay while the game is closed?** You answered twice: "both" for drivers on 3 December (trips pay
   while you play, and a day's trips come with the rent on a day you return; #76 is built that way), then "no money
   while the game is closed" in the depot plan on 6 December. Which stands? If it is "no", a day's pay on return
   comes out of #76's `payDay`.
2. **The garage fee:** keep $100, drop it, or keep it with working cars free?
3. **One home, many uses:** can a home be rented out and be the depot at once?
4. **The daily cap:** decide after the model (step 9).
5. **When ownership changes:** selling a home whose tenant drives for you; moving or selling the depot; calling
   a driver back mid-trip; selling or losing a car that is out; calling off an order with goods on board; hitting
   the cash limit; leaving the home town; reloading during a trip. These want rules before the management trial
   grows past the first loop.

## 8. Anywhere on Earth

- Berlin, Tokyo, a village and a place with thin map data must all work. Where OpenStreetMap has no businesses,
  usable buildings or connected roads, there is a fallback (as #98's errands do).
- The old plan's 25 km home-town business area is a candidate for where the company works; it never limits where
  the player can drive.
- Drivers are drawn when near, counted on paper when far; a limit on company cars drawn at once. They must not
  block the player's way, set off the police or cost frame rates.
- No steady server calls or database writes. 3DA Radio keeps working; outside radio stays a trial-only switch.

## 9. What to count

- **Now:** the opening, as it is counted today (journey, tour, chapters, first home, result).
- **Taxi jobs:** first passenger picked up and first fare completed by the player.
- **When management is built:** first home bought, repaired, first rent, first garage, first taxi driver hired,
  first fare completed by that driver, first recall, first van, first depot, second home bought. Check whether
  players who hire still drive and come back. Keep employee fares out of the player's delivery counts.
- For the model: a player with no home, one home, one driver, three drivers, five homes, a depot, and one back
  after some days away. Compare own earnings, staff earnings, costs and total money over time.
- Previews never count into the live numbers.

## 10. Rules for the work

- Everything on a trial branch. No deploy, no database change and no change that harms saves without the owner's
  word.
- `DEVLOG.md` gets an entry for each decision, trial or release. This file is the one roadmap: change it when the
  owner decides, and mark what is built.
- English, German and Brazilian Portuguese for every new text.

## Sources

Codex's paper of 19 December (pasted in the chat, not in the repository) and its earlier handoff of the same day;
#76's notes (`HANDOFF.md` on branch `claude/project-thread-to4gis`, the sections of 3 and 6 December) and its
`src/game/staff.ts`, `src/game/depot.ts`; `src/game/garage.ts` and `src/game/services.ts` on `main`; the play
counts in `HANDOFF.md`; the review in the session of 19 December.
