#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RUNTIME_FILES = [
  "manifest.json",
  "content.js",
  "popup.html",
  "popup.js",
  "icons/icon16.png",
  "icons/icon32.png",
  "icons/icon48.png",
  "icons/icon128.png",
];

export function packExtension(
  rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
) {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(rootDir, "manifest.json"), "utf8")
  );

  for (const rel of RUNTIME_FILES) {
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`Missing required runtime file: ${rel}`);
    }
  }

  const distDir = path.join(rootDir, "dist");
  fs.mkdirSync(distDir, { recursive: true });

  const zipPath = path.join(distDir, `url-island-${manifest.version}.zip`);
  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }

  execFileSync("zip", ["-X", "-q", zipPath, ...RUNTIME_FILES], { cwd: rootDir });
  return { zipPath, version: manifest.version };
}

const isMain =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  const { zipPath } = packExtension();
  console.log(`Packed CWS zip -> ${path.relative(process.cwd(), zipPath)}`);
}
