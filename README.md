# dsh-ui-wallpaper

English | [中文](README.zh.md)

Wallpaper plugin: a personalization layer that puts a user-picked local image, GIF, or video behind the Web GUI, turns the application surfaces translucent, and exposes a Wallpaper page in Settings.

The skin composes three contributions, all owned by this package:

- **Token layer** — `ctx.theme.overrideTokens()` stacks a 60% translucency mix over `--dsw-alias-bg-base` and `--dsw-specific-sidebar-fill` for both palettes. The fold is per-token and per-color-scheme, so the user's light/dark preference stays untouched and uninstalling the plugin restores the original opaque tokens.
- **Frame layer** — a `shell.overlay` entry portals a fixed, click-through media surface to `document.body` with a negative z-index, so the app paints above it while the translucent column tokens let it show through. Images and GIFs support tile, fill, fit, and stretch; videos support fill, fit, and stretch (tile falls back to fill).
- **Host routes** — `POST /dsh-wallpaper/media` stores the picked file under `$DSH_HOME/wallpaper` with an atomic replace, and `GET /dsh-wallpaper/media` serves it back with a nosniff content type. Routes sit behind the browser trust fence (loopback plus `trustedHosts` config); accepted formats are the shared MIME whitelist in `src/model/wallpaper.ts`.

The Settings page has a live preview, the four layout modes, a local-file picker (`image/*` plus mp4/webm/ogg video), and disable/restore actions. The durable preference is a `dsh.wallpaper` store; only the URL and mode are persisted, so the media bytes live on disk rather than in localStorage. The shipped default remains `/eva.jpg` (the shell static asset `apps/web/public/eva.jpg`) with the fill mode.

Two layout companions keep the tint single-layered: the AppFrame paints no background (body owns the base color) and the SidebarRoot content paints transparent (the layout column paints the fill). Without this skin both look exactly as before; with it, the wallpaper shows through each column once instead of through a compounding double tint.

Content cards, code blocks, inputs, and other raised surfaces keep their own fills, so text stays readable over the media.

## Install

This package is a dsh **bundle**: its `dsh.bundle` manifest inserts the `ui-wallpaper` row into any profile that lists the package, and its `dsh.client` manifest plus `lib/client.js` carry the browser half for the Web GUI.

- **From git** — `dsh plugin --profile <name> add github:<you>/<repo>`. The `prepare` script builds `lib/` from `src/` after the install and is self-contained: it assumes no monorepo checkout. pnpm ≥10 refuses git-dependency build scripts until allowed — copy the package key it prints into the profile's `pnpm-workspace.yaml` `allowBuilds` block and re-run the `add`.
- **From npm** — publish with `pnpm publish` (runs `prepare`, shipping the prebuilt `lib/`), then `dsh plugin add dsh-ui-wallpaper`.

Inside a deepseek-harness source checkout the same plugin lives at `packages/client/ui-wallpaper`; there, the client half additionally needs the web-app bundle dependency and a client-bundle rebuild, then a server restart and a page refresh.

## Model Experience

None, as the plugin changes browser presentation only and registers no prompt, tool, schema, session event, or provider request.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

- **Upload bound** — the host route accepts at most `maxBytes` (default 64 MiB). Larger videos need a `maxBytes` override in the mounting patch layer's `config`.
- **Video tiling** — videos render with `object-fit`, so tile is not offered and an old tiled preference resolves to fill.
- **Boot flash** — the shell boot page renders before plugin bundles load, so a plain background precedes the wallpaper on first paint.
- **Uninstall is composition-level** — `dsh plugin --profile <name> remove dsh-ui-wallpaper` removes both the dependency and the inserted layer; there is no runtime toggle. A row inserted by a user-installed bundle does not yet appear under the Custom plugins tab (that classification currently recognizes user patch layers only).
