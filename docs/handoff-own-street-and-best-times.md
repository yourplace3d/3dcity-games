# Handoff: your own street first, a best time per city, a question for posts (19 December 2026)

From session_01SDAhzH2XYMS8Lkoi4EZVeC ("3DA: debugging and optimising"). For whoever builds this, a Claude session
or Codex. Read [AGENTS.md](../AGENTS.md) and the **Now** block of [DEVLOG.md](../DEVLOG.md) first; the three
proposals are the devlog's entry of 19 December, "Your own street first, a question for posts, a best time per
city".

**Built since, on 19 December** (the owner: "Start building the last three suggestions you had form the Reddit
post"): both trials on `claude/brave-cori-175uvw`, each behind its own switch, not live and not merged. Read
[the own-door trial](own-door-trial.md) and [the best-time trial](best-time-trial.md) for what was built and
what is open; the questions are in [the Discord drafts, section 7](discord-first-posts.md). Two things differ
from the plan below: both trials share one branch, as the session could push to that one only, and the best
time was built before the owner answered its open points, with a provisional answer to each.

## Where it comes from, and what the owner said

The owner shared the announcement of another browser game on real map data (Tower Defense World: a tower defence
in any town, "find the building you actually live in") and asked what in it is of use to 3DA. Three things were
named, all about the pitch, none about that game's rules. The owner, 19 December 2026: **"Add these three as
proposals to the devlog"**, then **"Then write a handoff to start building on it"**.

What that word covers: building them as trials, each on its own branch with its preview. What it does not cover:
going live, and the wording a player reads, which the owner picks. Only the announcement's text was read: its site
could not be reached from the session, and nothing is known about how the post did.

## Order

1. **The question for posts** (section 2): no code, the owner picks from the drafts.
2. **Your own street first** (section 1): the main build.
3. **A best time per city** (section 3): the owner's answers to its open points first, then the build. It helps a
   player after a first run, and the counts say most newcomers stop before one, so it comes after the opening.

## 1. Your own street first

**The problem.** The start screen says "Drive any city." and "Choose a city, take the wheel and make your first
delivery." Neither names a place a newcomer cares about. A newcomer's first delivery then goes to a stranger's
door a short way on.

**What is there already**

- **Starting on your own street works today, twice over.** The search field takes a street (`#q` in `index.html`,
  placeholder "City, street or lat, lon"), and "Where I am" asks the device where it is (the button is made in
  `src/main.ts` near line 2252, only where the browser has `geolocation`; it calls `go(at, name, sent, here)` with
  `here` true).
- **The search does not say what it found.** `findPlace(q)` in `src/places.ts` asks Photon, then Nominatim, and
  returns `Found { at, name?, where? }`. Whether that is a town or a house is lost on the way: Photon's answer has
  `osm_key`, `osm_value`, `street` and `housenumber`, `Found` has none of them.
- **The first delivery.** `src/game/firstDelivery.ts`; read its header, which has the measurements from 191 street
  corners in eight towns. For a newcomer (`Game.newcomer`, `delivered === 0`) in a run of the game's own: a ring
  45 to 140 m on along the street, its drop-off 120 to 280 m further, about 300 m in all, laid in
  `src/game/game.ts` near line 2436. Until 26 December a visit's first run is the Christmas run: the tree is on
  the car and goes to a family's home a short way on.
- **A run that ends at a given address exists, for wishes.** A Christmas wish with an address
  (`ChristmasUi.course({ home })`, `src/christmasUi.ts`) puts the player about 800 m off by road (`startAway`,
  line 140, with `Game.moveStart`, `game.ts` line 2119) and the run goes home to the address. A birthday wish
  (`src/game/invite.ts`, `src/inviteUi.ts`) starts at the address and brings the pizza back to it.

**What to build, as a trial behind a switch** (`?try=owndoor`; the switches are read from `try=` in the address,
each where it is used, as `src/garageUi.ts` line 54 does)

1. **Tell a door from a town.** A field on `Found` that is true where the search found a house or a street, for
   typed coordinates and for "Where I am". Tests in `tests/places.test.ts`.
2. **Lay the first delivery to that door.** For a newcomer who starts at such a place: put them about 300 m off by
   road (what `startAway` does at 800 m; use it, do not copy it), the pickup a short way on, the drop-off at the
   place they named. A Christmas run takes the tree there. Keep what `firstDelivery.ts` established: no way against
   a one-way street, the way sets off the way the car faces, and where nothing can be laid the first delivery of
   today is laid instead.
3. **Words on the start screen**, in all three languages (`tagline`, `startIntro`, `searchPlaceholder` in
   `src/lang/en.ts`, `de.ts`, `pt.ts`). Drafts for the owner to pick from or replace:
   - `startIntro`: "Type your own street, take the wheel and deliver to your own door." · "Gib deine eigene Straße
     ein, steig ein und liefere bis vor deine Haustür." · "Digite a sua rua, entre no carro e entregue na sua
     porta."
   - `tagline` stays "Drive any city." unless the owner wants "Drive your own street."

**Trouble to expect**

- A door no car reaches: pedestrian zones, walled courtyards (party doors in Nuremberg's old town, 17 of 819
  homes), lanes too narrow for the game's own driver (Lisbon). The fallback above is for these.
- A street name alone has no door: the middle of the street is where the search puts it.
- Thin places, where the map has few streets: the start screen already warns (`#thin`).

**Counting it.** The game never counts where a visitor is nor what they typed (`src/linkCount.ts`, its header).
Keep that: at most one word that says a visit began at a door, never the place. A new word needs the server's
`count_play` changed, and that starts from the live text and its md5 (`HANDOFF.md`, the entry of 18 December);
the owner applies it. The comparison is first deliveries per start, with the switch and without.

**Checks.** `tests/firstDelivery.test.ts`, `tests/places.test.ts`; `tools/first-delivery.mjs` from the same 191
corners (at how many a way to the door is laid, and its metres); `tools/first-minute-test.mjs` with a set-up that
starts at an address; `tools/spawn-test.mjs`.

**Before it goes live.** It changes the first run. #118 went live on 19 December and its counts are read on 23
December: nothing of this goes live before that, and then only on the owner's word. The hold of 17 December on the
three first-flat changes is a separate matter and is not touched by this.

## 2. A question for posts

**The idea.** The announcement ends on a question anyone can answer about their own town ("which city would be
the easiest to defend?"). 3DA's drafts ask about the game ("Which chapter did you get stuck on?"), which only a
player can answer.

**Where.** `docs/discord-first-posts.md` (drafts, nothing posted; its weekly questions are at the end) and the
video handoffs (`docs/handoff-video-christmas.md`, `docs/handoff-video-snow-in-rio.md`). Its voice rules stand:
short, plain, German and English, no reference to any other game. A cloud session cannot post to Discord: the
owner posts.

**Drafts**

- Which city is the worst to deliver in? · In welcher Stadt ist Ausliefern am schwierigsten?
- Where would you lose the police faster: at home or in Manhattan? · Wo hängst du die Polizei schneller ab: bei
  dir zu Hause oder in Manhattan?
- How long does a parcel take to your own front door? · Wie lange braucht ein Paket bis vor deine eigene Haustür?
  (goes with section 1)

**To do.** Add the ones the owner picks to the Discord draft's weekly questions and to the next video's
description. No code.

## 3. A best time per city

**The problem.** A player alone has nobody to beat. The scoreboard is this browser's own, and a run is compared
only with a friend who was sent its link.

**What is there already**

- `src/scores.ts`: the scoreboard, kept in the browser (`3da-scores`, the best 50), `Score { name, score, seconds,
  place, jobs, at }`; the start screen's "Scoreboard" button (`#btn-scores`).
- `src/challenge.ts`: a run in a link, `Challenge { name, score, seconds, place, course }`, `packChallenge`,
  `readChallenge`, `beats`. Its own header: "The score in a link is whatever the sender's browser wrote there."
- `Game.newRun(course)` plays a course that was laid out elsewhere, as a run a friend sent.
- The server: the Supabase project `3da-waitlist`. The browser calls its functions with the publishable key
  (`src/linkCount.ts` for counts, `src/cloud.ts` for saves). The SQL is in `docs/supabase/`; `saves_limits.sql`
  shows how a function there limits what it takes.
- Cities: about sixty well-known ones (`CITY_LIST` in `src/places.ts`, `nearCity`, `cityOf` in `linkCount.ts`).
- The roadmap already speaks of a "leaderboard score" that hired drivers do not earn (section 5), without saying
  what board that is.

**A design to start from** (a proposal; none of it is measured)

- **One run of the day per well-known city, the same for everyone.** Keep the course on the server rather than
  working it out in each browser: the first player of the day in a city lays it out and sends it, the server keeps
  that one and hands it to everyone after. Laying it out again in each browser would not give the same course: `game.ts`
  calls `Math.random()` on 19 lines, the lay-out's among them, and the map itself changes.
- **Two functions:** one gives the day's course and its best times, one takes a finished time.
- **A made-up time.** Any time comes from the player's browser. The server can refuse what cannot be (faster than
  the course's metres at the top speed, a score above the most a run can pay) and take one time per player and
  day. That stops a typed-in number, not somebody who means it. Say so rather than promise a fair board.
- **Where it shows:** on a run's result ("3rd of 12 in Berlin today") and under "Scoreboard".
- **Telling the player.** A time sent is something new that leaves the browser. The challenge button says what it
  sends in a line under it; this needs the same, and the README's account of what is counted.
- Until 26 December a visit begins with a Christmas run: the run of the day is a plain run of three, apart from it.

**Open, for the owner, before anything is built**

1. Names on a public board, or none? Without names (a rank and the best times only) nobody has to watch what
   people type.
2. The best of the day, of the week, or of all time?
3. Only the sixty well-known cities, or any place?

## What is not known

- How the other game's announcement did, and what its game does beyond the announcement's text.
- Whether a newcomer cares more for their own door than for a short first delivery: that is what the trial of
  section 1 is for.
- Who builds this. On 19 December nobody had started; the **Now** block says so, and whoever starts changes it.
