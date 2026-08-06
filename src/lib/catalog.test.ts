import { describe, expect, it } from "vitest";
import {
  ALL_APPS,
  APP_VERSION,
  ASSISTANT_FAQ,
  CHANGELOG,
  CORE_APPS,
  LATEST_APK_URL,
  TOOLS,
  appById,
  matchesAppQuery,
  probeLabel,
} from "./catalog";
import { wordCount } from "./platform";

describe("catalog integrity", () => {
  it("has a valid semver and build-facing version", () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("core apps are unique and https", () => {
    const ids = CORE_APPS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const app of CORE_APPS) {
      expect(app.url.startsWith("https://")).toBe(true);
      expect(app.name.length).toBeGreaterThan(2);
      expect(app.tip.length).toBeGreaterThan(8);
    }
  });

  it("all apps have unique ids and https urls", () => {
    const ids = ALL_APPS.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const app of ALL_APPS) {
      expect(app.url.startsWith("https://")).toBe(true);
    }
  });

  it("apk tool always points at latest sideload alias", () => {
    const apk = TOOLS.find((t) => t.id === "apk");
    expect(apk?.url).toBe(LATEST_APK_URL);
    expect(LATEST_APK_URL).toContain("ZERO-ONE-android-latest.apk");
  });

  it("assistant FAQ is non-empty and searchable fields exist", () => {
    expect(ASSISTANT_FAQ.length).toBeGreaterThanOrEqual(8);
    for (const item of ASSISTANT_FAQ) {
      expect(item.q.endsWith("?")).toBe(true);
      expect(item.a.length).toBeGreaterThan(20);
    }
  });

  it("changelog starts with current version", () => {
    expect(CHANGELOG[0]?.version).toBe(APP_VERSION);
    expect(CHANGELOG[0]?.highlights.length).toBeGreaterThan(2);
  });

  it("appById and search helpers work", () => {
    expect(appById("openzero")?.name).toBe("OpenZero");
    expect(matchesAppQuery(appById("zmail")!, "mail")).toBe(true);
    expect(matchesAppQuery(appById("zmail")!, "spaceship")).toBe(false);
  });

  it("probe labels are human-readable", () => {
    expect(probeLabel("reachable")).toBe("Reachable");
    expect(probeLabel("unreachable")).toBe("Unreachable");
    expect(probeLabel("checking")).toBe("Checking…");
    expect(probeLabel(undefined)).toBe("Not checked");
  });
});

describe("platform helpers", () => {
  it("wordCount handles empty and multi-word notes", () => {
    expect(wordCount("")).toBe(0);
    expect(wordCount("  one two  three ")).toBe(3);
  });
});
