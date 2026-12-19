Read [AGENTS.md](AGENTS.md) first: the rules for every agent on this repository, shared with Codex. Then the
**Now** block at the top of [DEVLOG.md](DEVLOG.md) as it is on `origin/main`.

@AGENTS.md

## For Claude sessions only

- Change the shared rules in `AGENTS.md`, not here.
- `HANDOFF.md` is where a Claude session leaves its engineering notes for the next one: a new entry at the top
  when a piece of work ends (what changed, why these numbers, what was tested, what stays open). Read its newest
  two or three entries whole and search the rest.
- A cloud session's container is thrown away: commit and push what should last.
- Several Claude sessions may be at work at once. Before you touch `main`, fetch and read **Now** again.
- Merging a Codex pull request: fetch, look at what came since the owner played it, test, and merge with the
  head's `sha` pinned. GitHub answers 409 when the branch moved meanwhile.
