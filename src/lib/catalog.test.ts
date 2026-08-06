import { describe, expect, it } from "vitest";
import { ALL_APPS, APP_VERSION, CORE_APPS, TOOLS, appById, categoryLabel } from "./catalog";

describe("catalog integrity", () => {
  it("ships a full core set and expanded ecosystem", () => {
    expect(CORE_APPS).toHaveLength(4);
    expect(ALL_APPS.length).toBeGreaterThanOrEqual(14);
    expect(TOOLS.length).toBeGreaterThanOrEqual(8);
    expect(APP_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("uses unique app ids and https urls", () => {
    const ids = ALL_APPS.map((app) => app.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const app of ALL_APPS) {
      expect(app.url.startsWith("https://")).toBe(true);
      expect(app.name.length).toBeGreaterThan(2);
      expect(app.description.length).toBeGreaterThan(12);
    }
  });

  it("resolves apps by id and labels categories", () => {
    expect(appById("openzero")?.name).toBe("OpenZero");
    expect(appById("missing")).toBeUndefined();
    expect(categoryLabel("ai")).toBe("AI");
    expect(categoryLabel("all")).toBe("All");
  });
});
