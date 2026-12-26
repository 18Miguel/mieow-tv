# How the TV differs from other React Native targets

The package's own reference is `node_modules/@kromatv/react-native-tizen/docs/`. Check there that an Expo module, prop or React Native API works on Tizen before using it.

## Focus

Tizen has no focus engine: `focusable` and `hasTVPreferredFocus` do nothing. The app has one of its own, in `src/shared/focus/`.

- A screen describes what can be focused as nested groups (row, column, grid) and passes them to `useFocus`, which moves the highlight, remembers the last place in each group and answers OK. Group names are unique within a layer.
- A row can say where focus enters it the first time (`startsAt`). `usePlaces` tells which of its items focus would return to, which is how a list opens already scrolled to it.
- Leave out what cannot be focused now, such as hidden buttons. Its place is kept for when it returns.
- A menu opens with `useLayer` and passes the same name to `useFocus` as `layer`. It holds focus until it closes.
- `useScreenStack` listens for Back: it closes the top layer, then the top screen. On a main screen neither is left, and `useMainFocus` takes over: from the content to the nav bar, then to Home, then the question before closing the app. Search has no nav bar, because its field takes that place, so `useSearchFocus` goes from the results to the field, then to the screen Search was opened from. A listener that has nothing to do returns `false`, so their order does not matter.
- **Main screens share one entry in the stack**, and `switchScreen` changes which one it shows. Their places are kept together, so each screen's content group needs a name of its own.
- **A main screen's group starts at its content**, and focus falls back to the nav bar while the content is empty, so a screen that failed to load never traps the viewer.
- `usePressHandler` is for keys that do not move focus, such as Play/Pause. It hears every key, even under an open layer.
- **A quick press can arrive as a long one.** The package decides after 300 ms on the thread that also seeks and draws, so a busy moment turns `right` into `longRight`. `usePressHandler` counts both as one press.
- **A held key sends nothing between its start and its release.** `useHeldKey` says which key is down, and whoever acts on holding runs a timer. Work out the distance from the time held, not from the number of ticks, so a busy moment does not slow it down.
- **Nothing under the launch cover hears the remote.** `RemoteProvider` in `app.tsx` turns off every hook above, so listen through them and not through React Native's own `useTVEventHandler` or `BackHandler`. The cover answers Back itself, or the TV would close the app.
- **Home reads its rows again when a callback it was given changes**, so what `app.tsx` passes down has to stay the same while the cover comes and goes, or a slow answer is thrown away.
- **Holding OK does something else only where `useFocus` gets `onHold`.** There, a press the TV reports as long waits for its release, and counts as held after 300 ms more. So a quick press mistaken for a long one still does what a short one does.

## Playback

