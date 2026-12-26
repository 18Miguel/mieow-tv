# MiEOW TV

A native [Jellyfin](https://jellyfin.org) client for Samsung TVs, in TypeScript and React Native.

It is a personal project, made for one TV and tested only there: a 2024 Samsung S93D with Tizen 9. You can install it on yours, but other models may not work.

[See what it looks like](docs/screenshots.md).

## What it does

- **Browse**: Home with what to continue and what is new, film and series libraries to sort and filter, search, and details with cast and similar titles.
- **Watch**: audio, subtitle and quality choices, preview pictures while scrubbing, buttons to skip intros and credits, and the next episode after a countdown.
- **Discover**: see what is trending and request films or seasons through Seerr.
- **Read easily**: a font based on OpenDyslexic, three subtitle sizes, and the app in English or Portuguese.

## What it needs

- A Samsung TV with Tizen 9 or newer. For Tizen 6.0 to 8.0, you can [build your own](docs/installation.md#building-for-an-older-tv)
- A Jellyfin server with Quick Connect, the only way to sign in
- A Samsung account, and a computer or phone to install the app from

Discover, skip buttons and preview pictures need more on the server. Without it, the app leaves them out and the rest works as usual. [The server guide](docs/server.md) covers each one.

## Install it

1. [Set up the server](docs/server.md)
2. [Install the app on the TV](docs/installation.md#install-the-ready-made-package), with the ready-made package and Apps2Samsung

You can also [build it yourself](docs/installation.md#build-it-yourself).

## Limits

- The interface is drawn at 1080p. Video plays at its own resolution.
- Dolby Vision is not supported. Files with an HDR10, HLG or SDR fallback play in that instead, and the server converts the rest.
- DTS, TrueHD and FLAC audio in videos is converted by the server. The TV cannot decode DTS or TrueHD, and FLAC in a video is not on Samsung's supported list.
- It is built on [`@kromatv/react-native-tizen`](https://github.com/kromatv/react-native-tv/tree/main/packages/react-native-tizen), which is still an alpha.

## Development

You need Node.js and pnpm.

| Command | Does | Runs on |
|---|---|---|
| `pnpm test` | Runs the tests | anything |
| `pnpm typecheck` | Checks the types | anything |
| `pnpm lint` | Looks for likely mistakes with Oxlint | anything |
| `pnpm format` | Formats the code with Oxfmt | anything |
| `pnpm format:check` | Checks the format without changing files | anything |
| `pnpm bundle` | Bundles the JavaScript to `dist/` | anything |
| `pnpm run licences FILE` | Writes the licences of what the app contains to a file | anything |
| `pnpm icon` | Draws `assets/icon.png` again from the shapes in `src/shared/ui/brand-shapes.ts` | anything |
| `pnpm run doctor` | Lists what the native build still needs | anything |
| `pnpm run package` | Builds the `.tpk` | Linux or macOS |
| `pnpm tizen` | Builds, installs and starts it on the TV | Linux or macOS |

`src/` has four layers, and each imports only from those below it. [ADR 0004](docs/adr/0004-light-feature-sliced-design.md) says why.

- `src/app/`: the root, navigation, and what stays on screen while Home loads
- `src/screens/`: one folder per feature, with its screens, hooks and rules
- `src/widgets/`: what several screens share: titles, the nav bar, search parts
- `src/shared/`: buttons and text, focus, language, settings, and the Jellyfin and Seerr servers

[The coding standards](CODING_STANDARDS.md), [the glossary](GLOSSARY.md), [notes on the TV](docs/tizen.md) and [past decisions](docs/adr/) explain the rest.

Bug reports and pull requests are welcome, but this is a spare-time project, so there is no promise of support or a reply.

## Built with

MiEOW TV stands on other people's work. These are the main projects, and none of them is part of this one. Each release has a `licences.txt` with the licences of the libraries and fonts in the app.

**In the app**

| Project | Used for | Licence |
|---|---|---|
| [`@kromatv/react-native-tizen`](https://github.com/kromatv/react-native-tv/tree/main/packages/react-native-tizen) | Running React Native on Samsung TVs, and building and installing the app | MIT |
| [React Native tvOS](https://github.com/react-native-tvos/react-native-tvos) | The TV version of [React Native](https://github.com/facebook/react-native) | MIT |
| [Expo](https://github.com/expo/expo) | Video, pictures, fonts, files and blur | MIT |
| [react-native-svg](https://github.com/software-mansion/react-native-svg) | Icons and the logo | MIT |
| [Inter](https://github.com/rsms/inter) | The standard font | OFL 1.1 |
| [OpenDyslexic](https://opendyslexic.org) by Abbie Gonzalez | The font MiEOW Reading is modified from | OFL 1.1 |

**On the server**

These run on your server, not in the app. MiEOW TV only talks to them and contains none of their code.

| Project | Used for |
|---|---|
| [Jellyfin](https://github.com/jellyfin/jellyfin) | The media server itself |
| [Litefin plugin](https://github.com/MoazSalem/litefin-plugin) by MoazSalem | Reaching Seerr with the Jellyfin sign-in |
| [Seerr](https://github.com/seerr-team/seerr) | Discover and requests |
| [Intro Skipper](https://github.com/intro-skipper/intro-skipper) | Marking intros and credits to skip |

**To install it**

[Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung) signs the ready-made package and puts it on the TV. It is a separate program under the GPL 3.0, and none of its code is in the app.

[package.json](package.json) lists every package, including the development tools.

## Licence

The code is under the [MIT licence](LICENSE). The fonts keep their own, the SIL Open Font License: [Inter](assets/fonts/inter-licence.txt) and [MiEOW Reading](assets/fonts/mieow-reading-licence.txt), which is based on OpenDyslexic. The pictures are [not under the MIT licence](docs/screenshots.md#credits) either.

MiEOW TV is not affiliated with or endorsed by Jellyfin, Samsung, Seerr, Apps2Samsung or the plugins it works with.
