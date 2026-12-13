# URL Island

Minimal floating Dynamic Island–style URL pill for frameless browsing in Helium and other Chromium-based browsers.

## Features

- **Minimal Floating Pill** — Frosted-glass pill pinned to the top center of the viewport showing the clean hostname (`www.` stripped).
- **Security Status Dot** — Green indicator for `https:` connections and amber indicator for insecure (`http:`) pages.
- **Hover to Expand & Copy** — Hovering reveals the full path and query string alongside a one-click **Copy** button.
- **Inline Navigation & Search** — Click the pill or press `Option+U` (`Alt+U`) to type a URL or search query (non-URL inputs search via DuckDuckGo).
- **SPA & Fullscreen Aware** — Automatically syncs across `pushState`, `replaceState`, `popstate`, and `hashchange` navigations, and hides during HTML5 fullscreen video playback.
- **Shadow DOM Isolation** — Renders inside a closed Shadow DOM (`all_frames: false`) so page styles cannot leak in or out.

## Installation

1. Open your Chromium-based browser (e.g. **Helium**, Chrome, Brave, Arc) and navigate to `chrome://extensions`.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select this repository directory (`helium-url-island`).

## Controls & Shortcuts

| Action | Trigger |
|--------|---------|
| Reveal full URL & Copy button | Hover over the pill |
| Copy current URL to clipboard | Click **Copy** on hover |
| Open URL / search input | Click the pill or press `Option+U` (`Alt+U`) |
| Navigate or search | Press `Enter` while editing |
| Cancel editing | Press `Escape`, press `Option+U`, or click outside |

## Project Structure

- `manifest.json` — Chrome Extension Manifest V3 configuration (`document_start` content script on `http://*/*` and `https://*/*`).
- `content.js` — Closed Shadow DOM UI, URL synchronization, clipboard copy, keyboard shortcut handler, and navigation logic.
