import { describe, expect, it } from "vitest";
import {
  ALL_APPS,
  APP_VERSION,
  ASSISTANT_FAQ,
  CHANGELOG,
  CORE_APPS,
  MOBILE_RELEASE,
  TOOLS,
  appById,
  matchesAppQuery,
  searchApps,
  searchHelp,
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

  it("Android link uses official releases and avoids retired routes", () => {
    const apk = TOOLS.find((t) => t.id === "apk");
    expect(apk?.url).toBe(MOBILE_RELEASE);
    expect(MOBILE_RELEASE).toBe("https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest");
    for (const item of [...ALL_APPS, ...TOOLS]) expect(item.url ?? "").not.toMatch(/talktoai\.org\/ZeroOne|openzero\.talktoai|zerothink\.talktoai|zmail\.my/);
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
    expect(matchesAppQuery(appById("talk-code")!, "voice")).toBe(true);
    expect(matchesAppQuery(appById("talk-code")!, "spaceship")).toBe(false);
  });

  it("probe labels are human-readable", () => {
    expect(probeLabel("reachable")).toBe("Reachable");
    expect(probeLabel("unreachable")).toBe("Unreachable");
    expect(probeLabel("checking")).toBe("Checking…");
    expect(probeLabel(undefined)).toBe("Not checked");
  });
  it("finds local project entries across fields and keeps the category filter", () => {
    expect(searchApps(" ", "all")).toEqual(ALL_APPS);
    expect(searchApps("FIT-3 voice", "all").map(app => app.id)).toEqual(["talk-code"]);
    expect(searchApps("gguf fit3", "tools").map(app => app.id)).toEqual(["zchip"]);
    expect(searchApps("gguf fit3", "ai")).toEqual([]);
    expect(searchApps("V 14 z math", "all")[0]?.id).toBe("zmath");
    expect(searchApps("agent zero talk to ai", "all")[0]?.id).toBe("talk-code");
    for (const app of ALL_APPS) expect(searchApps(app.name, "all")[0]).toEqual(app);
  });
  it("searches bundled help questions, answers and tags together", () => {
    expect(searchHelp("")).toEqual(ASSISTANT_FAQ);
    expect(searchHelp("Brave pilot extension")[0]?.q).toBe("How does OpenZero Tab Pilot connect?");
    expect(searchHelp("login signed")[0]?.q).toBe("How do I stay signed in?");
    expect(searchHelp("unknown apk android")[0]?.q).toContain("Android warned me");
    expect(searchHelp("install spaceship")).toEqual([]);
  });
});

describe("platform helpers", () => {
  it("wordCount handles empty and multi-word notes", () => {
    expect(wordCount("")).toBe(0);
    expect(wordCount("  one two  three ")).toBe(3);
  });
});
