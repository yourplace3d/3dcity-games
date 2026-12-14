# The corner: which screen shows what

A short spec, 14 December 2026. It is for 3DA played across two screens that form a corner: one lies
flat (the lower screen), one stands behind it (the upper screen). Built as corner page version 11
(`public/corner/index.html`, `src/corner/host.ts`). **Seen in the test browser only, not on phones.**

## The rule

**Which screen shows what is a setting, not a fixed thing.** Other pairs of screens may want another
one: a phone with a tablet, two tablets, a small screen that is hard to reach. For now there is one
setting for two iPhones or iPads, and it is an even split.

## The even split (what two phones get)

| | The lower screen (lies flat) | The upper screen (stands) |
|---|---|---|
| What it is for | **Driving, and what you do with your hands** | **What you read and choose** |
| It shows | the stick, the button (Get in, Get out, …), Brake, Hand brake | the little map, money and level, the job, the speed, home, sound, the menu ☰, the start screen, the big map, cards and results |
| The town | yes, the car is here | yes, what lies behind |

- The owner's words: "Buttons driving the car and direct interaction lower screen. Menu minimap etc
  upper screen."
- Nothing to read is on the lower screen while you drive. While the game waits (the start screen, the
  menu, the map, a result) the lower screen puts its stick and buttons away, says where to look
  ("Paused on the standing phone") and shows a small **Exit**, so that there is always a way out.
- The menu on the upper screen has the corner's own block: how many metres of town lie across the
  lying phone (− / +), and "Leave the corner".

## How it is done

- The game's own page runs **on the upper phone**, in a frame, with everything it has. Its own stick
  and buttons are put away there (`body.corner-split`).
- The lower phone is told every moment and draws its part of the town, as before. Its stick and
  buttons are the corner page's own pad (`farPad`). What they do is sent to the upper phone with every
  picture (`{p: …}`), and the game takes it as if it were its own stick (`Controls.far`).
- If the lower phone goes quiet for 0.4 s the car gets no more steering: it does not drive on by
  itself.

## The other setting there is

**The whole game on one phone** (version 10; the button "Play 3DA: the whole game on this phone"):
the game's page with its own stick, buttons, little map and menu on the phone where it was started,
the other phone only draws. Kept to compare: here the stick is on the same phone as the game, so
nothing has to travel between the phones before the car answers.

## Not known, not decided

- **How quickly the car answers in the even split on real phones.** The stick's push goes to the other
  phone and the picture comes back. In the test browser it works; how it feels is for the phones.
- **The arrow to where you are going** and the names that float over the town are drawn by the game on
  the upper screen. Whether the arrow belongs beside the car, on the lower screen, is open.
- **Other pairs of screens.** No setting is written for them yet. When one is, it is a third way
  beside the two above, chosen by the corner page (`setPad(…, way)`), not a change to the game.
- **Words.** English only while this is a trial.
