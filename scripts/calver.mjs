#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Computes Chromium-compatible CalVer (`version`: YYYY.M.D[.MICRO], no leading zeros)
 * alongside zero-padded display CalVer (`version_name`: YYYY.0M.0D[.MICRO]).
 */
export function computeCalVer(currentVersion = "", date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const baseVersion = `${year}.${month}.${day}`;
  const baseName = `${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")}`;

  let micro = 0;
  if (currentVersion === baseVersion) {
    micro = 1;
  } else if (currentVersion.startsWith(`${baseVersion}.`)) {
    const prev = Number.parseInt(currentVersion.slice(baseVersion.length + 1), 10);
    micro = Number.isNaN(prev) ? 1 : prev + 1;
  }

  const suffix = micro > 0 ? `.${micro}` : "";
  return {
    version: `${baseVersion}${suffix}`,
    version_name: `${baseName}${suffix}`,
  };
}

export function bumpManifest(manifestPath, date = new Date()) {
  const raw = fs.readFileSync(manifestPath, "utf8");
  const manifest = JSON.parse(raw);
  const { version, version_name } = computeCalVer(manifest.version, date);

  const updated = {};
  for (const [key, value] of Object.entries(manifest)) {
    if (key === "version_name") continue;
    updated[key] = key === "version" ? version : value;
    if (key === "version") {
      updated.version_name = version_name;
    }
  }

  fs.writeFileSync(manifestPath, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
  return { version, version_name };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const manifestPath = path.join(rootDir, "manifest.json");
  const result = bumpManifest(manifestPath);
  console.log(`Updated manifest.json -> version: ${result.version} (${result.version_name})`);
}
