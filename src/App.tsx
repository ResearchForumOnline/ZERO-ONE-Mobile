import { useCallback, useEffect, useMemo, useState } from "react";
import { App as CapApp } from "@capacitor/app";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { AppCard } from "./components/AppCard";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { IconGrid, IconMore, IconNote, IconSearch, IconSpark, IconWrench } from "./components/Icons";
import { Toast } from "./components/Toast";
import { Workspace } from "./components/Workspace";
import { useAppState } from "./hooks/usePersistedState";
import {
  ALL_APPS,
  APP_BUILD,
  APP_VERSION,
  ASSISTANT_FAQ,
  CHANGELOG,
  CORE_APPS,
  GETTING_STARTED,
  LINKS,
  SECURITY_CHECKLIST,
  TOOLS,
  appById,
  categoryLabel,
  matchesAppQuery,
  probeLabel,
} from "./lib/catalog";
import {
  copyText,
  formatWhen,
  isNative,
  lightTap,
  openExternal,
  platformLabel,
  probeUrl,
  shareInstallLink,
  shareText,
  wordCount,
} from "./lib/platform";
import type { AppCategory, ProbeResult, ReleaseInfo, TabId } from "./lib/types";

function useOnline() {
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

function Onboarding({ onDone }: { onDone: () => void }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ob-title">
      <div className="modal-card onboard">
        <img className="brand-logo lg" src="./logo.png" alt="ZERO ONE" width={72} height={72} />
        <p className="eyebrow">ZERO ONE · {APP_VERSION}</p>
        <h1 id="ob-title">One home for your TalkToAI apps</h1>
        <p className="muted center-text">
          Open AI, mail, and calls without hunting bookmarks. Favorites, notes, and service checks stay on this device.
        </p>
        <div className="feature-grid">
          <div>
            <strong>Core apps</strong>
            <span>OpenZero, ZeroThink, ZMail, CallChat</span>
          </div>
          <div>
            <strong>Tools</strong>
            <span>Service checks, security basics, share</span>
          </div>
          <div>
            <strong>Private notes</strong>
            <span>Stored only on this phone or browser</span>
          </div>
          <div>
            <strong>Help</strong>
            <span>Short answers — deep AI is in OpenZero</span>
          </div>
        </div>
        <button type="button" className="btn primary block" onClick={onDone}>
          Continue
        </button>
      </div>
    </div>
  );
}

function WhatsNew({ onDone }: { onDone: () => void }) {
  const entry = CHANGELOG[0];
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="wn-title">
      <div className="modal-card">
        <p className="eyebrow">WHAT’S NEW · {entry.version}</p>
        <h1 id="wn-title">ZERO ONE {entry.version}</h1>
        <p className="muted">{entry.date}</p>
        <ul className="checklist">
          {entry.highlights.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <button type="button" className="btn primary block" onClick={onDone}>
          Got it
        </button>
      </div>
    </div>
  );
}

