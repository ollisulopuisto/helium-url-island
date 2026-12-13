#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetsDir = path.join(rootDir, "store-assets");
fs.mkdirSync(assetsDir, { recursive: true });

const FONT = '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';

const screenshot1Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#11131c"/>
      <stop offset="100%" stop-color="#0a0b10"/>
    </linearGradient>
    <radialGradient id="glowL" cx="28%" cy="32%" r="50%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#0a0b10" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowR" cx="72%" cy="35%" r="50%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#0a0b10" stop-opacity="0"/>
    </radialGradient>
    <filter id="cardShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="18" stdDeviation="20" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
    <filter id="pillLightShadow" x="-15%" y="-30%" width="130%" height="180%">
      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#000000" flood-opacity="0.09"/>
    </filter>
    <filter id="pillDarkShadow" x="-15%" y="-30%" width="130%" height="180%">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-color="#000000" flood-opacity="0.42"/>
    </filter>
  </defs>

  <rect width="1280" height="800" fill="url(#bg)"/>
  <rect width="1280" height="800" fill="url(#glowL)"/>
  <rect width="1280" height="800" fill="url(#glowR)"/>

  <!-- Header -->
  <text x="640" y="76" text-anchor="middle" font-family='${FONT}' font-size="38" font-weight="700" fill="#ffffff" letter-spacing="-0.8">URL Island for Frameless Browsing</text>
  <text x="640" y="112" text-anchor="middle" font-family='${FONT}' font-size="18" font-weight="400" fill="#9ca3af">Floating Dynamic Island URL pill that adapts automatically to light and dark pages</text>

  <!-- Left Card: Light Backdrop Frameless Window -->
  <g filter="url(#cardShadow)">
    <rect x="64" y="156" width="556" height="520" rx="18" fill="#f9fafb" stroke="#e5e7eb" stroke-width="1.5"/>
  </g>
  <!-- Traffic lights subtle -->
  <circle cx="90" cy="180" r="5" fill="#e5e7eb"/>
  <circle cx="106" cy="180" r="5" fill="#e5e7eb"/>
  <circle cx="122" cy="180" r="5" fill="#e5e7eb"/>

  <!-- Floating Light Glass Pill -->
  <g filter="url(#pillLightShadow)">
    <rect x="202" y="166" width="280" height="28" rx="14" fill="#ffffff" fill-opacity="0.82" stroke="#111827" stroke-opacity="0.12" stroke-width="1"/>
  </g>
  <circle cx="218" cy="180" r="3.5" fill="#10b981"/>
  <text x="229" y="184.5" font-family='${FONT}' font-size="12.5" font-weight="600" fill="#111827">docs.helium.computer</text>
  <text x="357" y="184.5" font-family='${FONT}' font-size="12.5" font-weight="400" fill="#6b7280">/frameless-ui</text>

  <!-- Simulated Light Editorial Page Content -->
  <rect x="108" y="236" width="110" height="10" rx="5" fill="#10b981" fill-opacity="0.22"/>
  <rect x="108" y="262" width="360" height="22" rx="6" fill="#111827" fill-opacity="0.88"/>
  <rect x="108" y="296" width="280" height="22" rx="6" fill="#111827" fill-opacity="0.88"/>
  <rect x="108" y="342" width="468" height="11" rx="5.5" fill="#6b7280" fill-opacity="0.28"/>
  <rect x="108" y="364" width="440" height="11" rx="5.5" fill="#6b7280" fill-opacity="0.28"/>
  <rect x="108" y="386" width="410" height="11" rx="5.5" fill="#6b7280" fill-opacity="0.28"/>
  <rect x="108" y="428" width="468" height="168" rx="12" fill="#f3f4f6" stroke="#e5e7eb" stroke-width="1"/>
  <rect x="132" y="454" width="180" height="12" rx="6" fill="#374151" fill-opacity="0.45"/>
  <rect x="132" y="480" width="390" height="10" rx="5" fill="#9ca3af" fill-opacity="0.45"/>
  <rect x="132" y="502" width="350" height="10" rx="5" fill="#9ca3af" fill-opacity="0.45"/>
  <rect x="132" y="524" width="410" height="10" rx="5" fill="#9ca3af" fill-opacity="0.45"/>
  <text x="342" y="646" text-anchor="middle" font-family='${FONT}' font-size="13" font-weight="600" fill="#4b5563">ON LIGHT PAGES — AIRY FROSTED GLASS &amp; CRISP DARK TEXT</text>

  <!-- Right Card: Dark Backdrop Frameless Window -->
  <g filter="url(#cardShadow)">
    <rect x="660" y="156" width="556" height="520" rx="18" fill="#13151f" stroke="#2a2e3f" stroke-width="1.5"/>
  </g>
  <circle cx="686" cy="180" r="5" fill="#2a2e3f"/>
  <circle cx="702" cy="180" r="5" fill="#2a2e3f"/>
  <circle cx="718" cy="180" r="5" fill="#2a2e3f"/>

  <!-- Floating Dark Glass Pill -->
  <g filter="url(#pillDarkShadow)">
    <rect x="790" y="166" width="296" height="28" rx="14" fill="#1c1e29" fill-opacity="0.86" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1"/>
  </g>
  <circle cx="806" cy="180" r="3.5" fill="#10b981"/>
  <text x="817" y="184.5" font-family='${FONT}' font-size="12.5" font-weight="600" fill="#f9fafb">github.com</text>
  <text x="883" y="184.5" font-family='${FONT}' font-size="12.5" font-weight="400" fill="#9ca3af">/helium-browser/url-island</text>

  <!-- Simulated Dark Web App Content -->
  <rect x="704" y="236" width="124" height="10" rx="5" fill="#10b981" fill-opacity="0.3"/>
  <rect x="704" y="262" width="380" height="22" rx="6" fill="#f3f4f6" fill-opacity="0.9"/>
  <rect x="704" y="296" width="250" height="22" rx="6" fill="#f3f4f6" fill-opacity="0.9"/>
  <rect x="704" y="342" width="468" height="11" rx="5.5" fill="#9ca3af" fill-opacity="0.22"/>
  <rect x="704" y="364" width="436" height="11" rx="5.5" fill="#9ca3af" fill-opacity="0.22"/>
  <rect x="704" y="386" width="452" height="11" rx="5.5" fill="#9ca3af" fill-opacity="0.22"/>
  <rect x="704" y="428" width="468" height="168" rx="12" fill="#1a1d2b" stroke="#2a2e3f" stroke-width="1"/>
  <rect x="728" y="454" width="196" height="12" rx="6" fill="#e5e7eb" fill-opacity="0.5"/>
  <rect x="728" y="480" width="400" height="10" rx="5" fill="#9ca3af" fill-opacity="0.25"/>
  <rect x="728" y="502" width="360" height="10" rx="5" fill="#9ca3af" fill-opacity="0.25"/>
  <rect x="728" y="524" width="415" height="10" rx="5" fill="#9ca3af" fill-opacity="0.25"/>
  <text x="938" y="646" text-anchor="middle" font-family='${FONT}' font-size="13" font-weight="600" fill="#9ca3af">ON DARK PAGES — SMOKY GLASS &amp; LUMINOUS TEXT</text>

  <!-- Bottom Feature Bar -->
  <rect x="170" y="714" width="940" height="44" rx="22" fill="#181b26" stroke="#2c3144" stroke-width="1"/>
  <text x="640" y="741" text-anchor="middle" font-family='${FONT}' font-size="14" font-weight="500" fill="#d1d5db">Adaptive Contrast   •   HTTPS Status Dot   •   SPA &amp; Fullscreen Aware   •   Zero Permissions &amp; 100% Local</text>
