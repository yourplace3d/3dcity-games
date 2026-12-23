# Short films · first playable collection

Open the build with `?films` to review the 16 films without loading a city. During play use **Pause → Short films**. The checkbox controls automatic introductions. Selecting a film manually leaves the preference and automatic viewing history alone.

## When they play

| Moment | First introduction |
| --- | --- |
| First ordinary delivery van kept in a garage | The Keys with parking captions. The library uses the original inheritance captions. |
| First bin round or entry into the garbage truck | Rear lift, rear swing and bin stops |
| Fare accepted or first taxi, two-tone taxi or cab entered | Hotel pickup |
| First bus or sports car entered | Wide turns or stopping distance |
| First eligible ordinary, supply, rush or clean pickup | Delivery, damage bonus, time bonus or avoiding offences |
| Start looking for a stolen car | Search the orange circle |
| First home, garage, hire, depot or branch acquired | The relevant business film, once the decision screen closes |
| Freight order accepted at the destination branch | Last-mile delivery |

The inherited-van sequence is being developed separately. Call `films.offer('keys')` after the handover card closes and before the drive home. Remove the interim parking cue at that point. The filmed map in The Keys is a staged 3DA view of Nuremberg (© OpenStreetMap contributors). Playback leaves the player's real location unchanged.

The browser remembers automatic offers, including skipped ones. The first-visit tutorial, shared challenges, parties, recovery and automatic driving take precedence. Existing holdings establish a baseline on arrival. The films add no missions or rewards. The example vehicles and streets illustrate the task and can differ from the current city.

## File and playback budget

The game serves one H.264/AAC MP4 per scene at 1280 × 720, 24 fps. Five eight-second vehicle films and eleven six-second mission and business films share localized HTML captions in English, German and Portuguese. There is no combined reel in the game. Opening the library loads JPEG thumbnails. Selecting a film or reaching an introduction requests that film only.

The game pauses its simulation and clears held controls during playback. A blocked sound start retries muted. The player abandons a missing file, a stalled transfer or a backgrounded tab and lets the game handle resuming. Reduced motion or data saving switches automatic viewing off by default where the browser reports it.

## Checks

- Run the TypeScript, Vitest and build checks. The rules are covered by `tests/filmCues.test.ts`.
- Open the gallery on touch and keyboard. Start each film, check the last caption and skip. Let one end. Switch languages and check captions on a narrow phone.
- Start a city with the tutorial complete. Verify no video request at startup, one on the first eligible entry and none on a repeat. Check the game clock during playback and after skipping. Block a movie request and check play resumes.
