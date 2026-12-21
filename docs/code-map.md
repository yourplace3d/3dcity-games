# Code map: a spec for Codex

Written by Claude on 21 December 2026 at the owner's request ("Can we do that? … Write a spec we can use
codex for coding"). **Proposed, not built, not decided.** Nothing here changes the game.

## What the owner saw

A post about Google's SpannerCG: a tool that indexes a codebase into a graph (functions, calls, imports,
references) so that a coding agent asks "who calls this, what breaks if it changes, which tests cover it"
instead of opening file after file. Google reports up to 50% fewer input tokens and up to 65% fewer tool calls
in its own tests on large open-source projects, and says the savings vary with the codebase
([blog](https://cloud.google.com/blog/products/databases/cut-ai-coding-agent-token-costs-with-code-graphs-on-spanner),
[codelab](https://codelabs.developers.google.com/spannercg-code-graphs-ai-agents)).

## What we build instead, and why

SpannerCG keeps its graph in Spanner, a paid Google Cloud database, and is made for millions of symbols shared
by a team. This repository has about 4,500. Each agent works on its own branch in a container that is thrown
away, so a shared index would describe code that the agent does not have in front of it.

We build the same idea small: **one command-line tool in `tools/`, built on the TypeScript compiler the
project already has, that answers from the checkout it runs in.** No database, no server, no account, no new
dependency. Claude and Codex both call it from the shell.

Measured on `main` at `02af021` in a cloud container (Node 22.23, TypeScript 5.9.3), by a throwaway probe:

| | |
| --- | --- |
| Files the type check covers (`src`, `tests`) | 259 |
| Named declarations (functions, classes, methods, fields, top-level constants, types) | 4,496 |
| References between them | about 30,200 |
| Loading the program | 1.3 s |
| Asking the language service for every symbol's references, one by one | 15.7 s, 680 MB |
| `src/game/game.ts` | 4,800 lines, 394 declarations, one class `Game` |
| Test files in `tests/` | 97 |
| Browser checks in `tools/*.mjs` | 79, with 176 uses of `window.game` |

Not measured: how many tokens an agent saves here. Google's numbers are for much larger projects. The saving in
this repository is expected mostly in three places: `game.ts` (read an outline and a line range instead of the
file), the browser checks (which of the 79 touch what I changed), and `HANDOFF.md` (4,246 lines, searched by
hand today). The trial at the end of this page is how we find out.

## Rules for this work

- Follow [AGENTS.md](../AGENTS.md). Branch `codex/code-map`. Two pull requests, one per phase below.
- Nothing under `src/`, `index.html`, `public/` or the workflows changes. The game's build output must be
  byte-for-byte what `main` builds, apart from hashes that already differ between two builds of `main`.
- No new dependency. `typescript` is already a dev dependency; load it with `createRequire`, as the browser
  checks load `playwright`.
- Plain `.mjs` with a `.d.mts` beside what the tests import, as `tools/roof-squares/format.mjs` and
  `tests/roofSquares.test.ts` do it.
- The tool only reads. It never writes into the working tree (a dev server reloads on any change on disk).

## Layout

```
tools/codemap.mjs            the command: parses arguments, prints
tools/codemap/build.mjs      checkout → graph
tools/codemap/query.mjs      graph → answers (pure functions, the part the tests import)
tools/codemap/query.d.mts
tools/codemap/soft.mjs       phase 2: links the type checker cannot see
tools/codemap/fixture/       a ten-file project for the tests, with its own tsconfig.json
tests/codemap.test.ts
```

`package.json` gains `"map": "node tools/codemap.mjs"`. Agents call `node tools/codemap.mjs …` directly:
`npm run` prints two extra lines on every call.

## The graph

Built in **one pass over every identifier** with `checker.getSymbolAtLocation` (aliases resolved), not by
calling `findReferences` per symbol as the probe did. Target: a full build in under 5 s on the container above.
That target is an estimate; report what you measure.

**Nodes**: every named declaration in `src/` and `tests/`: function, class, method, accessor, field, top-level
`const`/`let`, interface, type alias, enum, and each key of the language table `Texts` (`src/lang/en.ts`).
Each node has: an id, `file`, `line`, `endLine`, `kind`, `exported`, the declaration's first line as written
(the signature), and the first sentence of its doc comment.

**Ids** read as people write them: `Game.finishDelivery`, `snapToRoad`, `Texts.senderPump`. Where a bare name
is declared in more than one file, the id carries the file: `roads.ts:nearest`. A query may use any unique
ending; one that matches several nodes gets the list of candidates and exit code 2, not a guess.

**Edges**, each from the innermost enclosing declaration to the declaration referred to, with the line:

| Kind | When |
| --- | --- |
| `call` | the identifier is what a call or `new` expression calls |
| `write` | left side of an assignment, `++`, `--`, or a compound assignment |
| `read` | any other use as a value |
| `type` | used in a type position |
| `import` | file to file, with the names imported |
| `extends` / `implements` | class and interface heritage |

Arrow functions and callbacks without a name belong to the declaration around them. Uses in a file's top level
belong to a node for the file itself.

**Cache**: the graph as JSON in `node_modules/.cache/codemap/` (already ignored by git), keyed by the tool's
version and the path, size and modification time of every input file. On a hit the tool answers without
loading TypeScript. Target: under 0.5 s.

## Commands, phase 1

Every command takes `--json` (the same facts as data) and `--all`. Without `--all` an answer stops at 40
lines and ends with `… 23 more (--all)`. Paths are relative to the repository, as `file:line`, so both agents'
interfaces turn them into links. No colour, no banner, no timing line: every line an agent reads costs tokens.

| Command | Answer |
| --- | --- |
| `find <name>` | Where it is declared: id, kind, `file:line-endLine`, signature, doc sentence. Substring match with `--like`. |
| `outline <file> [--match <text>]` | The file's declarations in order, nested under their class, each with its line range and doc sentence. For `game.ts` this is the way in: outline, then read only the range. |
| `refs <symbol>` | Every use, grouped by file, each with its line, its edge kind and the declaration it is in. |
| `callers <symbol> [--depth n]` | Who calls it, as a tree. Depth 1 unless asked. A node already shown is printed once and marked. |
| `callees <symbol> [--depth n]` | What it calls, the same way. Only declarations of this repository. |
| `state <Class.field>` | Who writes it and who reads it, in two lists. The classes hold 641 fields between them; this is the question to ask before touching one. |
| `tests <symbol \| file>` | The files in `tests/` that reach it through calls and imports, nearest first, with the path that links them. Ends with one line to copy: `npx vitest run tests/a.test.ts tests/b.test.ts`. |
| `impact <symbol \| file>` | Callers to depth 3, the tests as above, and from phase 2 the browser checks and documents. This is "what would break". |
| `changed [--base origin/main]` | From `git diff` against the base: the declarations whose line ranges the diff touches, then `impact` over all of them, without repeats. |
| `stats` | Counts of files, nodes and edges by kind, build time, cache hit or miss. |

What an answer looks like (the shape; the names and numbers are made up):

```
$ node tools/codemap.mjs callers Game.payOut
Game.payOut  method  src/game/game.ts:2210-2241
  Pays a finished job once and shows the amount.
called by (3)
  Game.finishDelivery   src/game/game.ts:2302
  Game.finishFare       src/game/game.ts:2388
  CompanyUi.settle      src/companyUi.ts:140
not seen: 2 browser checks use window.game.payOut (tools/pay-test.mjs:61, tools/fleet-test.mjs:118)
```

**Say what the tool cannot see.** Where a symbol is reached in a way the type checker does not follow
(`this[name]`, a string key, `window.game` from a browser check), the answer ends with a `not seen:` line
that names it, or with `not seen: nothing found` once phase 2 has looked. An agent that trusts an empty
list of callers and is wrong has lost more than it saved.

## Commands, phase 2: links the type checker cannot see

These are found by reading text, and each answer says so (`by text match`).

| Command | What it links |
| --- | --- |
| `hooks` | Objects the game hangs on `window` for the checks (`src/main.ts`: `game`, `party`, `depot`, `homes`, `bigmap`, …), with their class. Every `window.<hook>.<member>` in `tools/*.mjs` then becomes an edge from that check to the class member. `impact` and `tests` list those checks with a line to copy: `node tools/pay-test.mjs`. |
| `flags [name]` | Trial flags (`?try=name`): where `src/` reads each one, and which checks, documents and `README.md` lines mention it. Lists flags mentioned in documents and read nowhere, and flags read and documented nowhere. |
| `text <key>` | A key of `Texts`: its uses in `src/` (these are ordinary references), its `data-t`, `data-th` and `data-ta` uses in `index.html`, and its line in `en.ts`, `de.ts` and `pt.ts`. |
| `storage` | Every `localStorage` and `sessionStorage` key and every Supabase table and function name used in `src/`, with who reads and who writes. |
| `docs <symbol \| file>` | Where `docs/*.md` and `README.md` name it: document, heading, line. |
| `history <symbol \| file>` | The entries of `HANDOFF.md` and `DEVLOG.md` that name it: heading, date, line range, newest first. This replaces searching 4,246 lines by hand. |

## Tests

`tests/codemap.test.ts`, against `tools/codemap/fixture/`. The fixture has its own `tsconfig.json` and lies
outside `src` and `tests`, so the game's type check does not read it and an unused name in it fails nothing. The fixture holds on purpose: two
functions of one name in two files, a class with a field that one method writes and another reads, a call
through a callback, an import under another name, a re-export, a class that extends another, a test file that
reaches a function two calls away, one `this[name]` access, and for phase 2 a `window` hook with a check
that uses it, a flag, and a small handoff file.

Each row of the edge table and each command has a test that states the expected answer in full. Further:

- an ambiguous name returns candidates and exit code 2;
- the 40-line limit and `--all`;
- a second run with nothing changed is a cache hit; touching one file is a miss; the answers are equal;
- `changed` maps a diff hunk to the declaration around it;
- one test builds the graph of the real repository and checks only that it succeeds, finds `Game` in
  `src/game/game.ts`, and that every edge points at a node that exists.

No test asserts a duration: the checks on GitHub run on slower machines.

## Check it against the code before you call it done

In the pull request's description, for ten symbols you pick across `game/`, `scene/`, `geo/`, the user
interface files and `lang/`: the count from `refs`, the count from a plain `grep -rnw`, and one line on each
difference (a comment, a different symbol of the same name, a string). Then the measured build time, the
cache-hit time, and the line counts of `outline src/game/game.ts` and of `impact` for three of the ten.

## What goes with each pull request

- Phase 1: the tool, the tests, the `map` script, a devlog entry, and these lines **proposed** for
  `AGENTS.md` under "Before you start" (the owner decides whether the shared rules change):

  > 5. To find your way in the code, ask the code map before you open files: `node tools/codemap.mjs outline
  >    <file>`, `refs`, `callers`, `impact`, `tests` ([how](docs/code-map.md)). It answers from your checkout.
  >    Before you push you still run all the tests.

- Phase 2: `soft.mjs`, its tests, the six commands, `impact` and `tests` extended by the browser checks.
- Under "For Now" in each description: one line saying the tool is on `main` and how to call it.

## Not in this work

- No server and no MCP wrapper. A shell command works in both agents today. If the trial shows the tool is
  used, a wrapper over `query.mjs` is a small third step.
- No other repository. `3dcitydata` has seven script files and `3da-trailer-kit` a dozen: a search is enough.
- No Python, SQL or CSS. The SQL in `docs/supabase/` is reached through `storage` by name only.
- No committed index. It would be stale on every branch.
- No change to how the game is built, tested or deployed.

## The trial, after phase 1 is merged

For the next ten pieces of work, Claude and Codex each note in the pull request, in one line: which code map
commands they ran, and whether an answer was wrong or missing something. After ten, the owner has what is
needed to decide: keep it and build phase 2's remainder, change it, or take it out. A wrong answer found in
the trial becomes a case in the fixture.

## How long

Estimates, not measurements. Phase 1 is one Codex session of a few hours plus a review: about a day from
start to merged. Phase 2 is of the same size, a little less. The pass over identifiers and the id rules are
the part most likely to need a second round.
