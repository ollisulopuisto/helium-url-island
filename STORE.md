# Chrome Web Store Submission Guide — URL Island

Ready-to-paste copy, privacy disclosures, and upload checklist for the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole).

---

## 1. Package & Assets Checklist

| Asset | File | Spec |
|-------|------|------|
| **Release Archive** | `dist/url-island-<version>.zip` (run `./scripts/pack.mjs`) | Runtime-only MV3 zip (`manifest.json`, `content.js`, `popup.*`, `icons/*`) |
| **Store Icon** | `icons/icon128.png` | `128×128` PNG |
| **Screenshot 1** | `store-assets/screenshot-1-adaptive-pill.png` | `1280×800` 24-bit PNG (no alpha) |
| **Screenshot 2** | `store-assets/screenshot-2-hover-and-edit.png` | `1280×800` 24-bit PNG (no alpha) |
| **Small Promo Tile** | `store-assets/promo-tile-440x280.png` | `440×280` 24-bit PNG (no alpha) |

---

## 2. Store Listing Copy

### Title
```text
URL Island
```

### Summary (Manifest Description — <= 132 chars)
```text
Minimal floating URL pill for frameless browsing.
```

### Detailed Description
```text
URL Island brings a minimal floating address pill to frameless and minimal Chromium browsers (such as Helium, Arc, Brave, or Chrome in fullscreen/app mode).

Instead of sacrificing vertical screen space to a permanent browser toolbar, URL Island pins a lightweight frosted-glass capsule at the top or bottom center of the page so you always know where you are—and can jump anywhere in a keystroke.

KEY FEATURES
• Adaptive Frosted Glass — Automatically samples the backdrop beneath the pill on load, navigation, and scroll to switch between crisp light glass and smoky dark glass.
• Connection Security Indicator — Subtle emerald dot for HTTPS pages and amber dot for unencrypted HTTP pages.
• Flexible Display & Placement — Choose whether the resting pill shows just the clean domain or the full URL path, and pin it to either the top or bottom edge of the viewport.
• Hover to Expand, Copy & Hide — Hovering smoothly expands the pill to show the full path, query string, and hash alongside one-click Copy and Hide buttons (fading the pill out momentarily until your next scroll or click).
• Quick Navigation & Search — Click the pill or press Option+U (Alt+U) to edit the current URL, enter a new domain, or run a DuckDuckGo search.
• Zero-Obstruction Click-Through — Hold Option (Alt) at any time to ghost the pill and click straight through to navigation links or banners underneath.
• SPA & Fullscreen Aware — Follows in-page (single-page app) navigations automatically, and hides during HTML5 fullscreen video playback.
• Isolated & Private — Renders inside a closed Shadow DOM so page styles never leak. Uses Chrome storage solely for your display preference and never transmits any data.
```

### Category & Language
- **Category**: `Productivity` → `Workflow & Planning` (or `Tools`)
- **Language**: `English`

---

## 3. Privacy Practices Tab

### Single Purpose Description
```text
Displays a minimal floating URL pill on web pages so users in frameless or fullscreen browser windows can view, copy, and navigate URLs.
```

### `storage` Permission Justification
```text
Stores the user's UI preferences (resting display mode: Domain only vs. Full URL, and pill position: Top vs. Bottom) in chrome.storage.sync so they persist across tabs and browser sessions.
```

### Host Permission Justification (`http://*/*`, `https://*/*`)
```text
URL Island renders its floating in-page URL pill directly inside the top frame of visited HTTP and HTTPS web pages via a content script. Host access across http://*/* and https://*/* is required solely so the pill appears consistently while browsing any website. All URL reading, backdrop contrast sampling, and navigation occur 100% locally in the user's browser; no browsing history or user data is ever collected, stored, or transmitted externally.
```

### Data Usage & Privacy Disclosures
- **Are you collecting user data?** → Select **No, I am not collecting user data.**
- **Certifications**:
  - [x] I do not sell or transfer user data to third parties, outside of the approved use cases.
  - [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
  - [x] I do not use or transfer user data to determine creditworthiness or for lending purposes.
- **Remote Code**: Select **No, I am not using Remote code.** (All JavaScript is bundled in `content.js`.)

---

## 4. Release Workflow

```sh
# 1. Bump CalVer in manifest.json (if releasing a new version)
./scripts/calver.mjs

# 2. Run unit & CWS asset validation tests
node --test

# 3. Build clean Chrome Web Store zip in dist/
./scripts/pack.mjs
```
