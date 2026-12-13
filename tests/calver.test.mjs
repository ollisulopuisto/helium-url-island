import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { computeCalVer } from "../scripts/calver.mjs";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("computeCalVer generates YYYY.M.D and padded YYYY.0M.0D", () => {
  const res = computeCalVer("1.0", new Date(2026, 11, 13)); // Dec 13, 2026
  assert.deepEqual(res, {
    version: "2026.12.13",
    version_name: "2026.12.13",
  });
});

test("computeCalVer strips leading zeros from Chrome version but pads version_name", () => {
  const res = computeCalVer("2026.12.13", new Date(2027, 0, 5)); // Jan 5, 2027
  assert.deepEqual(res, {
    version: "2027.1.5",
    version_name: "2027.01.05",
  });
});

test("computeCalVer increments micro segment on same-day bumps", () => {
  const first = computeCalVer("2027.1.5", new Date(2027, 0, 5));
  assert.deepEqual(first, {
    version: "2027.1.5.1",
    version_name: "2027.01.05.1",
  });

  const second = computeCalVer("2027.1.5.1", new Date(2027, 0, 5));
  assert.deepEqual(second, {
    version: "2027.1.5.2",
    version_name: "2027.01.05.2",
  });
});

test("manifest.json uses valid Chromium CalVer version and version_name", () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(rootDir, "manifest.json"), "utf8")
  );

  assert.match(
    manifest.version,
    /^\d{4}\.(?:[1-9]|1[0-2])\.(?:[1-9]|[12]\d|3[01])(?:\.[1-9]\d*)?$/
  );
  assert.match(
    manifest.version_name,
    /^\d{4}\.(?:0[1-9]|1[0-2])\.(?:0[1-9]|[12]\d|3[01])(?:\.[1-9]\d*)?$/
  );
});