- **Video sits on a hardware plane under the UI.** The package cuts a hole over the whole video view, and whatever the picture leaves uncovered shows the TV's home screen. Size video through layout: transforms and rounded corners do not reach the plane. Screenshots show it as transparent.
- **The video view uses `contentFit="fill"`** at the picture's own shape. `contain` can round the picture a pixel smaller than the hole and leave a bright line.
- **The picture can stop a few pixels short of the area it was given**, seen above and below a wide film on the S93D, though the hole and the plane get the same rectangle. So the black bars are drawn over the video and overlap its edges by 8 pixels.
- **Every seek freezes the picture and can report `loading` for a moment.** A seek runs on the thread that draws and hears the remote, and one that has started cannot be cancelled. So quick jumps move the timeline at once and seek once, when the presses stop, with a longer wait right after another seek. By default a seek lands on the keyframe at or before its target; exact seeks need both `seekTolerance` values at 0 and are untried here. So skipping a segment can land inside its last seconds, and until the viewer moves, `skip-segments.ts` treats those seconds as the segment's end.
- **Move things with `translateX` and the native animation driver**, not with `left` or `width`, which lay out the screen again on every step.
- **Stream tokens go in the URL.** The player drops every header except Cookie and User-Agent. Keep stream URLs out of logs.
- **Audio tracks match by position.** In direct play, the nth Jellyfin audio stream is the player's nth track.
- **Text subtitles are drawn by the app** from Jellyfin's JSON cues, because the player reads few formats. ASS loses its styling. Picture subtitles (PGS) are burned in by the server, so choosing one reopens the stream as a transcode. Ask for subtitle -1 when none should be burned in: otherwise the server may pick one.
- **The TV can draw subtitles instead**, when the viewer chooses so in Settings: only text tracks inside a file played as it is, as white text without the app's font or size. The TV names its tracks only by language, so they are matched to Jellyfin's by order, and only when both list as many. The app keeps drawing until the player reports the switch.
- **Jellyfin ignores a chosen audio or subtitle track unless the request names its media source** (`MediaSourceId`). A request without any choice returns the tracks the user's Jellyfin settings pick, so the first one sends none.
- **Each version of a film has its own segments and trickplay.** Jellyfin keeps them under the media source's id, which is also an item id, so ask with the id of the source being played, not the film's.
- **What a converted stream really contains is known only from `/Sessions`**: the stream's address lists the codecs the server may choose from. The address does carry the server's reasons (`TranscodeReasons`), except for burned-in subtitles, where it can carry none, so the app adds that reason itself.
- **Focusing the stats button hides the time left**, because its name appears in that place.
- **Surfaces over the video share `src/shared/ui/glass.ts`.** `glass` is for what sits on the dark shade behind the controls, and the shade grows to cover an open menu or card. `glassAlone` is the same look for what has no shade behind it: its colour is `glass` over the shade, worked out by hand.
- **Blur belongs outside the player.** `expo-blur` blurs what the app drew under it, which never includes the video. `src/shared/ui/glass-pill.tsx` has a `blurred` look for buttons over a picture, with `shaded` as its unblurred stand-in if moving between them stutters. The blur is made again only when something under it changes, so keep moving things from passing under a blurred button.
- **`expo-blur` paints white over what it blurs by default**, so white text over a bright backdrop fades. `glassBlur` in `glass.ts` is a dark tint, whose strength is `intensity` times the tint's own (0.9 for `systemThickMaterialDark`). `blurReductionFactor` keeps the blur itself as it was. `tests/contrast.test.ts` holds the resulting colours and the shades to 4.5 to 1.
- **The app cannot follow the TV's accessibility settings**: the package leaves out the Voice Guide and answers every setting as off. So only what stands for something still loading loops, the paw track and the placeholders, with slow fades, and no text is under 24 points (tvOS asks for at least 23), counted before MiEOW Reading's scale.
- **A quality is a size and a bitrate limit in the device profile.** Jellyfin uses the same `Width` and `Height` conditions to refuse the original file, to size the conversion and to stop itself copying the video unchanged (checked in the 10.11 source).
- **The default quality is applied by a second request.** The size of a video is known only from the first answer, and a quality that is not below that size means the file as it is. So a video above the default is asked for again, with the tracks the first answer picked (`first-stream.ts`). When the server cannot convert it, it plays as it is.
- **DTS, TrueHD and FLAC are transcoded.** Samsung rules out DTS on 2024 TVs and does not list TrueHD. It lists FLAC only as a music file, not in videos, where Jellyfin's own Tizen client avoids it because it plays with a delay. FLAC in a video is untried here. `src/shared/jellyfin/device-profile.ts` tells the server what the TV plays.
- **Dolby Vision is not supported.** Files with an HDR10, HLG or SDR fallback are sent as they are. Jellyfin calls the ones without a fallback `DOVI` (profile 5, and AV1 profile 10.0), and only those are converted.

## Trickplay

- **`expo-image` sends no headers here**, so the address of a sheet carries the token, like a stream's.
- **A new `source` hides the picture until it is decoded**, and `Image.prefetch` only downloads. So the next sheet is mounted ahead, invisible, and each sheet keeps its own `Image`.
- A sheet of 10 by 10 pictures at 320 pixels wide takes about 23 MB once decoded. Keep no more than two, and prefer the 320-pixel ones.

## Lists

