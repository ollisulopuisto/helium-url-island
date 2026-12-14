# URL Island

Minimal floating URL pill for frameless browsing in Helium and other Chromium-based browsers.

## Features

- **Minimal Floating Pill** — Frosted-glass pill pinned to the **Top** or **Bottom** center of the viewport, with one-click options to display **Domain only** or **Full URL** at rest (via the toolbar icon popup or Extension Options).
- **Adaptive Light/Dark Contrast** — Samples the backdrop directly beneath the pill on load, navigation, and scroll to switch between crisp light and smoky dark glass styles.
- **Security Status Dot** — Green indicator for `https:` connections and amber indicator for insecure (`http:`) pages.
- **Hover to Expand, Copy & Hide** — Hovering widens the pill and reveals one-click **Copy** and **Hide** buttons (**Hide** fades the pill out completely so you can see or click beneath it, restoring automatically on scroll or click).
- **Option-Hold Click-Through** — Hold `Option` (`Alt`) to dim the pill and click straight through to page links or banners underneath.
- **Inline Navigation & Search** — Click the pill or press `Option+U` (`Alt+U`) to type a URL or search query (non-URL inputs search via DuckDuckGo).
- **SPA & Fullscreen Aware** — Follows same-document navigations (pushState, replaceState, popstate, hash) via the Navigation API, and hides during HTML5 fullscreen video playback.
- **Shadow DOM Isolation** — Renders inside a closed Shadow DOM (`all_frames: false`) so page styles cannot leak in or out.

## Installation

1. Open your Chromium-based browser (e.g. **Helium**, Chrome, Brave, Arc) and navigate to `chrome://extensions`.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select this repository directory (`helium-url-island`).

## Controls & Shortcuts

| Action | Trigger |
|--------|---------|
| Expand URL & show Copy / Hide buttons | Hover over the pill |
| Copy current URL to clipboard | Click **Copy** on hover |
| Hide pill momentarily (restores on scroll or click) | Click **Hide** on hover |
| Click through to elements under pill | Hold `Option` (`Alt`) |
| Open URL / search input | Click the pill or press `Option+U` (`Alt+U`) |
| Navigate or search | Press `Enter` while editing |
| Cancel editing | Press `Escape`, press `Option+U`, or click outside |

## Versioning (CalVer)

This project uses Calendar Versioning (`YYYY.0M.0D[.MICRO]`):

- `version_name`: Zero-padded display date (e.g. `2027.01.05` or `2026.12.13.1`).
- `version`: Chromium-compliant integer segments without leading zeros (e.g. `2027.1.5` or `2026.12.13.1`).

Bump the version in `manifest.json` (auto-increments `.MICRO` on same-day releases):

```sh
./scripts/calver.mjs
```

Run tests:

```sh
node --test
```

Build a clean Chrome Web Store `.zip` in `dist/`:

```sh
./scripts/pack.mjs
```

See [STORE.md](./STORE.md) for Chrome Web Store listing copy, screenshots, and privacy tab justifications.

## Project Structure

- `manifest.json` — Chrome Extension Manifest V3 configuration (`storage` permission, popup/options UI, and `document_start` content script).
- `content.js` — Closed Shadow DOM UI, adaptive contrast sampling, live `displayMode` and `position` sync, URL synchronization, clipboard copy, click-through & shortcut handlers, and navigation logic.
- `popup.html` / `popup.js` — Toolbar popup and Extension Options toggles (`Domain only` vs `Full URL`, and `Top` vs `Bottom` pill position).
- `icons/` — `16×16`, `32×32`, `48×48`, and `128×128` extension PNG icons.
- `store-assets/` — Vector icon source (`icon.svg`), `1280×800` CWS screenshots, and `440×280` promo tile.
- `STORE.md` — Ready-to-paste Chrome Web Store listing text and host-permission justifications.
- `scripts/calver.mjs` — Zero-dependency CalVer version bumper for `manifest.json`.
- `scripts/pack.mjs` — Builds a clean runtime-only `.zip` archive in `dist/` for Chrome Web Store upload.
- `scripts/render-store-assets.mjs` — Renders 24-bit RGB CWS screenshots and promo tile from SVG.
- `tests/` — Unit, manifest, and CWS packaging validation tests (`node:test`).

## License

Released under the [MIT License](./LICENSE).
