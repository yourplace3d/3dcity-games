# 3DA Radio · first playable specification

**Released 16 December 2026** in [#117](https://github.com/yourplace3d/3dcity-games/pull/117). Players can opt into music and local game bulletins. The listening room and simulated stalls remain preview tools. The goal is to hear the place you drive through and hear your own successes become local headlines.

## Player experience

Start silent on every page load. In a car, tap **FM** to tune in to **Local FM** on first use, then use the station button to cycle. Tap FM again to switch off. The compact tuner shows the station, city where known, track and a short caption during bulletins. Include track skip, volume and an optional local announcer. Keep the game sound switch as master mute. Use the existing placement rules for the mini-map and property card.

**Trial, 22 December 2026, not on `main`'s live game until the owner says so.** In the game the tuner is shut while the radio plays, so that the lit FM button is all the radio shows ([`src/radio/drawer.ts`](../src/radio/drawer.ts)). It shows on the tap that switches FM on and shuts 4.5 s after the last touch on it, or at once at a touch elsewhere. A tap on FM shows it again, and a tap on FM while it shows switches the radio off. Music that returns by itself, in the next car or back in the tab, returns without the tuner. Captions are read only while the tuner is open. The listening room keeps its tuner open.

| Station | Sound and programming |
| --- | --- |
| Local FM | Regional rhythm, chords, bass and lead. Compare Berlin's regular club kick with Rio's syncopated guitar-like chords and Tokyo's electric keys. |
| 3DA Pulse | Fast electronic dance instrumentals with a steady kick and offbeat bass. |
| City Lights | Slower swung beats, soft keys and a sparse melody. |
| Retro Drive | Bright synth chords, octave bass and sequenced arpeggios. |
| 3DA News | A quieter, pulsing instrumental bed with frequent reports from the game. |

The browser **listening room** in preview builds lets a tester pick cities, change stations, trigger sample game events and save a music track as a WAV without loading a map. Mark the simulated events clearly. Provide a link back to the game.

## Generation

1. Read the centre of the game's map. Use the story's regional lookup and the built-in city list. The music follows the map even when the interface language differs. Map regions are approximate. Give unmapped places a house sound. Keep the tuner silent and hidden in city guessing mode.
2. Combine station, regional profile, city if known and track number into a reproducible seed. Generate an original instrumental from a small set of authored rhythm patterns, harmonic progressions and melodic rules. Repeat motifs with variations across four eight-bar sections. Build the instruments from oscillators, envelopes and noise. No sampled songs, stream directory, geolocation request or model API.
3. Render sections in a dedicated browser worker, pass samples back to Web Audio and schedule against the audio clock. Hold only the current section and a short lookahead for normal playback. Roll into a new track automatically. Drive the mix through the game's audio output and limiter. Unlock audio on a tap, including on iPad. If audio fails, show a short explanation and allow retry. Do not block play.
4. Compose short **fictional game bulletins** from actual events such as a delivery and the first home purchase, plus current conditions such as in-game snow. Prefer recent events, limit repeats, expire old ones and discard them on changing cities. Announce the city only when known. Traffic reports count other moving vehicles within 200 metres of your car in the simulation. Seasonal packages and recovered cars have their own lines. Use English, German or Brazilian Portuguese according to the game. Keep reports readable for several seconds. Allow about 20 seconds between routine news reports and a minute or more on music stations. Never report invented real-world news or weather.
5. Captions always work. Voice is opt-in. Use only a matching installed voice the browser identifies as local. Lower the music while speaking and restore it afterwards. No remote speech fallback. Browser and OS support varies, particularly on mobile.
6. Stop sound and speech on leaving the car, pause, map, backgrounding, game overlays or birthday music. Hold the position in memory during a pause and resume when eligible in the same visit. An explicit radio choice takes precedence over the Christmas tune. Switching off restores it.

## What survives

- **Browser** — A small versioned local setting for station, track numbers, level and voice preference. Reconstruct the track from its beginning on a later visit with the same map and generator version. Clearing site data resets the presets. Storage failures leave playback usable. Keep the setting outside the game's cloud save keys.
- **Memory** — Audio buffers, recent events and captions disappear on refresh. The radio saves no address, coordinates, player identity, speech recording or listening history. Its code sends no requests to external music, news or AI providers. The game itself still needs its usual map services.
- **Explicit export** — In the listening room, render one complete instrumental on demand and offer a mono PCM WAV for the browser to save. No announcer or game effects in that file. On iPad the browser may present its share or download sheet.
- **Server** — No new tables, uploads, credentials, background jobs or per-listen fees.

## Testing a song again

Run `VITE_PREVIEW=radio npm run build` and `npm run preview`. Open `/radio.html` on the preview server. Pick a city, tap a station, then enter a track number from 1 to 9999 and tap Play. Try **Berlin · Local FM · 1** and **Rio de Janeiro · Local FM · 1**. The mix is determined by the map, station, number and generator version. Note those four values to revisit an arrangement. For an exact recording that survives changes to the generator, tap **Prepare track**, then **Save WAV**. A track lasts about one to one and a half minutes at 24 kHz. A file is typically 3–5 MB. Switch to **Drive** to try the same controls in a car. The studio and preview game share the dial on the same origin.

## Where AI could help later

The playable version uses musical rules, authored text and optional device speech. For a richer catalogue, have an editor commission or generate original stems, station IDs and presenter lines offline. Store rights records, tool and version, permitted territories, voice consent, source project and review status with each master. Review similarity, pronunciation and factual claims before releasing a versioned audio file and regional manifest. Keep provider keys server-side. Cache approved assets with a size cap and retain the procedural fallback. External news would need a separate licensed, attributed feed with freshness and moderation rules. No plan here to rebroadcast real stations or imitate named artists.

## Direct station test

Only the PR 118 build offers an opt-in comparison with the former tuner. The ordinary preview still uses 3DA Radio. In a car on the special test link, tap **FM** to request nearby stations from Radio Browser, **Tune** to change stations and **FM** again to stop. Use the device volume. The selection lasts for this page only.

The directory receives the rounded game map centre. The browser connects to each broadcaster directly over HTTPS. Both services can see the listener's IP address. Station availability, local rights and device support vary. No audio is stored or relayed. This preview is accessible to anyone with the link. Keep streaming out of production pending rights review.

Try a police stop with FM on. Expect silence on foot and a return to the station on re-entry. A failed station advances to the next, with a switch-off notice after up to three consecutive failures. City guessing hides the tuner. Check that the normal production bundle excludes the directory endpoints.

## Testing automatic switch-off on a tablet

In a preview, add `?radioTest=stall` to the game or listening room address. Tap **FM** in a car or in the listening room. The first request deliberately waits for six seconds without producing audio. FM should switch off with one notice. Tap **FM** again to hear the station. No setting is saved for this simulation. Reloading the special link repeats the test. The normal preview has no simulated delay.

If speech access is blocked, the game still starts. Music and captions work without narration. The timer only runs while a music section is being generated. A manual stop, leaving the car, or pausing cancels the timer.

## Test gate before release

Check seed repeatability, distinct arrangements, sample levels, track transitions, event freshness, all three languages, local-only voice selection, unavailable audio, storage denial, mute, car exit, hidden tabs, secret mode and quick retuning. Check the preview and WAV export at tablet size. On a physical iPad, check Safari audio after locking and unlocking, voice availability, frame rate on a dense street, and whether navigation remains readable. Listen through several tracks in each city and collect regional feedback before considering a live rollout.
