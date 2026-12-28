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

const DEFAULT_FAVORITES = ["openzero", "zerothink", "talk-code", "callchat"];

function readList<T>(raw: string | null, valid: (item: unknown) => item is T, fallback: T[] = []): T[] {
  if (raw === null) return fallback;
  try {
    const decoded: unknown = JSON.parse(raw);
    return Array.isArray(decoded) ? decoded.filter(valid) : fallback;
  } catch {
    return fallback;
  }
}

const validName = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

export function validBookmark(value: unknown): value is Bookmark {
  if (!value || typeof value !== "object") return false;
  const b = value as Partial<Bookmark>;
  if (!validName(b.id) || !validName(b.title) || !validName(b.createdAt) || !validName(b.url)) return false;
  try {
    const url = new URL(b.url);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch { return false; }
}

// Serialize plugin writes. A slow native write must never replace a newer
// edit or finish after reset. Failure of one operation cannot block retries.
let pending = Promise.resolve();
function enqueue(operation: () => Promise<void>): Promise<void> {
  const next = pending.then(operation);
  pending = next.catch(() => {});
  return next;
}
function put(key: string, value: string) {
  return enqueue(() => Preferences.set({ key, value }));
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
    favorites: [...new Set(readList(fav.value, validName, DEFAULT_FAVORITES))],
    recent: [...new Set(readList(rec.value, validName))].slice(0, 16),
    notes: note.value || "",
    lastTab: lastTabId,
    bookmarks: readList(bookmarks.value, validBookmark).slice(0, 50),
    checklistDone: [...new Set(readList(checklistDone.value, validName))],
  };
}

export async function saveOpenMode(value: OpenMode) {
  await put(KEYS.openMode, value);
}
export async function saveFavorites(value: string[]) {
  await put(KEYS.favorites, JSON.stringify(value));
}
export async function saveRecent(value: string[]) {
  await put(KEYS.recent, JSON.stringify(value.slice(0, 16)));
}
export async function saveNotes(value: string) {
  await put(KEYS.notes, value);
}
export async function saveLastTab(value: TabId) {
  await put(KEYS.lastTab, value);
}
export async function saveBookmarks(value: Bookmark[]) {
  await put(KEYS.bookmarks, JSON.stringify(value.filter(validBookmark).slice(0, 50)));
}
export async function saveChecklistDone(value: string[]) {
  await put(KEYS.checklistDone, JSON.stringify(value));
}
export async function markOnboarded() {
  await enqueue(async () => {
    await Preferences.set({ key: KEYS.onboard, value: "1" });
    await Preferences.set({ key: KEYS.seenVersion, value: APP_VERSION });
  });
}
export async function markVersionSeen() {
  await put(KEYS.seenVersion, APP_VERSION);
}
export async function resetAllLocalData() {
  await enqueue(async () => {
    for (const key of Object.values(KEYS)) await Preferences.remove({ key });
  });
}

export { DEFAULT_FAVORITES, KEYS };
