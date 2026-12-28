import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => {
  const store = new Map<string, string>();
  return {
    store,
    get: vi.fn(async ({ key }: { key: string }) => ({ value: store.get(key) ?? null })),
    set: vi.fn(async ({ key, value }: { key: string; value: string }) => { store.set(key, value); }),
    remove: vi.fn(async ({ key }: { key: string }) => { store.delete(key); }),
  };
});
vi.mock("@capacitor/preferences", () => ({ Preferences: fake }));

import { KEYS, loadPreferences, resetAllLocalData, saveNotes, saveBookmarks } from "./storage";

describe("local preference recovery", () => {
  beforeEach(() => {
    fake.store.clear();
    vi.clearAllMocks();
  });

  it("allows an empty favorites list and rejects malformed lists without writing over stored data", async () => {
    fake.store.set(KEYS.notes, "Keep this text");
    fake.store.set(KEYS.favorites, "[]");
    fake.store.set(KEYS.recent, JSON.stringify([null, 1, "openzero", "openzero"]));
    fake.store.set(KEYS.bookmarks, JSON.stringify({ title: "wrong form" }));
    fake.store.set(KEYS.checklistDone, "invalid json");
    expect(await loadPreferences()).toMatchObject({
      favorites: [], recent: ["openzero"], notes: "Keep this text", bookmarks: [], checklistDone: [],
    });
    expect(fake.set).not.toHaveBeenCalled();
  });

  it("loads and saves only usable HTTPS bookmarks", async () => {
    const item = { id: "1", title: "Example", url: "https://example.org/", createdAt: "2026-12-28" };
    const list = [item, { ...item, url: "javascript:void(0)" }, { ...item, url: "file:///example" }, { ...item, url: "https://a:b@example.org/" }];
    fake.store.set(KEYS.bookmarks, JSON.stringify([null, {}, ...list]));
    expect((await loadPreferences()).bookmarks).toEqual([item]);
    await saveBookmarks(list);
    expect(JSON.parse(fake.store.get(KEYS.bookmarks)!)).toEqual([item]);
  });

  it("never lets an earlier slow save overwrite a newer edit", async () => {
    let finish!: () => void;
    const stalled = new Promise<void>(resolve => { finish = resolve; });
    fake.set.mockImplementationOnce(async ({ key, value }) => { await stalled; fake.store.set(key, value); });
    const first = saveNotes("draft");
    const last = saveNotes("final");
    await Promise.resolve();
    expect(fake.set).toHaveBeenCalledTimes(1);
    finish();
    await Promise.all([first, last]);
    expect(fake.store.get(KEYS.notes)).toBe("final");
  });

  it("lets a failed save or load be retried", async () => {
    fake.get.mockRejectedValueOnce(new Error("busy"));
    await expect(loadPreferences()).rejects.toThrow("busy");
    fake.set.mockRejectedValueOnce(new Error("full"));
    await expect(saveNotes("one")).rejects.toThrow("full");
    await saveNotes("two");
    expect((await loadPreferences()).notes).toBe("two");
  });

  it("orders reset after pending saves and preserves unrelated preferences", async () => {
    fake.store.set("unrelated", "keep");
    fake.store.set(KEYS.favorites, "[]");
    await Promise.all([saveNotes("test"), resetAllLocalData()]);
    expect(Array.from(fake.store)).toEqual([["unrelated", "keep"]]);
  });
});
