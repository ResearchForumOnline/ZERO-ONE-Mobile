#!/usr/bin/env node
/**
 * Upload a signed AAB to Google Play (internal/alpha/beta/production).
 *
 * Prerequisites:
 * 1. Play Console app exists with applicationId org.talktoai.zeroone
 * 2. Service account JSON invited in Play Console with Release permissions
 * 3. File at: C:/Users/Administrator/.zero-one-secrets/play-service-account.json
 *    or env PLAY_SERVICE_ACCOUNT_JSON
 *
 * Usage:
 *   node scripts/play-upload.mjs --aab path/to/app.aab --track internal
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { google } from "googleapis";

const PACKAGE = "org.talktoai.zeroone";

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const aabPath = path.resolve(arg("aab", "store/play-console-kit/bin/ZERO-ONE-0.1.1-android-release.aab"));
const track = arg("track", "internal");
const status = arg("status", "completed"); // completed | draft | inProgress | halted
const saPath =
  process.env.PLAY_SERVICE_ACCOUNT_JSON ||
  path.join(process.env.USERPROFILE || process.env.HOME || "", ".zero-one-secrets", "play-service-account.json");

if (!fs.existsSync(saPath)) {
  console.error(`Missing service account JSON: ${saPath}`);
  console.error("Create a Google Cloud service account, download JSON, invite it in Play Console → Users and permissions.");
  process.exit(2);
}
if (!fs.existsSync(aabPath)) {
  console.error(`Missing AAB: ${aabPath}`);
  process.exit(2);
}

const auth = new google.auth.GoogleAuth({
  keyFile: saPath,
  scopes: ["https://www.googleapis.com/auth/androidpublisher"],
});
const androidpublisher = google.androidpublisher({ version: "v3", auth });

async function main() {
  console.log(`Package ${PACKAGE}`);
  console.log(`AAB ${aabPath}`);
  console.log(`Track ${track} status=${status}`);

  const edit = await androidpublisher.edits.insert({ packageName: PACKAGE });
  const editId = edit.data.id;
  console.log(`Edit ${editId}`);

  const media = {
    mimeType: "application/octet-stream",
    body: fs.createReadStream(aabPath),
  };
  const bundle = await androidpublisher.edits.bundles.upload({
    packageName: PACKAGE,
    editId,
    media,
  });
  const versionCode = bundle.data.versionCode;
  console.log(`Uploaded versionCode ${versionCode}`);

  await androidpublisher.edits.tracks.update({
    packageName: PACKAGE,
    editId,
    track,
    requestBody: {
      track,
      releases: [
        {
          name: `0.1.1 (${versionCode})`,
          status,
          versionCodes: [String(versionCode)],
          releaseNotes: [
            {
              language: "en-US",
              text:
                "First Play build of ZERO ONE Mobile.\nOpenZero, ZeroThink, ZMail and CallChat in one private shell.",
            },
          ],
        },
      ],
    },
  });
  console.log(`Track ${track} updated`);

  const commit = await androidpublisher.edits.commit({ packageName: PACKAGE, editId });
  console.log("Committed edit", commit.data.id || editId);
  console.log("Done. Check Play Console → Testing / Production.");
}

main().catch((err) => {
  console.error(err?.response?.data || err);
  process.exit(1);
});
