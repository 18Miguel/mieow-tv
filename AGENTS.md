# MiEOW TV

A native Jellyfin client for one Samsung TV (2024, Tizen 9), in TypeScript on React Native. The code began as a proof of concept: reshape it to the standards as tickets reach it, rather than copying its patterns.

## Done

`pnpm format` has run, and `pnpm test`, `pnpm typecheck`, `pnpm lint` and `pnpm bundle` pass, with no new lint warnings. Playback, focus and layout are proven only on the TV: report them as "untested on the TV" until the user has seen them there.

## Read when

- Writing or reviewing code: [CODING_STANDARDS.md](CODING_STANDARDS.md)
- Touching playback, focus, remote keys, native modules or dependency versions: [docs/tizen.md](docs/tizen.md)
- Building the `.tpk`, installing it, certificates, or a new machine: [docs/installation.md](docs/installation.md). The user types certificate passwords, in their own terminal.
- Naming anything: [GLOSSARY.md](GLOSSARY.md)
- Questioning a past choice: [docs/adr/](docs/adr/)

## Agent skills

Work runs on the `mattpocock-skills` plugin. The user types the skills marked *; suggest them at the right moment.

- New idea: `/grill-with-docs`*, `/to-spec`*, `/to-tickets`*
- One ticket: `/implement`*, in a fresh session. It drives `/tdd` and ends with `/code-review`.
- Something broken: `/diagnosing-bugs`
- Unsure which: `/ask-matt`

### Issue tracker

GitHub Issues on `18Miguel/mieow-tv`, which is public. `.scratch/`, which Git ignores, holds only drafts. See `docs/agents/issue-tracker.md`.

### Triage labels

The default names. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context. See `docs/agents/domain.md`.
