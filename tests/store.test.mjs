import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { packExtension } from "../scripts/pack.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function readPngHeader(filePath) {
  const buf = fs.readFileSync(filePath);
  assert.ok(buf.length >= 26, `${filePath} too small to be a PNG`);
  assert.deepEqual(buf.subarray(0, 8), PNG_SIGNATURE, `${filePath} invalid PNG signature`);
  assert.equal(buf.subarray(12, 16).toString("ascii"), "IHDR", `${filePath} missing IHDR`);
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    bitDepth: buf.readUInt8(24),
    colorType: buf.readUInt8(25), // 2 = Truecolor RGB (no alpha), 6 = RGBA
  };
}

test("manifest.json meets CWS requirements and references valid PNG icons", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(rootDir, "manifest.json"), "utf8")
  );

  assert.ok(
    manifest.description && manifest.description.length <= 132,
    "CWS description must be <= 132 characters"
  );
  assert.ok(manifest.icons, "manifest.json must declare icons");

  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.equal(manifest.action?.default_popup, "popup.html");
  assert.equal(manifest.options_ui?.page, "popup.html");

  for (const size of [16, 32, 48, 128]) {
    const relPath = manifest.icons[String(size)];
    assert.equal(relPath, `icons/icon${size}.png`);
    const fullPath = path.join(rootDir, relPath);
    assert.ok(fs.existsSync(fullPath), `Missing ${relPath}`);
    const hdr = readPngHeader(fullPath);
    assert.equal(hdr.width, size, `${relPath} width must be ${size}`);
    assert.equal(hdr.height, size, `${relPath} height must be ${size}`);
  }
});

test("popup.html and content.js implement MV3-compliant displayMode and position options", () => {
  const popupHtml = fs.readFileSync(path.join(rootDir, "popup.html"), "utf8");
  const popupJs = fs.readFileSync(path.join(rootDir, "popup.js"), "utf8");
  const contentJs = fs.readFileSync(path.join(rootDir, "content.js"), "utf8");

  assert.match(popupHtml, /<script\s+src="popup\.js"><\/script>/);
  assert.doesNotMatch(popupHtml, /<script>[\s\S]+<\/script>/, "MV3 forbids inline scripts");
  assert.match(popupJs, /chrome\.storage\.sync/);
  assert.match(popupJs, /displayMode/);
  assert.match(popupJs, /position/);

  assert.match(contentJs, /\.pill\.domain-only:not\(:hover\):not\(\.editing\)\s+\.full-path/);
  assert.match(contentJs, /\.pill\.at-bottom/);
  assert.match(contentJs, /chrome\.storage\.onChanged/);
  assert.match(contentJs, /displayMode/);
  assert.match(contentJs, /position/);
});

test("packExtension builds a clean runtime-only CWS zip in dist/", () => {
  const { zipPath } = packExtension(rootDir);
  assert.ok(fs.existsSync(zipPath), `Expected zip at ${zipPath}`);

  const entries = execFileSync("unzip", ["-Z1", zipPath], { encoding: "utf8" })
    .trim()
    .split("\n")
    .sort();

  assert.deepEqual(entries, [
    "content.js",
    "icons/icon128.png",
    "icons/icon16.png",
    "icons/icon32.png",
    "icons/icon48.png",
    "manifest.json",
    "popup.html",
    "popup.js",
  ]);
});

test("CWS store screenshots (1280x800) and promo tile (440x280) are 24-bit RGB PNGs without alpha", () => {
  const expectedAssets = [
    { file: "store-assets/screenshot-1-adaptive-pill.png", width: 1280, height: 800 },
    { file: "store-assets/screenshot-2-hover-and-edit.png", width: 1280, height: 800 },
    { file: "store-assets/promo-tile-440x280.png", width: 440, height: 280 },
  ];

  for (const asset of expectedAssets) {
    const fullPath = path.join(rootDir, asset.file);
    assert.ok(fs.existsSync(fullPath), `Missing store asset: ${asset.file}`);
    const hdr = readPngHeader(fullPath);
    assert.equal(hdr.width, asset.width, `${asset.file} width mismatch`);
    assert.equal(hdr.height, asset.height, `${asset.file} height mismatch`);
    assert.equal(hdr.bitDepth, 8, `${asset.file} must be 8-bit per channel (24-bit RGB)`);
    assert.equal(hdr.colorType, 2, `${asset.file} must have no alpha channel (colorType 2)`);
  }
});

test("STORE.md contains CWS listing copy and privacy justifications", () => {
  const storeDocPath = path.join(rootDir, "STORE.md");
  assert.ok(fs.existsSync(storeDocPath), "Missing STORE.md");
  const text = fs.readFileSync(storeDocPath, "utf8");
  assert.match(text, /Single Purpose/i);
  assert.match(text, /Host Permission/i);
  assert.match(text, /Privacy/i);
});

test("LICENSE file declares a permissive MIT license", () => {
  const licensePath = path.join(rootDir, "LICENSE");
  assert.ok(fs.existsSync(licensePath), "Missing LICENSE");
  const text = fs.readFileSync(licensePath, "utf8");
  assert.match(text, /^MIT License/);
});
