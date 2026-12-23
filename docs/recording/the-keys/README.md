# The Keys · approved cut · 23 December 2026

Use The-Keys.mp4 for the handover of the inherited van, just before the drive home. The owner approved this exact English first cut. The adjacent HTML is a standalone review player. Serve the folder over HTTP to review it. Verify the master with `sha256sum -c SHA256SUMS`.

The film is eight seconds, 1280 × 720, 24 fps with stereo AAC. The score, key and ignition sounds were synthesized for this cut. The final view is a staged 3DA capture of Nuremberg with map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Keep attribution available in the game and with any external publication.

## Integration notes

The last card says “FIRST DRIVE / Take the van home”. This is the first drive in the inherited van. In the planned opening the lawyer and bank come earlier. The filmed map is illustrative. Resume at the player's actual location. Prepare localized text for German and Portuguese before enabling it in those languages. A skip action and immediate continuation on playback failure keep the mission playable. Avoid fetching the movie at game startup.

## Recut

Use a working copy of source with Node 24, Three.js 0.187.0, Vite 8, Playwright, Chromium at /usr/bin/chromium, Python with NumPy and SciPy, and FFmpeg. The captured closing frame and packed garage geometry are included. Change the lettering and timing in film.js. From source, run the commands below. The encoded copy goes into a separate surface/keys directory. Keep the approved file unchanged.

```sh
mkdir -p frames ../surface/keys
npx vite build
node render.cjs all
python3 audio.py
bash encode.sh
```
