# Setting up the server

MiEOW TV works with a plain Jellyfin server. Only Quick Connect is required. The rest adds features, and the app hides or simplifies whatever the server does not offer.

| Feature | Needs | Without it |
|---|---|---|
| Sign-in | [Quick Connect](#quick-connect) | The app cannot be used |
| Discover and requests | [Litefin plugin and Seerr](#discover-and-requests) | Discover is not in the nav bar |
| Skip buttons | [A plugin that marks segments](#skip-buttons) | No skip buttons. Everything else plays as usual |
| Pictures while scrubbing | [Trickplay](#pictures-while-scrubbing) | Only the time is shown |

## Quick Connect

Quick Connect is part of Jellyfin and is on by default. To check, open Jellyfin's Dashboard, then the general settings, and look for "Enable Quick Connect on this server".

To sign in:

1. Enter the server's address on the TV, such as `192.168.1.123:8096`. The TV shows a code.
2. On a phone or computer already signed in to Jellyfin, open your profile, then Quick Connect.
3. Enter the code. The TV signs in as that user.

The app has no password sign-in. [ADR 0003](adr/0003-quick-connect-sign-in.md) says why.

## Discover and requests

Discover shows what is trending, popular and upcoming in [Seerr](https://github.com/seerr-team/seerr), and lets you request titles. The app reaches Seerr through the [Litefin plugin](https://github.com/MoazSalem/litefin-plugin), so Seerr's API key stays on the server. [ADR 0001](adr/0001-seerr-through-the-litefin-server-plugin.md) says why.

1. In Jellyfin's Dashboard, open Plugins, then Repositories, and add:

   ```text
   https://raw.githubusercontent.com/MoazSalem/litefin-plugin/release/manifest.json
   ```

2. Install Litefin Plugin from the catalogue and restart Jellyfin.
3. In the plugin's settings, enter Seerr's address and API key.
4. In Seerr, import your Jellyfin users.

Discover stays hidden when the plugin is missing, when Seerr is not set up or does not answer, or when Seerr does not know the user. The rest of the app is unaffected.

## Skip buttons

The app shows a button to skip intros, recaps, previews, credits and adverts. It reads them from Jellyfin's own media segments, which arrived in Jellyfin 10.10. Jellyfin does not mark them by itself, so a plugin has to.

MiEOW TV is used and tested with [Intro Skipper](https://github.com/intro-skipper/intro-skipper). Check that its required Jellyfin version matches yours, then:

1. In Jellyfin's Dashboard, open Plugins, then Repositories, and add:

   ```text
   https://intro-skipper.org/manifest.json
   ```

2. Install Intro Skipper from the catalogue and restart Jellyfin.
3. Run its "Detect and Analyze Media Segments" task from Scheduled Tasks.

Any other plugin that adds [media segments to Jellyfin](https://jellyfin.org/docs/general/server/metadata/media-segments/) should work too, though none has been tested. Jellyfin's own Chapter Segments Provider, for example, makes them from chapter names.

Marked credits also tell the app when to offer the next episode. Without them, the offer comes by itself only when the episode ends. Until then, the button is among the controls.

## Pictures while scrubbing

Jellyfin makes these pictures itself and calls them trickplay images. They are set per library: in the Dashboard, edit a library and turn on "Enable trickplay image extraction". Making them takes time and disk space.
