# Review of #122, the roadmap trial (19 December 2026)

By the Claude session "3DA: what brings players back" (session_01SDAhzEu4XYHTEvAgqUSt1E), on the owner's "review
codex pr 122 and tell me what you think". **Reviewed at `cc61c85`** (12 commits, 49 files, +5,061 −334). #122 has
moved since (20 commits at `30e2b44` on 20 December: the crew, Anna's proposal, the station rotation); that part is
not reviewed here, and what follows was not checked again on it. Findings only: nothing was changed on #122.

**Checked:** on `cc61c85`, `npx tsc --noEmit` clean, `npx vitest run` 1,050 tests pass, `vite build` builds.
**Not checked:** its browser checks (`tools/company-test.mjs`, `tools/street-test.mjs`), and nobody here played it.

## Verdict

A good playtest of the whole roadmap, which is what the owner asked for. It is safe as a trial and must not be
merged as it is. Fixes from the owner's iPad playtest are inside it and would help the live game sooner as a small
pull request of their own from `main`.

## Good

- **Isolated:** the sample starts (`company`, `afterrun`) need a preview build, `first5` and the memory-backed store
  (`src/companyTrial.ts`). No `countPlay` was added; no database change.
- **The cap:** depot levels raise the drivers' daily limit ($600, $900, $1,200), so a second van is not pointless
  (the roadmap's section 5).
- **One thing at a time:** story lines and offers wait during a fare or a depot order (`offersPaused`,
  `StoryUi.onMission`); an interrupted fare is retried or dismissed before other offers (`retryFare`).

## Watch

1. **Nothing is switched off for the live game.** "Pick up a passenger" (`#next-fare`, after any run) and the
   Company menu (from chapter 11) are not behind a preview switch. Merged, every player gets them. Bring parts
   over one small pull request at a time.
2. **The iPad fixes are inside it:** the property card opened by a tap from the lower left instead of covering the
   car (`src/streetUi.ts`, with `clearOf.ts` no longer moving the property panel), the camera's landing on slow
   devices, the shadow grid against shimmer (`src/game/shadowGrid.ts`), the stuck-car button (`Game.straighten`).
   Two of them need the owner's own yes, not a ride along:
   - **The first flat's offer waits for a tap** (`HomesUi.homeInvite`, `readInvite`): the step the 23 December
     counts read, and inside the hold. It may also mean fewer see the offer.
   - **Braking changes for everyone** (`Game.steerMine`, `brakeHold`): a brake near standstill stops the car dead
     (`c.vx = c.vy = 0`) and waits 0.24 s before reversing. The roadmap says measure before changing the car.
3. **Scope:** stock, property staff, a second branch, city travel and local sun light go well past "the smallest
   loop first" (roadmap, section 3). Played all at once, feedback spreads thin: its guide's steps 1 to 3 (fare,
   hire, recall) first.
4. **Provisional rules that are the owner's questions** (roadmap section 7): drivers earn only during play (the
   owner answered both ways on 3 and 6 December); a working car pays no fee, a parked one still pays $100; a home
   can be rented and be the depot at once. Built so that they can be played; not decided.

## Smaller

- The drawn SVG faces of the opening (`src/arrival.ts`) become one generated picture, `src/contacts.webp`
  (65 KB, 864 × 288): the owner's taste, and a download in the first minute.
- Some new code is dense and uncommented (`Game.lightAt`, `straighten`, `brakeHold`, parts of `main.ts`), unlike
  the rest: it matters when parts are brought over.
- Chapter 11 counts only taxi fares as routes a driver can work (`StoryUi.staffCount`, `r.fare`).
- No company milestone is counted yet (the roadmap's section 9): local only, in `3da-company`.

## Since

Codex split one piece out on 20 December: #123, the invitation timer's test fix. Whether the rest of the iPad
fixes come out the same way is the owner's call, asked on 19 December and not answered.