</svg>`;

const screenshot2Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800" width="1280" height="800">
  <defs>
    <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#11131c"/>
      <stop offset="100%" stop-color="#090a0f"/>
    </linearGradient>
    <radialGradient id="spot" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#090a0f" stop-opacity="0"/>
    </radialGradient>
    <filter id="boxShadow" x="-10%" y="-15%" width="120%" height="140%">
      <feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#000000" flood-opacity="0.52"/>
    </filter>
  </defs>

  <rect width="1280" height="800" fill="url(#bg2)"/>
  <rect width="1280" height="800" fill="url(#spot)"/>

  <text x="640" y="76" text-anchor="middle" font-family='${FONT}' font-size="38" font-weight="700" fill="#ffffff" letter-spacing="-0.8">Hover to Copy. Click or Press Option+U to Navigate.</text>
  <text x="640" y="112" text-anchor="middle" font-family='${FONT}' font-size="18" font-weight="400" fill="#9ca3af">Expands smoothly when you need it — stays out of your way when you don’t</text>

  <!-- State 1: Hover to Expand & Copy -->
  <g filter="url(#boxShadow)">
    <rect x="110" y="156" width="1060" height="176" rx="18" fill="#151824" stroke="#282d3f" stroke-width="1.5"/>
  </g>
  <text x="150" y="196" font-family='${FONT}' font-size="13" font-weight="700" fill="#34d399" letter-spacing="0.8">1. HOVER TO EXPAND &amp; ONE-CLICK COPY</text>
  <text x="150" y="220" font-family='${FONT}' font-size="14.5" fill="#9ca3af">Reveals the full path, query string, and hash with an instant clipboard button</text>

  <!-- Expanded Hover Pill -->
  <rect x="250" y="248" width="780" height="52" rx="26" fill="#111218" stroke="#ffffff" stroke-opacity="0.28" stroke-width="1.5"/>
  <circle cx="278" cy="274" r="5" fill="#10b981"/>
  <text x="296" y="280" font-family='${FONT}' font-size="18" font-weight="600" fill="#ffffff">linear.app</text>
  <text x="377" y="280" font-family='${FONT}' font-size="18" font-weight="400" fill="#9ca3af">/helium/issue/HEL-104/dynamic-island-address-bar</text>
  <rect x="942" y="259" width="72" height="30" rx="15" fill="#ffffff" fill-opacity="0.18"/>
  <text x="978" y="279" text-anchor="middle" font-family='${FONT}' font-size="14" font-weight="600" fill="#ffffff">Copy</text>

  <!-- State 2: Edit / Navigate / Search -->
  <g filter="url(#boxShadow)">
    <rect x="110" y="360" width="1060" height="176" rx="18" fill="#151824" stroke="#282d3f" stroke-width="1.5"/>
  </g>
  <text x="150" y="400" font-family='${FONT}' font-size="13" font-weight="700" fill="#38bdf8" letter-spacing="0.8">2. CLICK OR PRESS OPTION+U TO GO ANYWHERE</text>
  <text x="150" y="424" font-family='${FONT}' font-size="14.5" fill="#9ca3af">Enter any domain or URL directly — or type a search query to jump via DuckDuckGo</text>

  <!-- Expanded Editing Pill -->
  <rect x="250" y="452" width="780" height="52" rx="26" fill="#111218" stroke="#38bdf8" stroke-opacity="0.55" stroke-width="1.5"/>
  <circle cx="278" cy="478" r="5" fill="#10b981"/>
  <rect x="294" y="462" width="386" height="32" rx="6" fill="#38bdf8" fill-opacity="0.22"/>
  <text x="298" y="484" font-family='${FONT}' font-size="18" font-weight="500" fill="#ffffff">https://news.ycombinator.com/newest</text>
  <line x1="682" y1="463" x2="682" y2="493" stroke="#38bdf8" stroke-width="2"/>
  <text x="942" y="483" font-family='${FONT}' font-size="13" font-weight="600" fill="#6b7280">Enter ↵</text>

  <!-- State 3: Option-Hold Click-Through -->
  <g filter="url(#boxShadow)">
    <rect x="110" y="564" width="1060" height="172" rx="18" fill="#151824" stroke="#282d3f" stroke-width="1.5"/>
  </g>
  <text x="150" y="604" font-family='${FONT}' font-size="13" font-weight="700" fill="#a78bfa" letter-spacing="0.8">3. HOLD OPTION (ALT) FOR ZERO-OBSTRUCTION CLICK-THROUGH</text>
  <text x="150" y="628" font-family='${FONT}' font-size="14.5" fill="#9ca3af">Holding Option ghosts the pill to 12% opacity and passes clicks straight through to navbars underneath</text>

  <!-- Ghosted Passthrough Pill over Simulated Top Nav Buttons -->
  <rect x="458" y="660" width="110" height="36" rx="8" fill="#23283b"/>
  <text x="513" y="683" text-anchor="middle" font-family='${FONT}' font-size="14" font-weight="500" fill="#e5e7eb">Overview</text>
  <rect x="582" y="660" width="116" height="36" rx="8" fill="#2563eb"/>
  <text x="640" y="683" text-anchor="middle" font-family='${FONT}' font-size="14" font-weight="600" fill="#ffffff">Deployments</text>
  <rect x="712" y="660" width="110" height="36" rx="8" fill="#23283b"/>
  <text x="767" y="683" text-anchor="middle" font-family='${FONT}' font-size="14" font-weight="500" fill="#e5e7eb">Settings</text>

  <!-- Ghosted Pill overlaid -->
  <rect x="445" y="663" width="390" height="30" rx="15" fill="#111218" fill-opacity="0.18" stroke="#ffffff" stroke-opacity="0.14" stroke-dasharray="4 3" stroke-width="1"/>
  <circle cx="465" cy="678" r="3.5" fill="#10b981" fill-opacity="0.25"/>
  <text x="478" y="683" font-family='${FONT}' font-size="13" font-weight="500" fill="#ffffff" fill-opacity="0.24">vercel.com/dashboard/deployments</text>
</svg>`;

const promoTileSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 280" width="440" height="280">
  <defs>
    <linearGradient id="tileBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#171a26"/>
      <stop offset="100%" stop-color="#0b0c12"/>
    </linearGradient>
    <radialGradient id="tileGlow" cx="50%" cy="34%" r="60%">
      <stop offset="0%" stop-color="#10b981" stop-opacity="0.24"/>
      <stop offset="60%" stop-color="#38bdf8" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#0b0c12" stop-opacity="0"/>
    </radialGradient>
    <filter id="tilePillShadow" x="-15%" y="-30%" width="130%" height="180%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
  </defs>

  <rect width="440" height="280" fill="url(#tileBg)"/>
  <rect width="440" height="280" fill="url(#tileGlow)"/>

  <!-- Floating Dynamic Island Pill Hero -->
  <g filter="url(#tilePillShadow)">
    <rect x="52" y="58" width="336" height="48" rx="24" fill="#12141c" stroke="#ffffff" stroke-opacity="0.26" stroke-width="1.5"/>
  </g>
  <circle cx="80" cy="82" r="6" fill="#10b981"/>
  <text x="98" y="88" font-family='${FONT}' font-size="16.5" font-weight="600" fill="#ffffff">helium.computer</text>
  <text x="230" y="88" font-family='${FONT}' font-size="16.5" font-weight="400" fill="#9ca3af">/island</text>
  <rect x="318" y="68" width="56" height="28" rx="14" fill="#ffffff" fill-opacity="0.16"/>
  <text x="346" y="86.5" text-anchor="middle" font-family='${FONT}' font-size="12.5" font-weight="600" fill="#ffffff">Copy</text>

  <!-- Title & Subtitle -->
  <text x="220" y="176" text-anchor="middle" font-family='${FONT}' font-size="32" font-weight="700" fill="#ffffff" letter-spacing="-0.6">URL Island</text>
  <text x="220" y="206" text-anchor="middle" font-family='${FONT}' font-size="14.5" font-weight="400" fill="#9ca3af">Minimal floating URL pill for frameless browsing</text>

  <!-- Subtle bottom pill tags -->
  <text x="220" y="244" text-anchor="middle" font-family='${FONT}' font-size="11.5" font-weight="600" fill="#34d399" letter-spacing="0.4">ADAPTIVE GLASS  •  OPTION+U  •  ZERO PERMISSIONS</text>
</svg>`;

function renderRgbPng(svgContent, width, height, outPath) {
  const tmpSvg = path.join(os.tmpdir(), `url-island-${path.basename(outPath)}.svg`);
  const tmpPng = path.join(os.tmpdir(), `url-island-${path.basename(outPath)}-rgba.png`);
  fs.writeFileSync(tmpSvg, svgContent, "utf8");
  execFileSync("rsvg-convert", ["-w", String(width), "-h", String(height), tmpSvg, "-o", tmpPng]);
  execFileSync("magick", [tmpPng, "-background", "#0b0c12", "-alpha", "remove", "-alpha", "off", `PNG24:${outPath}`]);
  fs.unlinkSync(tmpSvg);
  fs.unlinkSync(tmpPng);
}

renderRgbPng(screenshot1Svg, 1280, 800, path.join(assetsDir, "screenshot-1-adaptive-pill.png"));
renderRgbPng(screenshot2Svg, 1280, 800, path.join(assetsDir, "screenshot-2-hover-and-edit.png"));
renderRgbPng(promoTileSvg, 440, 280, path.join(assetsDir, "promo-tile-440x280.png"));

console.log("Rendered 24-bit RGB store assets in store-assets/");
