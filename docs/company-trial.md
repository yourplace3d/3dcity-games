# Playtest the company

[Company and original radio](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio#Nuremberg) · [First drive](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=nochristmas#Nuremberg) · [Persistent trial](https://yourplace3d.github.io/3dcity-games/preview/pr-122/)

The pink PR badge identifies the test build.
Everything runs in the browser. The preview excludes live counts and online save uploads.

## Call Anna and drive together

[Open Nuremberg with Anna on shift and original FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=team,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449).
Look for the pink **PR #122** badge. This link uses a separate chapter 11 save. Return in the same
browser to see your shared history. Only the team trial enables the chip, tags, lifts and joint jobs.

1. Anna waits up to 30 seconds if you start nearby on foot. Tap **Call Anna** under your cash.
   Try **Shop** or **Hairdresser**. **Choose on map** checks a street without moving your guide.
   The pin and **Arrow destination** get first consideration. The list fills as routes are checked.
   Compare the road distance, total time including pickup and walking time to the same curb.
   A lift has to beat walking, including when you tap it. If Anna has moved on, call again.
2. Tap **Pick me up**, stand by the green ring and tap **Get in with Anna** when she stops.
   Tap **FM** in her cab for the original internet stations. She lets you out beside the car.
3. Drive a car or van. Tap **Team up → Passenger relay** and stop at the ring. Anna heads back
   to work as soon as she hands over the passenger. Finish the last leg yourself to get paid.
4. For **Wedding convoy**, pick up your group. Anna picks hers up near the venue by road.
   Check her arrival estimate on the chip. Stop at the venue to let your guests out. You can
   pull clear while she finishes. Both groups must arrive.
5. Check **Company → Fleet** for shared history or to locate someone. Turn off **Name tags** to
   show only a selected or active driver. The 16 AI-generated [portraits](../src/crew.webp) ship
   with the game. Several names can share a face.

Trial terms remain a free lift, $120 for the relay, $180 for the wedding and six minutes of play.
No regular route earnings during a diversion or the drive back. Joint jobs do not count towards
promotion. **Any police light** ends the trip without pay, even before a chase starts. So do ×,
changing or losing your car, recalling the driver, leaving the loaded area and running out of time.
Reloading keeps only completed work.

**Lift trial, 20 December 2026.** At the Nuremberg start the list grew from the hairdresser alone
to Shop, Hairdresser, Café and Restaurant. In touch Chromium at 613 × 551 on real tiles, we pinned
the shop curb. The 450 m straight line suggests a 73 s walk. A walking replay around the blocks
took 81.4 s over 505 m. Anna took 2.5 s to arrive and 71.5 s to drive 675 m, about 74 s in all.
The list estimated 79 s walking. The starting arrow still needs a long road detour and stays off
the list. These are game seconds, excluding the time spent reading or deciding to get in.

The [walk estimate](../src/game/liftWalk.ts) checks open space, buildings, water and bridges on
the loaded map, using a 4 m grid. It allows for diagonal shortcuts and falls back to the straight
distance if the search runs out of steps. A narrow alley can change the result. We check a mix of
nearby and farther stops, then simulate the driver's route, including turns and one-way streets.
Compare the time and the feel of the call button on an iPad. No pay or deadline changes in this trial.
The [relay recall fix](https://github.com/yourplace3d/3dcity-games/pull/128) is separate.

**Earlier check at `27c5d67`.** At the start we saw the hairdresser. The original arrow
destination would be slower than walking, so it was absent. We tapped the map near the hairdresser
and got a 150 m road trip. Pickup 2.5 s plus ride 18.4 s, about
20.9 s total against 22.9 s walking. Relay wait 1.7 s. Wedding wait 0.05 s (one game tick).
In touch Chromium on real tiles, Anna drove in game time. We replayed a clear walking path with the
game’s walking controls. For joint jobs we moved the player to each stop after road distance divided
by 9 m/s, as in [Claude’s review](https://github.com/yourplace3d/3dcity-games/blob/main/docs/review-122.md#at-23b2d79-the-crew-calling-anna-and-the-joint-jobs-20-december-2026).
The player’s road distances were 32 m to the handoff and 524 m for the last leg. For the wedding
it was 32 m to pickup and 883 m to the venue. These waits depend on where Anna is and how you drive.
Physical iPad play and final terms are still open.

## From passenger to taxi fleet manager

[Continue your crew in Nuremberg with FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?try=crew,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449). Use the same browser each time.
This link starts in chapter 11 with the five homes and three vehicles described below. It seeds once.
It keeps its own local save, separate from the usual preview and the temporary `first5` links.
Clearing site data loses this crew. The trial does not upload it.

1. Get in, tap the tenant’s name and complete their fare. Let the same person take the keys.
   In Nuremberg look for Anna. Names come from local tenants and can vary by location.
2. Keep playing in town. Tap the first receipt and choose **Later** to try taxis before the depot.
   Reopen this link after two paid trips. Look under **Company → Fleet** for the first destination,
   the driver’s lifetime contribution and the two trips. Only completed work carries over.
3. After the same driver earns a share on three taxi trips, let things go quiet. Tap their name.
   **Promote to manager** keeps the driver on shift at the same wage. **Later** leaves the choice
   in **Fleet**. The three-trip threshold is a trial. Offline time and trips paying zero at the daily
   cap do not advance it.
4. Keep a passenger car or van parked and another tenant free. The manager looks for a taxi route
   you drove that nobody covers. If you have only one taxi and need a route, get into a car or van
   and take the manager’s suggested fare. Finish it. Check the recruit, vehicle and pay before you
   hand over any keys. The manager cannot hire anyone without you.
5. Recall the manager in **Fleet**. Suggestions stop. Rehire the same tenant on a taxi to resume
   unless you promoted someone else. A replacement tenant starts fresh. For business contacts, make
   a depot, deliver an order and look in **Depot → Customers**. Returning shops recognise past orders.

`node tools/fleet-test.mjs` uses touch controls, moves vehicles to stops and reopens the link twice.
Set `REAL_MAP=1` for Nuremberg tiles. The regular preview also remembers people from your own game.

## Meet the first driver

[Start chapter 11 on Karlstraße in Nuremberg](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449).
This temporary sample gives you five homes, a garage, a car and two vans. It starts with no proven route.
Reloading starts over. Try the whole sequence without opening the menu.

1. Get in. Tap the tenant's name at lower left, read the destination and accept the ride.
   Stop at the pickup and destination. The person is drawn from your actual tenants in this town.
2. After five quiet seconds, look for the same name with a key. Check the car, base, wage and your
   share. Try **Later**, stop and tap the name again. **Hand over keys** starts the shift.
3. Keep playing in town. The worker has to finish a real trip before you get a receipt. It waits during
   your jobs, police trouble and retries. The amount is what reached your wallet, including any cap.
4. Read the driver's message. **Make this your depot** uses the named home if you have no depot.
   A local business can then offer one of today's open orders. Read the goods, route and price.
   Further orders that day stay small until you tap the customer’s name at a stop.
5. Drive that order yourself. A different free tenant can ask to use a parked van on that line.
   You can still pick another driver or vehicle, or recall a driver, under **Company → Fleet**.

The small **×** and the 14-second timeout leave the contact available at a stop while it still applies.
Earlier in the regular story a tenant can ask for a lift after repairs. Hiring waits for chapter 11.
If you already proved a fare in town, you can get the keys offer directly. A busy home, an unavailable
vehicle or a competing task can delay an introduction. No shop order means no offer.

Run `node tools/contacts-test.mjs` to exercise the contacts on the stand-in map. The script moves
vehicles between stops and finishes the first employee fare while the player has another route.

## Find the next job without the menu

[Start in the van trial](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449).
Leave **First flat** alone for now. Get in and finish one ordinary police, fire or fuel job.
Keep driving. Look at the lower left for a yellow checker, a passenger, a destination and base pay.

- Tap the request to take that fare. Stop in the pickup ring, then stop at the destination.
  After five quiet seconds the local agent can offer **First flat**. Tap the portrait to read the offer.
- Or tap **×** and keep doing station jobs. After the second, look for the agent if eligible.
  After the third, look for another passenger. Leaving a request alone for 14 seconds also works.
  Closing the small invitation leaves the story decision open. **Later** inside the message postpones it.
- If you miss a passenger, stop in an ordinary car or van and tap **Taxi** to get a new fare.
  A bike cannot take a passenger. No request should start a job or move the arrow on its own.

The agent needs open play, two completed deliveries, $200 and no first home. A taxi ride counts as a
delivery. Opening the menu and accepting a fare grant no housing progress. The two practice starts
have different progress, so use the van for this check. Run `node tools/dispatch-test.mjs` to replay
police, fire and fuel jobs in regular Open jobs mode on the stand-in map.

## What to check in Nuremberg

[Start on Karlstraße with $810, the van, roof details and FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,rooftrial,nosnow#49.45379,11.07449).
These steps use the temporary van start. Reload to try a different path.

1. Tap **First flat** at the lower left. Look for an illustrated agent on the left. Choose **Later**.
2. Drive north for about two van lengths. Stop beside the building on the right, within seven metres
   of its wall. The price appears at the lower left after half a second. Tap for details, then close it.
3. Approach the short eastbound entrance to Augustinerhof from the road with room to turn.
   Steer straight under the roof. If wedged against a wall, stop and use **☰ → Free a stuck car**.
4. While stopped in an ordinary car or van, tap **Taxi**. Stop in the pickup ring. After boarding, choose
   **☰ → Test retry · End the fare timer**. Compare the name, destination and base pay, then tap **Retry fare**.
   Return to the pickup. Driving into water during a fare uses the same retry decision after you reach shore.
5. Once moving, look for flickering roof shadows. Tap **FM** to tune in to real stations.

An active supply run hides property and taxi offers. The retry decision applies to a passenger fare.
The $12,500 company sample begins in chapter 11 with the first ten chapters complete.
The stopped **Taxi** shortcut works in ordinary open play. Only the two samples have the timer test.
The timer test lets the existing job expire. It never simulates water contact or pays for a trip.

## Graphics and real FM together

[Start near the Laufer Schlagturm with the van and $810](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,rooftrial,nosnow#49.45594,11.08338) or
[try the company with the same graphics and FM](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=company,nochristmas,radio,rooftrial,nosnow#Nuremberg).
In the van, tap **FM** to look for real stations. Tap **Tune** to change stations. Tap **FM** again to stop.
The station list and streams depend on your network. [How the tuner connects](3da-radio.md#direct-station-test).

Both links include [the graphics from #120](https://github.com/yourplace3d/3dcity-games/blob/codex/ipad-drive-benchmark/docs/graphics.md#large-flat-roofs-and-courtyards).
Look for façade detail, road texture, tree colours and raised edges around flat roofs and courtyards.
The game sheds detail under load. Snow is off to make the finishes visible. Reloading resets this sample.
[Compare the same start with the previous graphics](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio,nosnow#49.45594,11.08338).
For the automated touch check run `ROOFS=1 node tools/street-test.mjs`.

## Choose a start

Append one of these to the preview address after its final slash.

| Start | Suffix |
| --- | --- |
| First visit, outside the seasonal run | `?first5&try=nochristmas#Nuremberg` |
| Three deliveries done, $810, van and optional radio | `?first5&try=afterrun,nochristmas,radio#Nuremberg` |
| Company with the optional original radio tuner | `?first5&try=company,nochristmas,radio#Nuremberg` |
| Chase practice | `?first5&try=chase,nochristmas#Nuremberg` |
| Keep separate test progress | No suffix |

**Reloading a first5 link resets that run.** The company shortcut provides $12,500, five homes, a garage,
a car and two vans. It gives you no proven routes. A plain preview starts with its own copy of local progress.
The original radio needs a tap and stations may be unavailable. Omit `,radio` for generated 3DA Radio.

## Replay the Nuremberg feedback

[Start beside the van](https://yourplace3d.github.io/3dcity-games/preview/pr-122/?first5&try=afterrun,nochristmas,radio#Nuremberg).
At rest, tap **First flat** to read the agent's message. Passing a building should never open a purchase form.
Stop for a moment, tap the price at the lower left and use **Close** or get into a car. The keyboard equivalent
is **B** to open and **B** again for the first available action.

Tap **Taxi** while stopped or choose **☰ → Pick up a passenger**. A van can carry the passenger, a scooter cannot. After a swim or a timeout,
try the same fare again or dismiss it. The original pickup, destination and base pay stay the same. A successful
ride pays once. Manual cancellation or leaving the session ends the ride without reserving it.

## Try it on an iPad

1. Start the company version. Get into a car or van. Open **☰ → Pick up a passenger**.
   Stop inside the pickup ring, stay in the same car and stop at the destination before time runs out.
   Try cancelling a second ride. Only the completed one should be available to hire against.
2. Open **☰ → Company → Fleet**. Choose a driver under the parked car. Pick the tenant and tap the
   route showing base pay, wages and take-home pay. A taxi is the first hire. At an ordinary start,
   fares are available after a run or in open jobs. Hiring opens in chapter 11.
3. Start another job. Follow your own directions. Look for the employee’s car on its route.
   Check the ledger, recall the driver and find the car available again. Employees add cash only.
4. Choose **Depot** and name a home. Drive supplier → depot, then depot → customer.
   The first trip adds a crate. The sale pays. Assign one van to each proven leg. Direct orders use
   neither stored goods nor a reserved slot. Tap the big map’s order filter for pickup and drop-off stops.
5. Under **Property staff**, try a caretaker. Check the wage and compare next visit’s rent.
   Three personal fares in a day pay a $100 bonus once. Check the best base fare for this city.
6. Upgrade the depot and load another crate. Visit a town over 25 km away through the city picker
   without reloading. Open a second branch in **Company → Depot**. Travel back, send regional goods,
   travel to the branch and drive the last leg. Cancelling leaves the consignment ready for another try.
   The middle leg uses city travel. A continuous road between cities is outside this prototype.
7. Try the solar lighting switch and stop beside a wall to try the car recovery button.
   Check phone portrait and landscape, iPad narrow and full screen, and desktop keys.

## Provisional rules

- A home can house a tenant and serve as the depot. One assignment per tenant and car. Both route ends
  must be within 25 km of home. Ten distinct routes each for taxi, ordinary delivery and business work.
- Drivers keep 40% of the base. The empty return pays zero. Time and skill bonuses belong to the player.
  Four employees at most are simulated as cars nearby. More distant trips use active play time.
  Recall or reload discards partial progress. The day’s paid amounts survive an ordinary preview reload.
  No back pay. Idle cars retain the $100 fee. A working car is exempt.
- Depot levels have 4, 8 and 12 slots and daily team limits of $600, $900 and $1,200. Upgrades cost
  $800 and $1,600. A level-three truck moves two units when both fit. An empty depot can move once its
  stock jobs, stock drivers and outbound consignment are cleared. An active personal stock leg reserves
  a slot or crate. The daily cash ceiling can clip a payment. Cash stops at the game's wallet limit.
- Property services at 5, 8 and 12 homes cost $25, $65 and $125 per rent day. They reduce upkeep by
  25%, 50% and 75% respectively. Only one service level applies. The second branch costs $1,500.
- These are trial settings. The owner can change them before release. Local solar time follows longitude.
  Region-based cargo is illustrative. No live economic feed or timezone database is needed.

## Evidence to collect

Run `node tools/company-model.mjs` for assumed short, medium and long trips. A $150 base every 100 s
gives $450 personally in five minutes. With 60 s empty returns one driver yields $180, three yield $540.
At one hour the same player gets $5,400 before bonuses. One driver reaches $600 and a level-three
fleet can reach $1,200. Check the short-session advantage of several drivers in actual play before release.
These are scenarios, not measurements of players.

Run `npm test` and `VITE_PREVIEW=pr-local npm run build`. With Playwright and Chromium available,
run `node tools/company-test.mjs`. Set `CHROME` for a system binary and `LOCALE=de-DE` or `LOCALE=pt-BR`
for another language. The browser check uses a synthetic map, moves vehicles to test stops and disables
continuous rendering after startup. It checks state transitions and layouts. Measure driving, timing and
frame rates separately on physical devices using `benchmark.html`.

The preview stores observed firsts in `3da-company` alongside the daily ledger, with `3da-staff` and
`3da-depot` for assignments and inventory. Existing progress can mark a first when first observed.
The sample game and other previews do not supply analytics for the 23 December opening review.