- **Details is one column moved with `translateY`**, a row at a time (seasons, cast, similar titles), so the focus stays at one height. `row-scroll.ts` has the measures: a change to a row's or a button's height belongs there too. Only the rows near the focus are drawn.
- **Home moves its rows the same way**, in a window below the focused title's details. Its rows are kept above the screen stack, so coming back shows the last ones while they are read again.
- **A held key moves focus once unless the screen uses `useHeldMoves`**, which repeats the move on a timer. Home, Details, Discover and both searches use it along their rows, and Library and a person's titles in every direction. It counts ticks, not time held: after a busy moment, a list should go on from where it is instead of leaping.
- **A library is read 100 titles at a time**, and the next page is asked for ten lines before the end. What was read is kept above the screen stack. After coming back, each page is read again once it is on screen, and all of them when the server's list has changed (`shelf.ts`).
- **Changing how a library is sorted or filtered drops its shelf** and reads it again from the top. A page that arrives late for the earlier choice is thrown away (`withShelf`).
- **Jellyfin 10.11 counts a series as unwatched only when none of its episodes has been watched** (`isPlayed` in `BaseItemRepository.cs`), so a series that was started is missing from that filter. Several genres mean any of them.
- **Titles without a rating or a release date come first when that order is reversed**, because the server sorts missing values lowest.
- **Lists keep one screen ready on each side** (`windowSize` in `scrolling-row.tsx`). The default keeps ten, and a long series would decode every episode's picture.

## Typing

- **While a `TextInput` has the keyboard, every key goes to it first**, and one it uses never reaches the app. It uses OK, Back, and Left and Right inside the text. Up and Down take the keyboard away from it and go on to the app, so focus moves as usual.
- **A field keeps the caret when the on-screen keyboard closes**, and takes the next Back for itself. So both searches blur their field on `keyboardDidHide` (`use-searching.ts`), and `onEndEditing` then leaves the search if nothing was typed. The Back that closed the keyboard never reaches `BackHandler`, even after that blur. Confirmed on the S93D with 0.1.0-alpha.10. The server's address does not listen, so it keeps the caret, and OK opens its keyboard again.
- **Opening the keyboard takes the thread that draws**, so an animation at that moment is not seen. Search opens it when its field has finished taking the nav bar's place.
- **Search opens the keyboard by itself only while its field is empty**, so coming back to results does not cover them. Leaving Search empties it, so an empty field also means that the viewer has just come from the nav bar.
- **Jellyfin 10.11 puts the closest names first when it is given a `searchTerm`**, and ignores accents in names. Films and series are asked for apart, or many films would leave no room for series.

## Pictures

- **`expo-image` has no `contentPosition` here**: `contain` always centres. To line a logo up with the text, `title-logo.tsx` gives it the size `onLoad` reports.

- **A new backdrop is drawn over the last one**, which goes only when the new one has faded in: on its own, a new `source` would leave the screen black until it is decoded. Home also waits for focus to rest before changing it.
- **An episode has no backdrop or logo of its own.** Jellyfin names its series' ones in the `Parent…` fields, which `backdropUrl` and `logoUrl` fall back to.

## Saved progress

- **The player reports where it stopped while the next screen is already loading.** So the Jellyfin client holds reads of films and progress until what it is saving has been answered, or a screen would show the old position.
- **Jellyfin counts a video as watched from 90% by default, and the credits can start before that.** So going on to the next episode reports the current one as played to its end, or its series would offer to resume it.

## Resolution

- **The interface is 1920 by 1080, and the TV scales it to the panel. Video is not scaled with it**: it has a hardware plane of its own, which Samsung lists at 3840 by 2160. So a video view's size in the app says nothing about the video's resolution.
- **The S93D gives apps no 4K screen.** Samsung lists 1920 by 1080 for apps on all models. `resolution: "4k"` in `app.json` was tried: the package enlarges the window only when the TV's window manager reports a 3840 by 2160 screen, and it did not. The package's authors also tried a larger window and a 4K buffer on a 2024 Frame, and both were brought down to 1080p (`docs/reference/tizen-tv-platform.md`, section 7).

## Similar titles

- **Jellyfin picks similar titles at random** among those sharing a genre or tag, so the player asks once per title, and Details remembers which ones it got (`similar.ts`), or Back would return to a row without the title the viewer opened. For an episode it returns nothing: ask with the series' id.

## Seerr

- **A picture's address goes to the server, which may send the TV on to TMDB.** The Litefin plugin does so when image caching is off in Seerr (Settings, General). The TV follows it, so pictures show either way.
- **Seerr can list a title twice in one row**, and a list needs its keys to differ, so repeats are left out.
- **`ignoreAppLanguage` keeps names and descriptions in the language set in Seerr.** Without it the plugin follows the request's `Accept-Language`.

