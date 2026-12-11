# Handoff to the video session: a clip, "Ever wanted to see it snow in Rio?" (9 December 2026)

From session_01SDAhzEu4XYHTEvAgqUSt1E, on the owner's "Write a script for a clip about ever wanted to see snowfall
in Rio? Or similar cities" and, to the offer to send it on as a handoff, "Do so". Everything in it is what a player
sees, so it fits the Shorts' rule: each shot was taken as a still from the game first (the owner has them in the
chat, as a storyboard of eight). How Christmas and snow are filmed in general is in
`docs/handoff-video-christmas.md`.

## Where it snows

With the pull request this file came in (9 December 2026, evening) it snows **everywhere** while the Christmas runs
are on, 1 to 26 December by the player's own clock: in Rio, Sydney and Dubai as in Nuremberg. Until then snow lay
north of 35° only. `?try=snow` makes it snow on any day, as before. So:

- **Film with `?try=snow`,** whatever the date and whichever version is live.
- **The video's link keeps `?try=snow`,** so that it still snows for someone who opens it in January:
  `https://mindmacher.com/3da/?try=snow&ref=youtube#-22.9711,-43.1822`. Checked on the live game on 9 December as
  a new visitor on a phone-sized screen: Avenida Atlântica by the beach, a car with a tree on its roof beside the
  player, snow lying and falling. `…?try=snow&ref=youtube#Rio` works too, and starts in the city centre.
- **The tree** is on the car until 26 December. From the 27th the link still snows, but there is no tree unless it
  reads `?try=snow,christmas` (the owner's to decide).

## The script

Upright, about 22 seconds, captions only (they also work read aloud). The sound is the game's own: "O Christmas
Tree" on the car radio, which plays while the tree is on the roof. Voice as on the brand sheet: short, plain,
never shouting, no other game named.

| Time | Picture | Caption | German |
|---|---|---|---|
| 0:00 | Copacabana, leaned back behind the car on the beach road: the tree on its roof, the sand, flakes | Ever wanted to see it snow in Rio? | Schon mal Schnee in Rio gesehen? |
| 0:03 | The same drive in the game's own camera, about 40 km/h: white roofs by the sand | It's summer there right now. | Dort ist gerade Sommer. |
| 0:05 | Same shot | Not in this game. | In diesem Spiel nicht. |
| 0:07 | Straight down on the car, close: the tree tied to the roof, thick flakes | And the tree still has to get home. | Und der Baum muss noch nach Hause. |
| 0:09 | Maracanã: the pitch white, the centre circle just showing | The Maracanã, snowed in. | Das Maracanã, eingeschneit. |
| 0:12 | Christ the Redeemer's hill, with the game's own label | (none) | (keine) |
| 0:14 | Sydney Opera House: white roofs, the harbour behind | Or Sydney? | Oder Sydney? |
| 0:16 | Burj Khalifa in the flakes | Dubai? | Dubai? |
| 0:18 | Back on the beach road, so the loop closes | Any city on Earth. Yours too. | Jede Stadt der Welt. Auch deine. |
| 0:20 | Same shot | 3DA: drive any city. Link below. | 3DA: Fahr durch jede Stadt. Link unten. |

- **Title:** Ever wanted to see it snow in Rio? (German: Schon mal Schnee in Rio gesehen?)
- **Description:** Snow on Copacabana, in a free driving game on the real map of any city. No download, it runs
  in your browser. Start here, in the snow: the link above.

## Filming it

All takes with `?try=snow`, the camera at 150 m or lower: the flakes fade above that and are gone at 400 m.
`yaw` is the turn (π/2: north up, 0: east up), `tilt` the lean back, as `game.director` takes them.

| Shot | The link ends with | Camera |
|---|---|---|
| Copacabana (0:00, 0:03, 0:07, 0:18) | `#-22.9711,-43.1822` | Get in and drive north-east, the sea on the right. Hook: 45 m above the car, tilt 0.9, north up. Then the game's own camera (`game.director = null`). The roof: straight down at 20 m. |
| Maracanã | `#-22.9121,-43.2302` | 110 m over the stadium, tilt 0.75, north up (straight down at 150 m is good too) |
| Christ the Redeemer | `#-22.9519,-43.2105` | 120 m, tilt 0.8, north up |
| Sydney Opera House | `#-33.8568,151.2153` | 110 m, tilt 0.8, east up |
| Burj Khalifa | `#25.1972,55.2744` | 140 m, tilt 0.8, north up |

- **Copacabana's start:** begin the take once in the car. On foot a "For sale" card covers the middle of the
  picture there (the player starts beside a house for sale on the Calçadão).
- **Christ the Redeemer:** the statue does not show, only the hilltop's paths and steps and the label. The weakest
  shot: cut it if the clip runs long.
- **German:** film with the browser's language German, so the game's own words match the captions
  ("♪ O Tannenbaum").
- **A point's metres** for the camera (`game.world.proj.toLocal(lon, lat)`): take them once the camera is down and
  before driving off. They belong to the part of town loaded; mine were well off after a drive along the
  avenue, the next part having probably come in meanwhile.
- **Looked poor, left out:** Giza (the pyramids are not built in the game: an empty plain under the label), Miami
  Beach and Marina Bay Sands (as I framed them; not tried further).

## Similar cities

The same script carries a clip a city: other shots for 0:00 to 0:12. Sydney (the Opera House; the Harbour Bridge is
named too) and Dubai are looked at. Cape Town (Castle of Good Hope), Bangkok (Grand Palace, Wat Arun), Mumbai
(Gateway of India), Singapore (Merlion), Mexico City (Angel of Independence, Palacio de Bellas Artes) and Buenos
Aires (Casa Rosada) have sights the game names; not looked at in snow yet.
