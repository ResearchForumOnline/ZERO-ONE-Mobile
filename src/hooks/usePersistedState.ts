import { useEffect, useState } from "react";
import {
  DEFAULT_FAVORITES,
  loadPreferences,
  markOnboarded,
  resetAllLocalData,
  saveBookmarks,
  saveFavorites,
  saveLastTab,
  saveNotes,
  saveOpenMode,
  saveRecent,
} from "../lib/storage";
import type { Bookmark, OpenMode, TabId } from "../lib/types";

export function useAppState() {
  const [ready, setReady] = useState(false);
  const [showOnboard, setShowOnboard] = useState(false);
  const [openMode, setOpenMode] = useState<OpenMode>("embed");
  const [favorites, setFavorites] = useState<string[]>(DEFAULT_FAVORITES);
  const [recent, setRecent] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [tab, setTab] = useState<TabId>("home");
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  useEffect(() => {
    void (async () => {
      const data = await loadPreferences();
      setShowOnboard(data.needsOnboard);
      setOpenMode(data.openMode);
      setFavorites(data.favorites.length ? data.favorites : DEFAULT_FAVORITES);
      setRecent(data.recent);
      setNotes(data.notes);
      setTab(data.lastTab);
      setBookmarks(data.bookmarks);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    void saveOpenMode(openMode);
  }, [openMode, ready]);
  useEffect(() => {
    if (!ready) return;
    void saveFavorites(favorites);
  }, [favorites, ready]);
  useEffect(() => {
    if (!ready) return;
    void saveRecent(recent);
  }, [recent, ready]);
  useEffect(() => {
    if (!ready) return;
    void saveNotes(notes);
  }, [notes, ready]);
  useEffect(() => {
    if (!ready) return;
    void saveLastTab(tab);
  }, [tab, ready]);
  useEffect(() => {
    if (!ready) return;
    void saveBookmarks(bookmarks);
  }, [bookmarks, ready]);

  const completeOnboard = async () => {
    await markOnboarded();
    setShowOnboard(false);
  };

  const resetLocal = async () => {
    await resetAllLocalData();
    setFavorites(DEFAULT_FAVORITES);
    setRecent([]);
    setNotes("");
    setBookmarks([]);
    setOpenMode("embed");
    setTab("home");
    setShowOnboard(true);
  };

  const pushRecent = (id: string) => {
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 16));
  };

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

  return {
    ready,
    showOnboard,
    completeOnboard,
    openMode,
    setOpenMode,
    favorites,
    toggleFavorite,
    recent,
    pushRecent,
    notes,
    setNotes,
    tab,
    setTab,
    bookmarks,
    addBookmark,
    removeBookmark,
    resetLocal,
  };
}
