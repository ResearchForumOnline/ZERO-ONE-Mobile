#!/usr/bin/env node
/**
 * Verify ZERO ONE Mobile release artifact hashes.
 *
 * Default: check files under release-mobile/ (local signed builds from
 * scripts/build-android-release.ps1) against the expected digests for the
 * current published version.
 *
 * Usage:
 *   node scripts/verify-release-hashes.mjs
 *   node scripts/verify-release-hashes.mjs path/to/file.apk [more files...]
 *   node scripts/verify-release-hashes.mjs --print-expected
 *
 * Notes:
 * - These hashes are for the developer upload-keystore signed release
 *   (website / Play upload). F-Droid rebuilds re-sign with a different key
 *   and will NOT match.
 * - After each release, recompute hashes and update EXPECTED below.
 */

import { createHash } from "node:crypto";
import { createReadStream, existsSync, statSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const RELEASE_DIR = join(ROOT, "release-mobile");

/** @typedef {{ fileName: string, sha256: string, sha512: string, bytes: number, url?: string }} Artifact */

/** Expected digests for version 0.1.1 (versionCode 3), computed 2026-08-06 from release-mobile/. */
const VERSION = "0.1.1";
const VERSION_CODE = 3;

/** @type {Artifact[]} */
const EXPECTED = [
  {
    fileName: "ZERO-ONE-0.1.1-android-release.apk",
    sha256: "aa066f98d3f989c9cdb8bb1cb13383bf2567c7759b79fccf6d9b744536406fe2",
    sha512:
      "d47f2a2b7312ab87729b1d02d1c2ae02862d4a79a6b41503380c87a3065d54451616ae7cc6623e73faa82edf0d3617f8adf8a3abf93ffe91ddeae9b90555f4d7",
    bytes: 3339535,
    url: "https://talktoai.org/ZeroOne/ZERO-ONE-0.1.1-android-release.apk",
  },
  {
    fileName: "ZERO-ONE-0.1.1-android-release.aab",
    sha256: "7eb52a2abc4623f509402eb4d9957aa200f29468fcb427936ae4484b3be5a68e",
    sha512:
      "bb4655431e0bf8c575e3778695375b1951e8f6bbd908655528e17351be4b8e5a4301496a170294794127a923bcf9d62ee87b30ad850366069e687e41f9788d0f",
    bytes: 3143641,
    url: "https://talktoai.org/ZeroOne/ZERO-ONE-0.1.1-android-release.aab",
  },
];

/**
 * @param {string} filePath
 * @param {string} algo
 */
function hashFile(filePath, algo) {
  return new Promise((resolvePromise, reject) => {
    const hash = createHash(algo);
    const stream = createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolvePromise(hash.digest("hex")));
  });
}

function printExpected() {
  console.log(`ZERO ONE Mobile ${VERSION} (versionCode ${VERSION_CODE}) — expected release digests`);
  console.log("(upload-keystore signed builds; not F-Droid signatures)\n");
  for (const a of EXPECTED) {
    console.log(a.fileName);
    if (a.url) console.log(`  URL:    ${a.url}`);
    console.log(`  Size:   ${a.bytes} bytes`);
    console.log(`  SHA256: ${a.sha256}`);
    console.log(`  SHA512: ${a.sha512}`);
    console.log("");
  }
}

/**
 * @param {string} filePath
 * @param {Artifact | undefined} expected
 */
async function verifyOne(filePath, expected) {
  const name = basename(filePath);
  if (!existsSync(filePath)) {
    return { name, path: filePath, ok: false, error: "file not found" };
  }
  const size = statSync(filePath).size;
  const sha256 = await hashFile(filePath, "sha256");
  const sha512 = await hashFile(filePath, "sha512");

  if (!expected) {
    return {
      name,
      path: filePath,
      ok: true,
      unmatched: true,
      size,
      sha256,
      sha512,
      note: "no expected entry for this filename — digests printed only",
    };
  }

  const issues = [];
  if (sha256 !== expected.sha256) issues.push("SHA256 mismatch");
  if (sha512 !== expected.sha512) issues.push("SHA512 mismatch");
  if (size !== expected.bytes) issues.push(`size ${size} != expected ${expected.bytes}`);

  return {
    name,
    path: filePath,
    ok: issues.length === 0,
    size,
    sha256,
    sha512,
    expected,
    issues,
  };
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes("--print-expected") || args.includes("-p")) {
    printExpected();
    process.exit(0);
  }

  if (args.includes("--help") || args.includes("-h")) {
    console.log(`Usage:
  node scripts/verify-release-hashes.mjs
  node scripts/verify-release-hashes.mjs <file> [file...]
  node scripts/verify-release-hashes.mjs --print-expected

Checks upload-key signed ${VERSION} artifacts (versionCode ${VERSION_CODE}).
Default search directory: release-mobile/`);
    process.exit(0);
  }

  /** @type {string[]} */
  let targets;
  if (args.length > 0) {
    targets = args.map((a) => resolve(a));
  } else {
    targets = EXPECTED.map((a) => join(RELEASE_DIR, a.fileName));
  }

  console.log(`ZERO ONE Mobile release hash check — ${VERSION} (versionCode ${VERSION_CODE})`);
  console.log("Signer context: developer upload keystore (website / Play), not F-Droid\n");

  let failed = 0;
  let missing = 0;

  for (const filePath of targets) {
    const name = basename(filePath);
    const expected = EXPECTED.find((e) => e.fileName === name);
    const result = await verifyOne(filePath, expected);

    if (result.error === "file not found") {
      missing += 1;
      console.log(`SKIP  ${name}`);
      console.log(`      not found: ${filePath}`);
      if (expected?.url) console.log(`      download: ${expected.url}`);
      console.log("");
      continue;
    }

    if (result.unmatched) {
      console.log(`INFO  ${name}`);
      console.log(`      size:   ${result.size}`);
      console.log(`      SHA256: ${result.sha256}`);
      console.log(`      SHA512: ${result.sha512}`);
      console.log(`      ${result.note}`);
      console.log("");
      continue;
    }

    if (result.ok) {
      console.log(`OK    ${name}`);
      console.log(`      size:   ${result.size}`);
      console.log(`      SHA256: ${result.sha256}`);
      console.log("");
    } else {
      failed += 1;
      console.log(`FAIL  ${name}`);
      for (const issue of result.issues ?? []) console.log(`      - ${issue}`);
      console.log(`      got SHA256: ${result.sha256}`);
      console.log(`      exp SHA256: ${result.expected?.sha256}`);
      console.log("");
    }
  }

  if (args.length === 0 && missing === EXPECTED.length) {
    console.log("No local files in release-mobile/.");
    console.log("Rebuild with: npm run android:release");
    console.log("Or pass downloaded paths as arguments.");
    console.log("\nExpected digests (--print-expected):\n");
    printExpected();
    process.exit(0);
  }

  if (failed > 0) {
    console.error(`${failed} file(s) failed hash verification.`);
    process.exit(1);
  }

  const checked = targets.length - missing;
  if (checked > 0) {
    console.log(`All ${checked} present file(s) matched expected digests.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
