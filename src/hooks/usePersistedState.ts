import { useEffect, useRef, useState } from "react";
import {
  DEFAULT_FAVORITES,
  loadPreferences,
  markOnboarded,
  markVersionSeen,
  resetAllLocalData,
  saveBookmarks,
  saveChecklistDone,
  saveFavorites,
  saveLastTab,
  saveNotes,
  saveOpenMode,
  saveRecent,
} from "../lib/storage";
import type { Bookmark, OpenMode, TabId } from "../lib/types";

export function useAppState() {
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [noteStatus, setNoteStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const noteVersion = useRef(0);
  const initial = useRef<Awaited<ReturnType<typeof loadPreferences>> | null>(null);
  const [showOnboard, setShowOnboard] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [openMode, setOpenMode] = useState<OpenMode>("embed");
  const [favorites, setFavorites] = useState<string[]>(DEFAULT_FAVORITES);
  const [recent, setRecent] = useState<string[]>([]);
  const [notes, setNoteText] = useState("");
  const [tab, setTab] = useState<TabId>("home");
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [checklistDone, setChecklistDone] = useState<string[]>([]);

  useEffect(() => {
    let current = true;
    setLoadError(false);
    void loadPreferences().then(data => {
      if (!current) return;
      initial.current = data;
      setShowOnboard(data.needsOnboard);
      setShowWhatsNew(data.needsWhatsNew);
      setOpenMode(data.openMode);
      setFavorites(data.favorites);
      setRecent(data.recent);
      setNoteText(data.notes);
      setTab(data.lastTab);
      setBookmarks(data.bookmarks);
      setChecklistDone(data.checklistDone);
      setReady(true);
    }).catch(() => { if (current) setLoadError(true); });
    return () => { current = false; };
  }, [attempt]);

  useEffect(() => {
    const last = initial.current;
    if (!ready || !last) return;
    const failed = () => setSaveError(true);
    if (last.openMode !== openMode) void saveOpenMode(openMode).catch(failed);
    if (last.favorites !== favorites) void saveFavorites(favorites).catch(failed);
    if (last.recent !== recent) void saveRecent(recent).catch(failed);
    if (last.lastTab !== tab) void saveLastTab(tab).catch(failed);
    if (last.bookmarks !== bookmarks) void saveBookmarks(bookmarks).catch(failed);
    if (last.checklistDone !== checklistDone) void saveChecklistDone(checklistDone).catch(failed);
    initial.current = { ...last, openMode, favorites, recent, lastTab: tab, bookmarks, checklistDone };
  }, [ready, openMode, favorites, recent, tab, bookmarks, checklistDone]);

  const setNotes = (value: string) => {
    setNoteText(value);
    const version = ++noteVersion.current;
    setNoteStatus("saving");
    void saveNotes(value).then(
      () => { if (version === noteVersion.current) setNoteStatus("saved"); },
      () => { if (version === noteVersion.current) setNoteStatus("error"); },
    );
  };

  const completeOnboard = async () => {
    await markOnboarded().catch(() => setSaveError(true));
    setShowOnboard(false);
    setShowWhatsNew(false);
  };

  const dismissWhatsNew = async () => {
    await markVersionSeen().catch(() => setSaveError(true));
    setShowWhatsNew(false);
  };

  const resetLocal = async () => {
    try { await resetAllLocalData(); }
    catch { setSaveError(true); return false; }
    noteVersion.current++;
    setNoteStatus("idle");
    setSaveError(false);
    setNoteText("");
    initial.current = null;
    setReady(false);
    setAttempt(n => n + 1);
    return true;
  };

  const pushRecent = (id: string) => {
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 16));
  };

  const clearRecent = () => setRecent([]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const addBookmark = (title: string, url: string) => {
    const item: Bookmark = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: title.slice(0, 80) || url,
      url,
      createdAt: new Date().toISOString(),
    };
    setBookmarks((prev) => [item, ...prev.filter((b) => b.url !== url)].slice(0, 50));
    return item;
  };

  const removeBookmark = (id: string) => {
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const toggleChecklistItem = (title: string) => {
    setChecklistDone((prev) =>
      prev.includes(title) ? prev.filter((x) => x !== title) : [...prev, title],
    );
  };

  return {
    ready,
    loadError,
    retryLoad: () => setAttempt(n => n + 1),
    saveError,
    noteStatus,
    showOnboard,
    completeOnboard,
    showWhatsNew,
    dismissWhatsNew,
    openMode,
    setOpenMode,
    favorites,
    toggleFavorite,
    recent,
    pushRecent,
    clearRecent,
    notes,
    setNotes,
    tab,
    setTab,
    bookmarks,
    addBookmark,
    removeBookmark,
    checklistDone,
    toggleChecklistItem,
    resetLocal,
  };
}
