import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { APP_BUILD, APP_VERSION } from "../src/lib/catalog";
import { toolsDirectory, VERIFIER_BUILD_TOOLS } from "./verify-android-release.mjs";

const read = (name) => readFileSync(name, "utf8");

it("uses the same version and build across web and native packages", () => {
  expect(JSON.parse(read("package.json")).version).toBe(APP_VERSION);
  expect(JSON.parse(read("package-lock.json")).packages[""].version).toBe(APP_VERSION);
  const notes = read(`release-mobile/RELEASE-NOTES-${APP_VERSION}.md`);
  expect(notes).toContain(`ZERO ONE Mobile ${APP_VERSION} · build ${APP_BUILD}`);
  expect(read(".github/workflows/android-ci.yml")).toContain('--notes-file "release-mobile/RELEASE-NOTES-${VER}.md"');
  const android = read("android/app/build.gradle");
  expect(android.match(/versionName\s+"([^"]+)"/)?.[1]).toBe(APP_VERSION);
  expect(Number(android.match(/versionCode\s+(\d+)/)?.[1])).toBe(APP_BUILD);
  const ios = read("ios/App/App.xcodeproj/project.pbxproj");
  expect([...ios.matchAll(/MARKETING_VERSION = ([^;]+);/g)].map(m => m[1])).toEqual([APP_VERSION, APP_VERSION]);
  expect([...ios.matchAll(/CURRENT_PROJECT_VERSION = (\d+);/g)].map(m => Number(m[1]))).toEqual([APP_BUILD, APP_BUILD]);
});

it.each(["android-ci.yml", "android-release.yml"])("requests the compile SDK without the removed tools package in %s", name => {
  const sdk = read("android/variables.gradle").match(/compileSdkVersion\s*=\s*(\d+)/)?.[1];
  expect(sdk).toBeDefined();
  const steps = read(".github/workflows/" + name).split(/^      - /m)
    .filter(step => step.includes("android-actions/setup-android@"));
  expect(steps.length).toBeGreaterThan(0);
  for (const step of steps) {
    const packages = step.match(/^\s*packages:\s*['"]?([^'"\r\n]+)/m)?.[1].trim().split(/\s+/);
    expect(packages).toContain("platform-tools");
    expect(packages).toContain("platforms;android-" + sdk);
    expect(packages).toContain("build-tools;" + VERIFIER_BUILD_TOOLS);
    expect(packages).not.toContain("tools");
  }
});

it("refuses to substitute a newer apksigner when the pinned tools are missing", () => {
  const sdk = mkdtempSync(join(tmpdir(), "zero-one-sdk-"));
  const mockTools = version => {
    const tools = join(sdk, "build-tools", version);
    mkdirSync(join(tools, "lib"), { recursive: true });
    writeFileSync(join(tools, "lib", "apksigner.jar"), "");
    writeFileSync(join(tools, process.platform === "win32" ? "aapt2.exe" : "aapt2"), "");
    return tools;
  };
  try {
    mockTools("37.0.0");
    expect(() => toolsDirectory(sdk)).toThrow(/requires Android Build Tools 36\.0\.0/);
    const expected = mockTools("36.0.0");
    expect(toolsDirectory(sdk)).toBe(expected);
  } finally {
    rmSync(sdk, { recursive: true, force: true });
  }
});
