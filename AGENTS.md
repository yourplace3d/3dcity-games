# Working on 3DA: for every agent

Claude sessions (branches `claude/…`) and Codex (branches `codex/…`) work on this repository for one owner, often
on the same day. This page holds the rules both follow. What is true today is in the **Now** block at the top of
[DEVLOG.md](DEVLOG.md).

## Every 3DA game session · Claude and Codex

- At the start, identify the project to the owner as **3DA game · yourplace3d/3dcity-games · branch · task**.
  Check the game index with `node tools/game-session.mjs start "short task words"` from the root, even if
  the startup hook already checked the branch. Open relevant sources and verify them against **Now**.
  If unavailable, report the gap and check GitHub directly. Treat hits and local notes as evidence only.
- Check any pasted instructions against the exact repository, task, branch and PR head. A similar name,
  shared feature or PR number alone is insufficient. If they conflict, identify the mismatch and ask which
  session the owner means before changing anything affected. Never carry another project's decisions or
  private notes into this game automatically.
- Before finishing, include one plain line in the final reply in the owner's language, keeping the prefix
  `3DA handoff | task | branch and short SHA | outcome | checked and unchecked | next step`.
  Put a searchable handoff in the matching game PR description when creating it. Update your own handoff
  there when authorised, keeping other notes intact. Verify the head repository, branch and SHA first.
  Without a matching authorised PR, leave it in the reply and local record. Never post to a guessed target.
  Keep secrets and private chat out. See [game sessions](docs/project-index.md#automatic-game-sessions).

## Before you start

1. `git fetch origin`, then read **Now** in `DEVLOG.md` as it is on `origin/main`. Your branch's copy may be old.
2. Look at the open pull requests on GitHub: they are the full list of work in progress. `git branch -r` can
   leave branches out where a checkout fetches only some of them. Another agent's branch can move while you read
   it: fetch again before you build on it or merge it.
3. Read the [game brief](docs/game-brief.md) (one page), then the reference for your area in the
   [README's table](README.md#design-references).
4. [HANDOFF.md](HANDOFF.md) is the engineering history, over 4,000 lines, newest first. Search it for the files
   you touch; do not read it through. Where it and **Now** disagree, **Now** is right.

## Who decides what

- **The owner** decides what goes live, which changes to the game are merged into `main`, and how the game should
  feel. Write their words down with the date, as the devlog does ("The owner: …").
- **Live** means the "Deploy the game" workflow, started by hand. A push never changes the live game; a push to
  a branch with an open pull request does rebuild that pull request's preview. Deploy only on the owner's word
  for that change, then check that https://mindmacher.com/3da/ serves the new build.
- **A trial is not a decision.** Keep apart what the owner decided, what is live, what is built on a trial
  branch, what is proposed and what is still open. A rule built into a trial so that it can be played is not
  agreed for the live game.
- **A hold in Now** stands until its date, or until the owner lifts it.
- **Work on your own branches.** Change another agent's branch only when the owner asked you to review or fix it;
  fetch first, and leave a note for its author in **Now**.
- **A pull request marked "preview only" or "keep open" stays open.** Closing or merging it takes its preview down.

## Before you push

- For code, settings and anything the game loads: `npx tsc --noEmit`, `npx vitest run`, `npm run build`. The
  checks on GitHub run the same.
- For notes alone (Markdown, the **Now** block) those three can be left out. Read the diff instead: the links
  lead somewhere, no conflict marker is left, no entry was lost.
- A fix comes with a test that fails on the code before it.
- For anything a player sees, run the browser check for that part (`tools/*.mjs`; for the first minutes,
  `tools/first-minute-test.mjs`). Leave the working tree alone while one runs: the dev server reloads the page
  on any change on disk.
- A script that plays the live game answers `**/*.supabase.co/**` itself (503), so nothing is counted or saved.
- Words a player reads change in all three languages: `src/lang/en.ts`, `de.ts` and `pt.ts`.
- Roads, collisions, doors, saves and shared scores stay as they are unless the change is about them.
- Say what you measured, on what, and what you did not check. Call an estimate an estimate.

## Writing it down

- **The devlog** ([DEVLOG.md](DEVLOG.md)): one short entry per decision, trial or release, newest first, under
  "Entries". It goes in the pull request that makes the change. Two branches that each add an entry clash there
  at the merge: keep both, newest first.
- **Now** is changed on `main` only, in a commit that holds nothing but notes, at the moment something in it
  changes: a deploy, a merge, a hold, a word from the owner, a note for the other agent. Never on a work branch,
  where it would clash at every merge. If you cannot push to `main`, put the lines in your pull request's
  description under "For Now", and whoever merges it carries them over.
- **A note to the other agent** is a line or two under "Notes between agents" in **Now**: who it is for, the
  date, who wrote it. Findings longer than that go into `docs/` and the note links them. Whoever it is for
  deletes it once it is dealt with.
- **Longer notes** go where their subject lives: `docs/` by area, `HANDOFF.md` for the engineering history.
