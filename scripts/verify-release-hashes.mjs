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

/** Expected digests of the signed GitHub release downloads. */
const VERSION = "0.6.0";
const VERSION_CODE = 11;

/** @type {Artifact[]} */
const EXPECTED = [
  {
    "sha256": "de78c22ae95baa9ec19c5228a20184f8a621cb81046b9c3368a33b2d87fec079",
    "url": "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/ZERO-ONE-0.6.0-android-release.apk",
    "bytes": 5139421,
    "fileName": "ZERO-ONE-0.6.0-android-release.apk",
    "sha512": "c71c3511f510adaac3378b7df2653bf8e518e7596c212373aae151c0f7118c69a554e2ac5afdb438de379531d703c1b593417690158e7eda8ef93fd9f00f1cdf"
  },
  {
    "sha256": "69b5fabfbabb9cc32b69fe2edee42a17c39d2dde30d3c36b112f283d8744a988",
    "url": "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/ZERO-ONE-0.6.0-android-release.aab",
    "bytes": 4884463,
    "fileName": "ZERO-ONE-0.6.0-android-release.aab",
    "sha512": "efc2d4832df07206840f69bbdb9b12e537aa15ed52ebd7fbe6d6ee344d1d754f2986b0b211b895c4289d36d35ec35ca968744f925f5a71c64d5685b8c3048da7"
  }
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
      ok: false,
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
      if (args.length) failed += 1;
      console.log(`SKIP  ${name}`);
      console.log(`      not found: ${filePath}`);
      if (expected?.url) console.log(`      download: ${expected.url}`);
      console.log("");
      continue;
    }

    if (result.unmatched) {
      failed += 1;
      console.log(`FAIL  ${name}`);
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
    process.exit(1);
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
