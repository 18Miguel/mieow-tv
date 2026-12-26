# Reach Seerr through the Litefin server plugin

Discover needs Seerr, whose own Jellyfin sign-in takes a username and password. We use the existing [Litefin server plugin](https://github.com/MoazSalem/litefin-plugin) as the way in: it accepts the Jellyfin session the app already has, keeps Seerr's API key on the server and makes each request as the matching Seerr user. MiEOW still shares no code with Litefin; it only calls the plugin over HTTP.

## Considered Options

- **Our own server plugin**: the same routes to write in C#, plus a release for every Jellyfin version that breaks plugins. Worth it only if the Litefin plugin is abandoned.
- **Calling Seerr directly**: a password typed with a remote, and a second session to keep alive.

## Consequences

- Discover is hidden on a server without the plugin, or for a user Seerr does not know.
- All Seerr calls stay in one module, so another plugin could replace this one.
