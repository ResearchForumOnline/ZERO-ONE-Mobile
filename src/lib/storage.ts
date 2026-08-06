import { Preferences } from "@capacitor/preferences";
import type { Bookmark, OpenMode, TabId } from "./types";
import { APP_VERSION } from "./catalog";

const KEYS = {
  onboard: "zo-v3-onboard",
  openMode: "zo-v3-open-mode",
  favorites: "zo-v3-favorites",
  recent: "zo-v3-recent",
  notes: "zo-v3-notes",
  lastTab: "zo-v3-last-tab",
  bookmarks: "zo-v3-bookmarks",
  seenVersion: "zo-v4-seen-version",
  checklistDone: "zo-v4-checklist-done",
} as const;

const DEFAULT_FAVORITES = ["openzero", "zerothink", "zmail", "callchat"];

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function loadPreferences() {
  const [ob, mode, fav, rec, note, lastTab, bookmarks, seenVersion, checklistDone] = await Promise.all([
    Preferences.get({ key: KEYS.onboard }),
    Preferences.get({ key: KEYS.openMode }),
    Preferences.get({ key: KEYS.favorites }),
    Preferences.get({ key: KEYS.recent }),
    Preferences.get({ key: KEYS.notes }),
    Preferences.get({ key: KEYS.lastTab }),
    Preferences.get({ key: KEYS.bookmarks }),
    Preferences.get({ key: KEYS.seenVersion }),
    Preferences.get({ key: KEYS.checklistDone }),
  ]);

  const openMode: OpenMode = mode.value === "sheet" || mode.value === "embed" ? mode.value : "embed";
  const tabRaw = lastTab.value;
  const lastTabId: TabId =
    tabRaw === "home" || tabRaw === "apps" || tabRaw === "tools" || tabRaw === "notes" || tabRaw === "more"
      ? tabRaw
      : "home";

  const needsOnboard = !ob.value;
  const seen = seenVersion.value || "";
  const needsWhatsNew = !needsOnboard && seen !== APP_VERSION;

  return {
    needsOnboard,
    needsWhatsNew,
    openMode,
    favorites: safeJson<string[]>(fav.value, DEFAULT_FAVORITES),
    recent: safeJson<string[]>(rec.value, []),
    notes: note.value || "",
    lastTab: lastTabId,
    bookmarks: safeJson<Bookmark[]>(bookmarks.value, []),
    checklistDone: safeJson<string[]>(checklistDone.value, []),
  };
}

export async function saveOpenMode(value: OpenMode) {
  await Preferences.set({ key: KEYS.openMode, value });
}
export async function saveFavorites(value: string[]) {
  await Preferences.set({ key: KEYS.favorites, value: JSON.stringify(value) });
}
export async function saveRecent(value: string[]) {
  await Preferences.set({ key: KEYS.recent, value: JSON.stringify(value.slice(0, 16)) });
}
export async function saveNotes(value: string) {
  await Preferences.set({ key: KEYS.notes, value });
}
export async function saveLastTab(value: TabId) {
  await Preferences.set({ key: KEYS.lastTab, value });
}
export async function saveBookmarks(value: Bookmark[]) {
  await Preferences.set({ key: KEYS.bookmarks, value: JSON.stringify(value.slice(0, 50)) });
}
export async function saveChecklistDone(value: string[]) {
  await Preferences.set({ key: KEYS.checklistDone, value: JSON.stringify(value) });
}
export async function markOnboarded() {
  await Preferences.set({ key: KEYS.onboard, value: "1" });
  await Preferences.set({ key: KEYS.seenVersion, value: APP_VERSION });
}
export async function markVersionSeen() {
  await Preferences.set({ key: KEYS.seenVersion, value: APP_VERSION });
}
export async function resetAllLocalData() {
  await Preferences.clear();
}

export { DEFAULT_FAVORITES, KEYS };