function AppShell() {
  const online = useOnline();
  const state = useAppState();
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AppCategory>("all");
  const [probes, setProbes] = useState<Record<string, ProbeResult>>({});
  const [probeRanAt, setProbeRanAt] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantQ, setAssistantQ] = useState<string | null>(null);
  const [assistantFilter, setAssistantFilter] = useState("");
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [gettingStartedOpen, setGettingStartedOpen] = useState(false);
  const [whatsNewForced, setWhatsNewForced] = useState(false);
  const [release, setRelease] = useState<ReleaseInfo | null>(null);
  const [customUrl, setCustomUrl] = useState("https://");
  const [notesSavedFlash, setNotesSavedFlash] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2600);
  }, []);

  const releaseLine = release
    ? `Desktop ${release.desktopVersion} · Mobile ${release.mobileVersion}`
    : `Mobile ${APP_VERSION}`;

  useEffect(() => {
    void (async () => {
      try {
        if (isNative()) {
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: "#05070b" });
          await SplashScreen.hide();
        }
      } catch {
        /* optional plugins */
      }
      try {
        const res = await fetch(LINKS.statusJson, { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          setRelease({
            desktopVersion: json.desktop?.version || "—",
            mobileVersion: json.mobile?.version || APP_VERSION,
            apkUrl: json.mobile?.apk || LINKS.latestApk,
            aabUrl: json.mobile?.aab || "",
            sha256Apk: json.mobile?.sha256_apk,
            updated: json.updated,
          });
        }
      } catch {
        setRelease({
          desktopVersion: "—",
          mobileVersion: APP_VERSION,
          apkUrl: LINKS.latestApk,
          aabUrl: "",
        });
      }
    })();
  }, []);

  // Escape closes sheets
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAssistantOpen(false);
      setChecklistOpen(false);
      setBookmarksOpen(false);
      setGettingStartedOpen(false);
      setWhatsNewForced(false);
      setConfirmReset(false);
      if (activeAppId) setActiveAppId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeAppId]);

  useEffect(() => {
    if (!isNative()) return;
    let handle: { remove: () => Promise<void> } | undefined;
    void CapApp.addListener("backButton", ({ canGoBack }) => {
      if (activeAppId) {
        setActiveAppId(null);
        return;
      }
      if (confirmReset) {
        setConfirmReset(false);
        return;
      }
      if (assistantOpen) {
        setAssistantOpen(false);
        return;
      }
      if (checklistOpen) {
        setChecklistOpen(false);
        return;
      }
      if (bookmarksOpen) {
        setBookmarksOpen(false);
        return;
      }
      if (gettingStartedOpen) {
        setGettingStartedOpen(false);
        return;
      }
      if (whatsNewForced || state.showWhatsNew) {
        void state.dismissWhatsNew();
        setWhatsNewForced(false);
        return;
      }
      if (state.tab !== "home") {
        state.setTab("home");
        return;
      }
      if (!canGoBack) void CapApp.exitApp();
    }).then((listener) => {
      handle = listener;
    });
    return () => {
      void handle?.remove();
    };
  }, [
    activeAppId,
    assistantOpen,
    checklistOpen,
    bookmarksOpen,
    gettingStartedOpen,
    whatsNewForced,
    confirmReset,
    state,
  ]);

  // Notes save flash
  useEffect(() => {
    if (!state.ready) return;
    setNotesSavedFlash(true);
    const t = window.setTimeout(() => setNotesSavedFlash(false), 900);
    return () => window.clearTimeout(t);
  }, [state.notes, state.ready]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_APPS.filter((app) => {
      if (category !== "all" && app.category !== category) return false;
      return matchesAppQuery(app, q);
    });
  }, [query, category]);

  const filteredFaq = useMemo(() => {
    const q = assistantFilter.trim().toLowerCase();
    if (!q) return ASSISTANT_FAQ;
    return ASSISTANT_FAQ.filter((item) =>
      `${item.q} ${item.a} ${(item.tags || []).join(" ")}`.toLowerCase().includes(q),
    );
  }, [assistantFilter]);

  const openApp = useCallback(
    async (id: string) => {
      await lightTap();
      setActiveAppId(id);
      state.pushRecent(id);
    },
    [state],
  );

  const runProbes = useCallback(async () => {
    await lightTap();
    const next: Record<string, ProbeResult> = {};
    for (const app of CORE_APPS) next[app.id] = { state: "checking" };
    setProbes(next);
    await Promise.all(
      CORE_APPS.map(async (app) => {
        const result = await probeUrl(app.url);
        setProbes((prev) => ({
          ...prev,
          [app.id]: {
            state: result.ok ? "reachable" : "unreachable",
            ms: result.ms,
            checkedAt: new Date().toISOString(),
          },
        }));
      }),
    );
    setProbeRanAt(new Date().toISOString());
    showToast("Service check finished");
  }, [showToast]);

  // Auto-run probes once when online and home is ready
  useEffect(() => {
    if (!state.ready || !online || probeRanAt) return;
    if (state.tab !== "home") return;
    const t = window.setTimeout(() => {
      void runProbes();
    }, 600);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.ready, online, state.tab]);

  const runTool = useCallback(
    async (id: string) => {
      await lightTap();
      const tool = TOOLS.find((item) => item.id === id);
      if (!tool) return;
      switch (tool.action) {
        case "status":
          state.setTab("tools");
          await runProbes();
          break;
        case "checklist":
          setChecklistOpen(true);
          break;
        case "bookmarks":
          setBookmarksOpen(true);
          break;
        case "gettingstarted":
          setGettingStartedOpen(true);
          break;
        case "whatsnew":
          setWhatsNewForced(true);
          break;
        case "share":
          try {
            const mode = await shareInstallLink();
            showToast(mode === "shared" ? "Share sheet opened" : "Install link copied");
          } catch {
            showToast("Share cancelled");
          }
          break;
        case "copy":
          if (tool.url) {
            await copyText(tool.url);
            showToast("Copied to clipboard");
          }
          break;
        case "notes":
          state.setTab("notes");
          break;
        case "desktop":
        case "open":
          if (tool.url) await openExternal(tool.url);
          break;
        default:
          break;
      }
    },
    [runProbes, showToast, state],
  );

  const statusSummary = useMemo(() => {
    const values = CORE_APPS.map((a) => probes[a.id]?.state);
    if (values.some((v) => v === "checking")) return { label: "Checking services…", tone: "checking" as const };
    if (values.every((v) => !v || v === "idle")) return { label: "Services not checked yet", tone: "idle" as const };
    const bad = values.filter((v) => v === "unreachable").length;
    const good = values.filter((v) => v === "reachable").length;
    if (bad === 0 && good > 0)
      return { label: `All ${good} core services reachable`, tone: "ok" as const };
    if (good === 0 && bad > 0)
      return { label: "Core services unreachable — check network", tone: "bad" as const };
    return { label: `${good} reachable · ${bad} unreachable`, tone: "mixed" as const };
  }, [probes]);

  const activeApp = activeAppId ? appById(activeAppId) : null;
  const showWhatsNewModal = (state.showWhatsNew || whatsNewForced) && !state.showOnboard;

  if (!state.ready) {
    return (
      <div className="boot">
        <img className="brand-logo lg" src="./logo.png" alt="ZERO ONE" width={72} height={72} />
        <strong>Starting ZERO ONE…</strong>
        <p className="muted">Loading your favorites and notes</p>
      </div>
    );
  }

  if (activeApp) {
    return (
      <div className="shell">
        <Workspace
          app={activeApp}
          openMode={state.openMode}
          isFavorite={state.favorites.includes(activeApp.id)}
          onBack={() => setActiveAppId(null)}
          onToggleFavorite={() => {
            const was = state.favorites.includes(activeApp.id);
            state.toggleFavorite(activeApp.id);
            showToast(was ? "Removed from favorites" : "Added to favorites");
          }}
          onBookmark={() => {
            state.addBookmark(activeApp.name, activeApp.url);
            showToast("Saved to bookmarks");
          }}
        />
        <Toast message={toast} />
      </div>
    );
  }

  return (
    <div className="shell">
      {state.showOnboard && (
        <Onboarding
          onDone={async () => {
            await lightTap();
            await state.completeOnboard();
          }}
        />
      )}

      {showWhatsNewModal && (
        <WhatsNew
          onDone={async () => {
            await lightTap();
            await state.dismissWhatsNew();
            setWhatsNewForced(false);
          }}
        />
      )}

      {!online && (
        <div className="banner warn" role="status">
          You are offline. Notes still work. Apps need a connection.
        </div>
      )}

      <header className="topbar">
        <div className="topbar-brand">
          <img className="brand-logo" src="./logo.png" alt="ZERO ONE" width={48} height={48} />
          <div>
            <p className="eyebrow">ZERO ONE · {platformLabel()}</p>
            <h1>Command center</h1>
            <p className="subline">{releaseLine}</p>
          </div>
        </div>
        <button
          type="button"
          className="btn assist"
          onClick={() => {
            void lightTap();
            setAssistantOpen(true);
          }}
        >
          Help
        </button>
      </header>

      <main className="content">
        {state.tab === "home" && (
          <section className="pane" aria-label="Home">
            <div className="hero">
              <img className="brand-logo" src="./logo.png" alt="" width={48} height={48} />
              <div>
                <strong>AI, mail, and calls — ready to open</strong>
                <p>
                  Star what you use, check services when something feels slow, and keep private notes on this device.
                </p>
              </div>
            </div>

            <div className={`status-strip tone-${statusSummary.tone}`} role="status">
              <div>
                <strong>{statusSummary.label}</strong>
                {probeRanAt && <span className="muted"> · {formatWhen(probeRanAt)}</span>}
              </div>
              <button type="button" className="btn ghost compact" onClick={() => void runProbes()}>
                Check now
              </button>
            </div>

            <div className="quick-actions" role="group" aria-label="Quick actions">
              <button type="button" onClick={() => void runProbes()}>
                Check services
              </button>
              <button type="button" onClick={() => void runTool("share")}>
                Share
              </button>
              <button type="button" onClick={() => setGettingStartedOpen(true)}>
                Start here
              </button>
              <button type="button" onClick={() => void openExternal(LINKS.installHub)}>
                Install hub
              </button>
            </div>

            <h2 className="section-title">Favorites</h2>
            {state.favorites.length === 0 ? (
              <p className="empty">No favorites yet. Open Apps and tap the star on anything you use often.</p>
            ) : (
              <div className="app-grid">
                {state.favorites.map((id) => {
                  const app = appById(id);
                  if (!app) return null;
                  return (
                    <AppCard
                      key={id}
                      app={app}
                      favorite
                      probe={probes[app.id]}
                      onOpen={() => void openApp(id)}
                      onToggleFavorite={() => {
                        state.toggleFavorite(id);
                        showToast("Removed from favorites");
                      }}
                      disabled={!online}
                    />
                  );
                })}
              </div>
            )}

            {state.recent.length > 0 && (
              <>
                <div className="section-row">
                  <h2 className="section-title">Recent</h2>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => {
                      state.clearRecent();
                      showToast("Recent list cleared");
                    }}
                  >
                    Clear
                  </button>
                </div>
                <div className="chips">
                  {state.recent.map((id) => {
                    const app = appById(id);
                    if (!app) return null;
                    return (
                      <button key={id} type="button" className="chip" onClick={() => void openApp(id)}>
                        {app.name}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <h2 className="section-title">Core apps</h2>
            <div className="app-grid">
              {CORE_APPS.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  favorite={state.favorites.includes(app.id)}
                  probe={probes[app.id]}
                  onOpen={() => void openApp(app.id)}
                  onToggleFavorite={() => {
                    const was = state.favorites.includes(app.id);
                    state.toggleFavorite(app.id);
                    showToast(was ? "Removed from favorites" : "Added to favorites");
                  }}
                  disabled={!online}
                />
              ))}
            </div>

            <button type="button" className="btn ghost block" onClick={() => state.setTab("apps")}>
              Browse all {ALL_APPS.length} apps →
            </button>
          </section>
        )}

        {state.tab === "apps" && (
          <section className="pane" aria-label="Apps">
            <label className="search-wrap">
              <IconSearch />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by name or topic…"
                aria-label="Search apps"
                autoCapitalize="off"
                autoCorrect="off"
              />
              {query && (
                <button type="button" className="clear-search" onClick={() => setQuery("")} aria-label="Clear search">
                  ×
                </button>
              )}
            </label>
            <div className="chips wrap" role="tablist" aria-label="Categories">
              {(["all", "ai", "comms", "work", "learn", "secure", "tools"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip ${category === item ? "active" : ""}`}
                  onClick={() => setCategory(item)}
                >
                  {categoryLabel(item)}
                </button>
              ))}
            </div>
            <div className="app-grid">
              {filteredApps.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  favorite={state.favorites.includes(app.id)}
                  onOpen={() => void openApp(app.id)}
                  onToggleFavorite={() => {
                    const was = state.favorites.includes(app.id);
                    state.toggleFavorite(app.id);
                    showToast(was ? "Removed from favorites" : "Added to favorites");
                  }}
                  disabled={!online}
                />
              ))}
            </div>
            {filteredApps.length === 0 && (
              <p className="empty">No apps match “{query}”. Try AI, mail, docs, or desktop.</p>
            )}

            <div className="panel">
              <h3>Open any HTTPS link</h3>
              <p className="muted">http:// is blocked on purpose. Valid links are also saved to bookmarks.</p>
              <div className="url-row">
                <input
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  aria-label="Custom HTTPS URL"
                  placeholder="https://example.com"
                  inputMode="url"
                />
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => {
                    try {
                      const url = new URL(customUrl.trim());
                      if (url.protocol !== "https:") throw new Error("HTTPS only");
                      state.addBookmark(url.hostname, url.toString());
                      void openExternal(url.toString());
                      showToast("Opened and bookmarked");
                    } catch {
                      showToast("Enter a valid https:// URL");
                    }
                  }}
                >
                  Go
                </button>
              </div>
            </div>
          </section>
        )}

        {state.tab === "tools" && (
          <section className="pane" aria-label="Tools">
            <h2 className="section-title">Tools</h2>
            <p className="muted intro-line">
              Checks and shortcuts for operators. Service checks measure network reachability, not full account health.
            </p>
            <div className="tool-list">
              {TOOLS.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  className="tool-card"
                  style={{ borderColor: `${tool.accent}40` }}
                  onClick={() => void runTool(tool.id)}
                >
                  <strong style={{ color: tool.accent }}>{tool.name}</strong>
                  <span>{tool.description}</span>
                </button>
              ))}
            </div>

            <h2 className="section-title">Core service status</h2>
            <div className="probe-list">
              {CORE_APPS.map((app) => {
                const probe = probes[app.id];
                return (
                  <div key={app.id} className="probe-row">
                    <span>{app.name}</span>
                    <em className={`probe ${probe?.state || "idle"}`}>
                      {probeLabel(probe?.state)}
                      {probe?.ms != null ? ` · ${probe.ms}ms` : ""}
                    </em>
                  </div>
                );
              })}
            </div>
            <button type="button" className="btn primary block" onClick={() => void runProbes()}>
              Run service check
            </button>
          </section>
        )}

        {state.tab === "notes" && (
          <section className="pane" aria-label="Notes">
            <div className="section-row">
              <h2 className="section-title">Private notes</h2>
              <span className={`save-pill ${notesSavedFlash ? "flash" : ""}`}>
                {notesSavedFlash ? "Saved" : `${wordCount(state.notes)} words`}
              </span>
            </div>
            <p className="muted">
              Stored only on this device (OS preferences / browser storage). Not uploaded to TalkToAI servers by this
              shell.
            </p>
            <textarea
              className="notes"
              value={state.notes}
              onChange={(event) => state.setNotes(event.target.value)}
              rows={16}
              placeholder="Ideas, account reminders, meeting notes…"
              aria-label="Private notes"
            />
            <div className="btn-row">
              <button
                type="button"
                className="btn ghost"
                onClick={async () => {
                  await copyText(state.notes);
                  showToast(state.notes ? "Notes copied" : "Nothing to copy");
                }}
              >
                Copy
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={async () => {
                  try {
                    const mode = await shareText("ZERO ONE notes", state.notes || "(empty notes)");
                    showToast(mode === "shared" ? "Share sheet opened" : "Notes copied");
                  } catch {
                    showToast("Share cancelled");
                  }
                }}
              >
                Share
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  if (!state.notes.trim()) {
                    showToast("Notes already empty");
                    return;
                  }
                  if (window.confirm("Clear all notes on this device?")) {
                    state.setNotes("");
                    showToast("Notes cleared");
                  }
                }}
              >
                Clear
              </button>
              <button type="button" className="btn ghost" onClick={() => setBookmarksOpen(true)}>
                Bookmarks ({state.bookmarks.length})
              </button>
            </div>
          </section>
        )}

        {state.tab === "more" && (
          <section className="pane" aria-label="More">
            <h2 className="section-title">Settings</h2>
            <div className="panel">
              <label className="setting">
                <span>Open workspaces in</span>
                <select
                  value={state.openMode}
                  onChange={(event) => state.setOpenMode(event.target.value as "embed" | "sheet")}
                >
                  <option value="embed">In-app page (web only)</option>
                  <option value="sheet">System browser (recommended for logins)</option>
                </select>
              </label>
              <p className="muted">
                On Android and iPhone, workspaces always open in a secure browser sheet so sign-in works reliably.
              </p>
            </div>

            <div className="panel">
              <p>
                <strong>Version</strong> {APP_VERSION} · build {APP_BUILD}
              </p>
              <p className="muted">
                {platformLabel()} · {isNative() ? "Native app" : "Web app (PWA)"}
                {release?.updated ? ` · status updated ${release.updated.slice(0, 10)}` : ""}
              </p>
              {release?.sha256Apk && (
                <p className="hash-line muted">
                  Latest APK SHA-256: <code>{release.sha256Apk.slice(0, 16)}…</code>
                </p>
              )}
              <button type="button" className="btn ghost block" onClick={() => setWhatsNewForced(true)}>
                What’s new in {APP_VERSION}
              </button>
              <button type="button" className="btn ghost block" onClick={() => setGettingStartedOpen(true)}>
                Getting started
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.latestApk)}>
                Download Android APK
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.installHub)}>
                Install hub + QR codes
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.desktop)}>
                Desktop downloads
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.mobilePrivacy)}>
                Privacy
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.sourceMobile)}>
                Mobile source code
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.sourceDesktop)}>
                Desktop source code
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.playKit)}>
                Play Console kit
              </button>
            </div>

            <div className="panel danger">
              <strong>Reset local data</strong>
              <p className="muted">
                Clears favorites, recents, notes, bookmarks, and onboarding on this device only. Remote accounts are
                not deleted.
              </p>
              <button type="button" className="btn ghost" onClick={() => setConfirmReset(true)}>
                Reset this device…
              </button>
            </div>
          </section>
        )}
      </main>

      <nav className="tabbar" aria-label="Main navigation">
        {(
          [
            ["home", "Home", <IconSpark key="h" />],
            ["apps", "Apps", <IconGrid key="a" />],
            ["tools", "Tools", <IconWrench key="t" />],
            ["notes", "Notes", <IconNote key="n" />],
            ["more", "More", <IconMore key="m" />],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            className={state.tab === id ? "active" : ""}
            onClick={() => {
              void lightTap();
              state.setTab(id as TabId);
            }}
          >
            {icon}
            <small>{label}</small>
          </button>
        ))}
      </nav>

      {assistantOpen && (
        <div className="modal-backdrop" onClick={() => setAssistantOpen(false)}>
          <div className="sheet" role="dialog" aria-label="Help" onClick={(e) => e.stopPropagation()}>
            <header className="sheet-head">
              <strong>Help</strong>
              <button type="button" className="btn ghost" onClick={() => setAssistantOpen(false)}>
                Close
              </button>
            </header>
            <p className="muted">Short answers about ZERO ONE. For real AI chat, open OpenZero or ZeroThink.</p>
            <label className="search-wrap sheet-search">
              <IconSearch />
              <input
                value={assistantFilter}
                onChange={(e) => setAssistantFilter(e.target.value)}
                placeholder="Search help…"
                aria-label="Search help"
              />
            </label>
            <div className="faq-list">
              {filteredFaq.map((item) => (
                <button
                  key={item.q}
                  type="button"
                  className={`faq ${assistantQ === item.q ? "open" : ""}`}
                  onClick={() => setAssistantQ(assistantQ === item.q ? null : item.q)}
                >
                  <strong>{item.q}</strong>
                  {assistantQ === item.q && (
                    <>
                      <span>{item.a}</span>
                      {item.link && (
                        <em
                          className="linkish"
                          onClick={(event) => {
                            event.stopPropagation();
                            void openExternal(item.link!);
                          }}
                        >
                          Open related page →
                        </em>
                      )}
                    </>
                  )}
                </button>
              ))}
              {filteredFaq.length === 0 && <p className="empty">No help topics match that search.</p>}
            </div>
            <div className="btn-row">
              <button type="button" className="btn primary" onClick={() => void openApp("openzero")}>
                Open OpenZero
              </button>
              <button type="button" className="btn ghost" onClick={() => void openApp("zerothink")}>
                Open ZeroThink
              </button>
            </div>
          </div>
        </div>
      )}

      {checklistOpen && (
        <div className="modal-backdrop" onClick={() => setChecklistOpen(false)}>
          <div className="sheet" role="dialog" aria-label="Security basics" onClick={(e) => e.stopPropagation()}>
            <header className="sheet-head">
              <strong>Security basics</strong>
              <button type="button" className="btn ghost" onClick={() => setChecklistOpen(false)}>
                Close
              </button>
            </header>
            <ul className="checklist">
              {SECURITY_CHECKLIST.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {gettingStartedOpen && (
        <div className="modal-backdrop" onClick={() => setGettingStartedOpen(false)}>
          <div className="sheet" role="dialog" aria-label="Getting started" onClick={(e) => e.stopPropagation()}>
            <header className="sheet-head">
              <strong>Getting started</strong>
              <button type="button" className="btn ghost" onClick={() => setGettingStartedOpen(false)}>
                Close
              </button>
            </header>
            <div className="gs-list">
              {GETTING_STARTED.map((item) => {
                const done = state.checklistDone.includes(item.title);
                return (
                  <button
                    key={item.title}
                    type="button"
                    className={`gs-item ${done ? "done" : ""}`}
                    onClick={() => state.toggleChecklistItem(item.title)}
                  >
                    <span className="gs-check" aria-hidden="true">
                      {done ? "✓" : ""}
                    </span>
                    <span>
                      <strong>{item.title}</strong>
                      <small>{item.body}</small>
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="muted">
              {state.checklistDone.length}/{GETTING_STARTED.length} marked done — taps only mark progress on this
              device.
            </p>
          </div>
        </div>
      )}

      {bookmarksOpen && (
        <div className="modal-backdrop" onClick={() => setBookmarksOpen(false)}>
          <div className="sheet" role="dialog" aria-label="Bookmarks" onClick={(e) => e.stopPropagation()}>
            <header className="sheet-head">
              <strong>Bookmarks</strong>
              <button type="button" className="btn ghost" onClick={() => setBookmarksOpen(false)}>
                Close
              </button>
            </header>
            {state.bookmarks.length === 0 ? (
              <p className="empty">
                No bookmarks yet. Open an app and tap Save, or paste an HTTPS URL under Apps.
              </p>
            ) : (
              <div className="bookmark-list">
                {state.bookmarks.map((item) => (
                  <div key={item.id} className="bookmark-row">
                    <button type="button" className="bookmark-main" onClick={() => void openExternal(item.url)}>
                      <strong>{item.title}</strong>
                      <small>{item.url}</small>
                    </button>
                    <button type="button" className="btn ghost" onClick={() => state.removeBookmark(item.id)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="modal-backdrop" onClick={() => setConfirmReset(false)}>
          <div className="modal-card" role="dialog" aria-labelledby="reset-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="reset-title">Reset this device?</h2>
            <p className="muted">
              This clears favorites, recents, notes, bookmarks, and onboarding stored on this device. It does not
              delete your OpenZero, ZMail, or other online accounts.
            </p>
            <div className="btn-row">
              <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn danger-solid"
                onClick={async () => {
                  await state.resetLocal();
                  setConfirmReset(false);
                  showToast("Local data reset");
                }}
              >
                Reset local data
              </button>
            </div>
          </div>
        </div>
      )}

      <Toast message={toast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
