# The first three chapters

The local tour introduces a recipient, a courier and a property agent named from the starting city's regional lists. The Story menu reconstructs their conversation from the existing chapter and home state. An optional contacts field preserves the three names while travelling. Old saves use the first home or current city when entering the early chapters. The savings meter starts at the qualification threshold and switches to the offer amount after acceptance. An individual flat may cost less. The existing ten-minute trophy, rent rules, day gates and challenge scoring are unchanged.

For an ordinary local first run, one timed-out parcel can be collected again at its original ring with its original terms. If the car is still there, very far away or on a new map square, the usual nearby pickup takes precedence. Seasonal runs and shared courses keep their predefined routes. The home camera yields to movement, jobs, a change of city, recording and reduced motion.

## First flat

After the run, stop and tap **First flat** to open the agent’s offer. After a station job, a taxi
request can take the first turn. Retry or dismiss an interrupted fare before another offer appears.
A nearby property’s price opens its details on tap. Walking past a building leaves the centre clear.

The first purchase pauses play. **Save my game online** opens the optional name form on the
same card. **Continue the story** returns to the street, including after a failed save. A worn
flat needs a job at a flashing green station ring to start repairs. The main menu keeps
**Back to the game** above the city list while that session is still open. In a PR preview
the save controls are disabled. The [touch test](../tools/save-story-test.mjs) simulates a
failed save and a successful retry locally.

The first-home offer counter records opening the offer. Before the crew release a card opened
automatically. Consider that difference when comparing the two periods.

## First drive trial

On a PR preview, append `?first5&try=nochristmas` for a parcel or `?first5&try=christmas` for the tree. Each page load starts with empty progress in memory. The language choice lasts within the tab. Open the preview without `first5` for its usual saved progress.

On PR 118 only, add `,chase` to that list to get **Start chase** in the top left once in the car. It starts a one-star pursuit with a nearby patrol when the road allows. Try escaping, then start again and let the police catch you. Tour tips and property or garage offers wait during a pursuit. The job clock keeps running. Add `,radio` for the [optional live station test](3da-radio.md#direct-station-test) and tap **FM** to tune in.

The example drag follows the route on screen and yields to the real stick on touch. It returns after eight seconds stationary. The white marker follows the car's nose. Near a ring the prompt switches from following the route to driving through the ring. Skipping ends the guidance. Existing challenges keep their own rules and the map line still respects the player's choice.

## Measuring the opening

The live database was recording `journey` events on 16 December 2026. See the [event definitions](supabase/play_counts_outcomes.sql) and [client counters](../src/linkCount.ts). Previews never contribute counts.

Counts for the haulage opening, Otto and the repair at a pump are built and not switched on: [what they are and how they are switched on](opening-counts.md).

Each page that begins a local newcomer tour sends journey/begin once. Later events are counted at most once per word on that page. Movement and guidance require the visible tour. The map hint indicates sustained excess distance from the closest point so far. It may reflect a valid detour. The first and second deliveries count completed jobs, including after skipping the hints. Keys count a first purchase, and repair requires keys on that page. Story and jobs describe the continuation label presented on the first accepted result. They are not independent choices on the same screen.

Compare complete UTC days with similar traffic and season. Page reloads and midnight boundaries affect ratios. These counts cannot measure return visits by individual players. In particular, `moving` is sampled during the visible delivery instruction with a load on board. Someone who skips the tour can deliver without that event.

```sql
select day, sum(n) filter (where detail='begin') as starts,
       sum(n) filter (where detail='first') as first_deliveries,
       sum(n) filter (where detail='second') as second_deliveries,
       sum(n) filter (where detail='keys') as purchases,
       sum(n) filter (where detail='repair') as repairs
from public.play_counts
where kind='journey'
group by day order by day desc;
```
