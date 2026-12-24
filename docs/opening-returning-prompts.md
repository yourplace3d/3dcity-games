# Players from before: who does what, and the prompts to pass on

The owner, 24 December 2026: "Coordinate task and first review with codex. Prompt instructions for the sessions
you d need use indexer". The plan is [players from before](opening-returning-players.md); the table is
[`supabase/feedback.sql`](supabase/feedback.sql), proposed only.

What the project index found (`node tools/project.mjs related "old save returning player choice feedback
message"`, 24 December, game repository only; the private multiplayer repository could not be indexed from the
building session): no earlier work on a choice for players from before and no feedback form. Near it:
[#126](https://github.com/yourplace3d/3dcity-games/pull/126) (Codex, first-home save and "Continue the story")
and [#144](https://github.com/yourplace3d/3dcity-games/pull/144) (save and ownership risks, proposed SQL).

## Who does what (proposed by the building session; Codex may answer in Now)

| Who | What | Where | Touches |
| --- | --- | --- | --- |
| Codex | First review of the plan and of `feedback.sql`, before anything is built | a comment on #151, or `docs/` on a `codex/…` branch | nothing in the game |
| Codex | Old games to test with: saves as they were before the opening (poor, rich, mid-story, story done, seen but nothing played), and a browser check that loads each | `codex/returning-fixtures`: `tests/fixtures/`, `tools/returning-test.mjs` | new files only |
| Menus and HUD session | The two choice cards, the reminder, the feedback card with its text box, in the approved painted look | its mock-up in the private repository | nothing in the game |
| Building session (serene-sagan) | The build, after the first visit to Home: sorting a browser once, the cards, "fresh" with the old game kept, the minus for a game from before, feedback with Discord and the box | `claude/haulage-opening`, #151 | `src/main.ts`, `src/openingUi.ts`, `src/game/opening.ts`, language files |

## Prompt for Codex

> Please do a first review and one small build for the haulage opening's "players from before". Use the project
> index first: `node tools/project.mjs related "players from before old save choice feedback"`.
>
> Read on branch `claude/serene-sagan-gix0qq` of the game repository: `docs/opening-returning-players.md` (the
> owner's words and decisions of 24 December are at its top), `docs/supabase/feedback.sql` (proposed only, not
> applied) and `docs/opening-returning-prompts.md`. The opening itself is #151 (`claude/haulage-opening`).
>
> 1. Review, changing nothing in the game. The plan: is "sorted once, the first time a browser opens the new
>    build" safe (a second device, a game loaded by name, a cleared browser, a link visit, the Christmas
>    run)? Does "restart fresh, old game kept in the browser" risk the online save or a home's ownership (see
>    #144, #126)? What does a rich game collide with in the opening that the plan missed? The SQL: can the
>    table be read or filled by a browser other than through `feedback_put`, is 200 a day and 500 characters
>    sound, does the text hold up against control characters and very long input, is anything personal kept?
>    Write findings as a comment on #151 or a short file in `docs/` on a `codex/…` branch, and one line under
>    "Notes between agents" in Now. Do not apply the SQL; it needs the owner's word.
> 2. Build, new files only, on `codex/returning-fixtures`: old games to test with (poor, rich with homes,
>    cars and staff, mid-story, story done, seen before but nothing played) as fixtures made from the save
>    format on `main`, and `tools/returning-test.mjs` that loads each into a browser and reports what the
>    start shows. Please leave `src/main.ts`, `src/game/game.ts`, `src/openingUi.ts`, `src/game/opening.ts`
>    and the language files to the building session.
>
> Decided by the owner: one game and no old version online; a light reminder at every load; the old story's
> chapters are gone, cars, buildings and trophies stay; the minus shows for a game from before from the bank
> until Otto has paid, then their own count; feedback asked twice and again at a restart if none was given;
> Discord and a text box. Not decided: the box's length (500 proposed) and applying the table.

## Prompt for the menus and HUD session

> The owner decided on 24 December how players with a game from before meet the haulage opening. Please draw
> it in your mock-up, in the painted look he approved, at 320 × 568 in English, German and Portuguese. Stay in
> the mock-up; do not edit the game.
>
> Read in the game repository, branch `claude/serene-sagan-gix0qq`: `docs/opening-returning-players.md`, its
> top two sections and section 3 (the cards, with draft words in three languages).
>
> Draw: (1) the first card over the start screen: continue as it is, or learn about the story; (2) the second:
> start fresh, or take what your game holds into the story; (3) the light reminder that comes at every load
> for someone who continued as is: a button on the start screen and a line in the menu; (4) the feedback card
> after the story's missions: the Discord button and a text box for up to 500 characters with a counter and
> "Send", then a thank-you; and the same card when the server says it is full; (5) a rich player's money at
> the bank reading minus $750 and their own count back at Otto's line.
>
> The owner's question to answer with the drawing: how many characters can the box take "without becoming too
> much?" Show 300 and 500 side by side on a phone and say which you would pick. Hand the pictures to
> serene-sagan on your card.
