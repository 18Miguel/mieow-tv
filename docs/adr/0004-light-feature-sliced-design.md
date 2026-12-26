# Light Feature-Sliced Design

The screens sat in a folder of their own, away from the features they compose, and nothing checked which way imports went. We organise `src/` as a light form of [Feature-Sliced Design](https://feature-sliced.design/): four layers, where code imports only from the layers below its own.

- `app`: the root, navigation, what is kept between screens, and the launch cover.
- `screens`: one folder per feature, holding its screens, hooks and rules. These folders never import each other.
- `widgets`: what several screens share and which knows about titles or navigation. Only the search parts import other widgets: the nav bar and the titles.
- `shared`: the interface kit, focus, language, settings, and the Jellyfin and Seerr modules.

We leave three parts of Feature-Sliced Design out on purpose:

- **The `pages` name.** The layer is called `screens`, the word the glossary and React Native use.
- **An `index.ts` in each folder.** The tests import plain rule files in Node, and an index that also exported a screen would load React Native there.
- **Segments (`ui`, `model`, `api`).** File names already tell components, hooks and rules apart, and the glossary uses "segment" for a stretch of a video.

## Considered Options

- **Feature folders with only an import rule**: less to move, but the convention would be entirely our own.
- **Full Feature-Sliced Design**: the `features` and `entities` layers would spread one screen over several places. Add one when something needs it.
- **Domain types in place of Jellyfin's `MediaItem`**: the purer design, but it reaches 55 files, for the only media server the app supports.

## Consequences

- Nothing marks which files of a folder are meant for others to import.
- Expo Router looks for its routes in `src/app`, so adopting it would mean renaming that layer.
