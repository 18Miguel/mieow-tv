# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues in `18Miguel/mieow-tv`. The repository is public: leave out server addresses, account names, certificate details and paths from the user's PC.

## Conventions

Use the `gh` CLI when it is installed and signed in. Without it, read through the public API and hand every write to the user, as below.

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,labels`, with `--label` and `--state` filters.
- **Make an issue a sub-issue**: `gh issue create --parent <parent> ...`, or `gh issue edit <parent> --add-sub-issue <child>`.
- **Blocking**: `gh issue create --blocked-by <n>,<n> ...`, or `gh issue edit <child> --add-blocked-by <blocker>`. A ticket is unblocked when every blocker is closed.
- **Count open blockers**: `gh api repos/18Miguel/mieow-tv/issues/<n> --jq .issue_dependencies_summary.blocked_by`.
- **Comment**: `gh issue comment <number> --body "..."`.
- **Label**: `gh issue edit <number> --add-label "..."` or `--remove-label "..."`. See `triage-labels.md` for the names.
- **Close**: comment with the explanation, then `gh issue close <number>`.

## Without `gh`

- **Read**: `https://api.github.com/repos/18Miguel/mieow-tv/issues/<number>`, and `/comments` after it for the comments.
- **Create**: give the user a prefilled link, `https://github.com/18Miguel/mieow-tv/issues/new?title=...&labels=...&body=...`, with each value URL-encoded by a script. Keep it under 8,000 characters. The user submits it and replies with the issue's number.
- **Parents and blockers**: put `Part of #<parent>` and `Blocked by: #<n>, #<n>` at the top of the body. Publish blockers first, so that their numbers exist.
- **Comment, label or close**: give the user the text and the link to the issue.

## When a skill says "publish to the issue tracker"

Create a GitHub issue. A spec that makes a single ticket is published as that one issue. Drafts can sit in `.scratch/<feature-slug>/`, which Git ignores; once published, the issue is the version that counts.

## When a skill says "fetch the relevant ticket"

Read the issue and its comments. The user will normally pass its number or link.

## Wayfinding operations

Used by `/wayfinder`. The **map** is one issue with **child** issues as tickets.

- **Map**: an issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body.
- **Child ticket**: a sub-issue of the map, labelled `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`), with the question in the body.
- **Blocking**: as in the conventions above.
- **Frontier**: the map's open children with no open blocker and no assignee; first in map order wins.
- **Claim**: `gh issue edit <n> --add-assignee @me`, before any work.
- **Resolve**: comment with the answer, close the issue, then append a context pointer (gist + link) to the map's Decisions-so-far.
