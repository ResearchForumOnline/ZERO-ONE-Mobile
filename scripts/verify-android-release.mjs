// Tag-only release gate. The fingerprint is public and was read from the
// verified v0.4.1 GitHub APK and AAB. No keystore access is required.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const signer = "e0d6ef620e636322c31f70c0f10718a3e0656b4cdb3b53de54de7e1248f93668";
const appId = "org.talktoai.zeroone";
const text = file => readFileSync(file, "utf8");
const run = (bin, args) => execFileSync(bin, args, { encoding: "utf8", windowsHide: true });
const binary = name => name + (process.platform === "win32" ? ".exe" : "");

// Hosted runners ship multiple versions. 37.0.0 changed the certificate label
// to "V2 Signer:". Keep the verifier's output contract independent of the host.
export const VERIFIER_BUILD_TOOLS = "36.0.0";

export function toolsDirectory(root = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT) {
  assert.ok(root, "Android SDK is required");
  const tools = join(root, "build-tools", VERIFIER_BUILD_TOOLS);
  assert.ok(existsSync(join(tools, "lib", "apksigner.jar")) && existsSync(join(tools, binary("aapt2"))),
    "Release verification requires Android Build Tools " + VERIFIER_BUILD_TOOLS);
  return tools;
}

export function verifyApkMetadata(info, version, code) {
  assert.ok(Number.isSafeInteger(code) && code > 13, "An update must upgrade build 13");
  const pkg = info.match(/^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'/m);
  assert.deepEqual(pkg?.slice(1), [appId, String(code), version], "APK identity or version mismatch");
  const target = Number(info.match(/^targetSdkVersion:'(\d+)'/m)?.[1]);
  assert.ok(Number.isInteger(target) && target >= 36, "APK must target Android API 36 or newer");
  assert.doesNotMatch(info, /^application-debuggable\b/m, "Release APK permits debugging");
}

export function verifyPackages(apk, aab, version, code) {
  const tools = toolsDirectory();
  const jdk = name => join(process.env.JAVA_HOME, "bin", binary(name));
  const info = run(join(tools, binary("aapt2")), ["dump", "badging", apk]);
  verifyApkMetadata(info, version, code);
  const signature = run(jdk("java"), ["-jar", join(tools, "lib", "apksigner.jar"), "verify", "--print-certs", apk]);
  const certs = [...signature.matchAll(/^Signer #\d+ certificate SHA-256 digest: ([0-9a-f]{64})\r?$/gim)];
  assert.ok(certs.length, "Could not read APK signing certificates from apksigner " + VERIFIER_BUILD_TOOLS);
  assert.deepEqual(certs.map(m => m[1].toLowerCase()), [signer], "The Android APK signing identity changed");

  const verified = run(jdk("jarsigner"), ["-J-Duser.language=en", "-verify", aab]);
  assert.match(verified, /^jar verified\.\r?$/m, "AAB signature did not verify");
  assert.doesNotMatch(verified, /contains unsigned entries/i, "Unsigned entries in AAB");
  const details = run(jdk("keytool"), ["-J-Duser.language=en", "-printcert", "-jarfile", aab]);
  const bundleCerts = [...details.matchAll(/^\s*SHA256:\s*([0-9A-F:]{95})\r?$/gim)];
  assert.deepEqual(bundleCerts.map(m => m[1].replaceAll(":", "").toLowerCase()), [signer], "AAB signing identity changed");
  console.log("Verified " + appId + " " + version + " (" + code + ") and both published signing identities.");
}

function onlyOutput(dir, extension) {
  const names = readdirSync(dir).filter(name => name.endsWith(extension));
  assert.equal(names.length, 1, "Expected one " + extension + " release output");
  return join(dir, names[0]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { version } = JSON.parse(text("package.json"));
  const catalog = text("src/lib/catalog.ts");
  const code = Number(catalog.match(/export const APP_BUILD = (\d+);/)?.[1]);
  assert.equal(process.env.GITHUB_REF_NAME, "v" + version, "Tag must match package.json");
  assert.equal(catalog.match(/export const APP_VERSION = "([^"]+)";/)?.[1], version);
  const dir = "android/app/build/outputs";
  verifyPackages(onlyOutput(dir + "/apk/release", ".apk"), onlyOutput(dir + "/bundle/release", ".aab"), version, code);
}
