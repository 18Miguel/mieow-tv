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
| `pnpm icon` | Draws `assets/icon.png` again from the shapes in `src/ui/brand-shapes.ts` | anything |
| `pnpm run doctor` | Lists what the native build still needs | anything |
| `pnpm run package` | Builds the `.tpk` | Linux or macOS |
| `pnpm tizen` | Builds, installs and starts it on the TV | Linux or macOS |

To build it and put it on the TV, see [docs/tv-build.md](docs/tv-build.md).

- `src/jellyfin/`: the server's API, what the TV can play, subtitles
- `src/language/`: the app's text in both languages, dates, numbers and lengths
- `src/player/`: how a video is placed on screen
- `src/home/`: what the first screen shows and plays
- `src/details/`: what the screen about one title is made of
- `src/screens/`: sign-in, home, details, player
