# MiEOW TV

A native Jellyfin client for Samsung TVs, in TypeScript and React Native, on the
alpha package `@kromatv/react-native-tizen`. So far it has
Quick Connect sign-in, rows of films and series, their details, and a player.

| Command | Does | Runs on |
|---|---|---|
| `pnpm test` | Runs the tests | anything |
| `pnpm typecheck` | Checks the types | anything |
| `pnpm lint` | Looks for likely mistakes with Oxlint | anything |
| `pnpm format` | Formats the code with Oxfmt | anything |
| `pnpm format:check` | Checks the format without changing files | anything |
| `pnpm bundle` | Bundles the JavaScript to `dist/` | anything |
| `pnpm icon` | Draws `assets/icon.png` again from the shapes in `src/shared/ui/brand-shapes.ts` | anything |
| `pnpm run doctor` | Lists what the native build still needs | anything |
| `pnpm run package` | Builds the `.tpk` | Linux or macOS |
| `pnpm tizen` | Builds, installs and starts it on the TV | Linux or macOS |

To build it and put it on the TV, see [docs/tv-build.md](docs/tv-build.md).

`src/` has four layers, and each imports only from those below it. [ADR 0004](docs/adr/0004-light-feature-sliced-design.md) says why.

- `src/app/`: the root, navigation, and what stays on screen while Home loads
- `src/screens/`: one folder per feature, with its screens, hooks and rules
- `src/widgets/`: what several screens share: titles, the nav bar, search parts
- `src/shared/`: buttons and text, focus, language, settings, and the Jellyfin and Seerr servers
