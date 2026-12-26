# Coding standards

Clean Code and SOLID, as they apply here.

## Modules

- **One reason to change.** A screen composes; it does not calculate, call the server or manage a player's lifetime. Those live in their own modules, named after what they do.
- **Rules are plain functions.** A decision that needs no screen (where the picture goes, where focus moves) goes in a file with no React or React Native import, so Node can test it.
- **Dependencies point inwards.** Screens import rules and the Jellyfin module, never the reverse. Only `src/shared/jellyfin/` knows Jellyfin's routes and its answers' odd cases.
- **Import downwards.** `src/` has four layers: `app`, `screens`, `widgets`, `shared`. A file imports only from the layers below its own. Screen folders never import each other, and of the widgets only `search-parts` imports others. Lint checks this; [ADR 0004](docs/adr/0004-light-feature-sliced-design.md) says why.
- **Import by folder.** `@/` is `src/`: use it for another folder, and `./` within the same one.
- **Exports go at the bottom.** One `export { }` ends the file, followed by `export default` when there is one. Nothing is exported where it is declared.
- **Ask for what you use.** Props and parameters take the narrowest type that works: a size, not the whole media stream.
- **Extend by adding.** A new kind of control, segment or main screen is a new entry or module, not another branch in a growing `if`.
- **Abstract on the second case.** An interface with one implementation, or an option nobody passes, waits until it is needed.

## Functions and names

- A function does one thing at one level of detail. A step that would need explaining becomes a function with a name.
- Names come from `GLOSSARY.md` and say what a thing is for.
- Values that can be missing are `null` or `undefined` in the type and handled where they enter, so inner code takes only valid ones.
- Class members that only the class uses are `private`, not `#`.
- **No comments**, in code, scripts or config. Names and small functions carry the meaning; a reason that code cannot show, such as a TV quirk, goes in `docs/tizen.md` or an ADR.

## Tests

- Test at three seams: a fake `fetch` under the Jellyfin client, plain functions for rules, and a fake player with a mocked clock under what decides when to seek or report.
- The test's name states what the viewer or the server would notice. Expected values are worked out by hand.