- **Seerr answers 202, a success, when it had no seasons left to add.** So a request counts as made only on another 2xx, and the reason is in `message`, as with a refusal.
- **A request that Radarr or Sonarr refused stays "processing" in its title**, and only the request itself says it failed. Lists do not carry requests, so there it reads as approved until its screen is opened.
- **Seerr drops seasons that have no episodes yet**, so they are not offered.
- **The list of requests has no names or pictures**, so each title is read by itself. The plugin answers an empty list when it fails.
- **A partly available series opens the request screen**, because Details could not offer its other seasons. A button there opens its Details. A viewer who may not request goes straight to Details.

- **Seerr searches films, series, people and collections at once**, 20 to a page. Three pages are read, or a word that many series share would hide the films.

## Language and font

- **The TV's language comes from `Intl`'s default locale**, which the package takes from the `LANG` the TV gives the app at start. Confirmed on the S93D: a new language applies at the next start.
- **`locales` in `app.json` decides which `Intl` data the package carries.** When formatting, always pass `Intl` a language: its default follows the TV, which may be set to a language the app does not speak.
- **Never format a unit, compact number or currency name with `Intl`.** They need plural rules, whose data for `en-GB` is filed under `en`; finding it takes `Intl.Locale`, which the TV lacks, so it throws there and works in Node. `tests/formats-on-tv.test.ts` loads the TV's `Intl`.
- **Text needs `src/shared/ui/text.tsx`**, not React Native's `Text`: React Native has no app-wide font. A `TextInput` takes its font from `glyphStyle` itself.
- **MiEOW Reading is drawn at 0.85 of the size a screen asks for, on lines as high as Inter's** (`font.ts`). At the same size its capitals are 17% taller, its text about 55% wider and its own line 1.82 times the size, against Inter's 1.21. Drawn smaller, it is still about a third wider, so leave room beside text.
- **The name given to `expo-font` must be the family name inside the font file.** The TV finds fonts by that name.
- **A font file must not hold colours (`COLR`, `CPAL`).** The TV then reads every letter as a colour picture and draws it as four squashed copies and noise. MiEOW Reading is OpenDyslexic v0.91.12 without those tables, with the accent of its regular "ó" moved from beside the letter to above it, and under another name, since the licence reserves the original one.
- **Ship a font as one variable file when there is one.** The package writes its weights out at first load. MiEOW Reading has only separate files, which must be loaded in one call, as faces of one family: a second call for the same name adds nothing. Letter spacing then knows only the last face, so the bold one goes last, for the sign-in code.

## JavaScript engine

- **Hermes here has no `toSorted`**, though Node does, so tests pass and the TV fails. Use `sort` on a fresh array. `reverse` stays allowed for the same reason.

## Dependencies

- Expo, React Native and the Tizen package move together. Before upgrading one, match all of them to the Tizen package's example app. Dependabot puts them in one pull request. Its checks never run the app: Expo 59 passed them beside a Tizen package that supports 58. So before merging any update to these, run the Release workflow by hand on the pull request's branch, install the package it makes on the TV and play a film.
- pnpm overrides live in `pnpm-workspace.yaml`, the only place pnpm 11+ reads them. They keep one React Native in the app, the TV fork. `nodeLinker: hoisted` is there because Metro and Babel expect a flat `node_modules`.
- The app id stays `org.mieow.tv`, so it installs beside the Litefin-based MiEOW app.

## The ready-made package

- **It needs Tizen 9, set by `platform` in `app.json`**, because no older version has been tried. The Tizen package itself reaches back to 6.0. `scripts/fetch-tizen-parts.sh` downloads the files of the same version, so change both together.
- **It is signed with a certificate made for that build and then thrown away**, used as both author and distributor. No TV accepts that, which is fine: Apps2Samsung and `rn-tizen install` both sign the package again for the TV they install it on. So no personal certificate is ever on GitHub.
- **The Tizen package puts its own licences in the `.tpk`, but not those of what the app adds**, so each release has `licences.txt` beside it. It lists what the bundle really contains, not everything installed.
- **Four of React Native's packages and `metro-runtime` come without a licence file.** They are Meta's, under the same MIT licence as `react-native`, so its text stands for them.
- **GitHub keeps a cache made for a tag to that tag alone.** For a quick build of a version, start the Release workflow by hand on `main` first: every tag can use what that leaves, until it goes unused for 7 days.
