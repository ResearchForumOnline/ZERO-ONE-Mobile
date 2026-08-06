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
  CORE_APPS,
  LINKS,
  SECURITY_CHECKLIST,
  TOOLS,
  appById,
  categoryLabel,
} from "./lib/catalog";
import { copyText, isNative, lightTap, openExternal, platformLabel, probeUrl, shareInstallLink } from "./lib/platform";
import type { AppCategory, ProbeResult, TabId } from "./lib/types";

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
        <h1 id="ob-title">A proper command center for the TalkToAI stack.</h1>
        <div className="feature-grid">
          <div><strong>14+ apps</strong><span>AI, mail, calls, shop, docs, panel, research</span></div>
          <div><strong>Tools</strong><span>Status probes, security checklist, share</span></div>
          <div><strong>Notes &amp; bookmarks</strong><span>Private, on this device only</span></div>
          <div><strong>Assistant</strong><span>Clear answers + deep links</span></div>
        </div>
        <button type="button" className="btn primary block" onClick={onDone}>
          Enter command center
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
  const [toast, setToast] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantQ, setAssistantQ] = useState<string | null>(null);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [releaseLine, setReleaseLine] = useState("");
  const [customUrl, setCustomUrl] = useState("https://");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2400);
  }, []);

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
          setReleaseLine(`Desktop ${json.desktop?.version || "—"} · Mobile ${json.mobile?.version || APP_VERSION}`);
        }
      } catch {
        setReleaseLine(`Mobile ${APP_VERSION}`);
      }
    })();
  }, []);

  useEffect(() => {
    if (!isNative()) return;
    let handle: { remove: () => Promise<void> } | undefined;
    void CapApp.addListener("backButton", ({ canGoBack }) => {
      if (activeAppId) {
        setActiveAppId(null);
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
  }, [activeAppId, assistantOpen, checklistOpen, bookmarksOpen, state]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_APPS.filter((app) => {
      if (category !== "all" && app.category !== category) return false;
      if (!q) return true;
      return `${app.name} ${app.description} ${app.short} ${app.category} ${app.badge || ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category]);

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
            state: result.ok ? "online" : "offline",
            ms: result.ms,
            checkedAt: new Date().toISOString(),
          },
        }));
      }),
    );
    showToast("Status check finished");
  }, [showToast]);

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

  const activeApp = activeAppId ? appById(activeAppId) : null;

  if (!state.ready) {
    return (
      <div className="boot">
        <img className="brand-logo lg" src="./logo.png" alt="ZERO ONE" width={72} height={72} />
        <strong>Loading ZERO ONE…</strong>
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
            state.toggleFavorite(activeApp.id);
            showToast(state.favorites.includes(activeApp.id) ? "Removed from favorites" : "Added to favorites");
          }}
          onBookmark={() => {
            state.addBookmark(activeApp.name, activeApp.url);
            showToast("Bookmarked");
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

      {!online && (
        <div className="banner warn" role="status">
          You’re offline. Notes still work; workspaces need a connection.
        </div>
      )}

      <header className="topbar">
        <div className="topbar-brand">
          <img className="brand-logo" src="./logo.png" alt="ZERO ONE" width={48} height={48} />
          <div>
            <p className="eyebrow">ZERO ONE · {platformLabel()}</p>
            <h1>Command center</h1>
            <p className="subline">{releaseLine || `v${APP_VERSION}`}</p>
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
          Assistant
        </button>
      </header>

      <main className="content">
        {state.tab === "home" && (
          <section className="pane" aria-label="Home">
            <div className="hero">
              <img className="brand-logo" src="./logo.png" alt="" width={48} height={48} />
              <div>
                <strong>Your TalkToAI stack, properly organized</strong>
                <p>
                  AI, mail, calls, learning, hosting tools, docs, and private notes — with favorites, status checks,
                  and bookmarks people can actually use every day.
                </p>
              </div>
            </div>

            <div className="quick-actions" role="group" aria-label="Quick actions">
              <button type="button" onClick={() => void runProbes()}>Check status</button>
              <button type="button" onClick={() => void runTool("share")}>Share</button>
              <button type="button" onClick={() => void openExternal(LINKS.installHub)}>Install hub</button>
              <button type="button" onClick={() => void openExternal(LINKS.desktop)}>Desktop</button>
            </div>

            <h2 className="section-title">Favorites</h2>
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
                    onToggleFavorite={() => state.toggleFavorite(id)}
                    disabled={!online}
                  />
                );
              })}
            </div>

            {state.recent.length > 0 && (
              <>
                <h2 className="section-title">Recent</h2>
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

            <h2 className="section-title">Core workspaces</h2>
            <div className="app-grid">
              {CORE_APPS.map((app) => (
                <AppCard
                  key={app.id}
                  app={app}
                  favorite={state.favorites.includes(app.id)}
                  probe={probes[app.id]}
                  onOpen={() => void openApp(app.id)}
                  onToggleFavorite={() => state.toggleFavorite(app.id)}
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
                placeholder="Search apps, tools, docs…"
                aria-label="Search apps"
              />
            </label>
            <div className="chips wrap">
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
                  onToggleFavorite={() => state.toggleFavorite(app.id)}
                  disabled={!online && !app.url.includes("talktoai.org")}
                />
              ))}
            </div>
            {filteredApps.length === 0 && <p className="empty">No apps match that search.</p>}

            <div className="panel">
              <h3>Open any HTTPS link</h3>
              <div className="url-row">
                <input value={customUrl} onChange={(e) => setCustomUrl(e.target.value)} aria-label="Custom URL" />
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => {
                    try {
                      const url = new URL(customUrl);
                      if (url.protocol !== "https:") throw new Error("HTTPS only");
                      state.addBookmark(url.hostname, url.toString());
                      void openExternal(url.toString());
                      showToast("Opened & bookmarked");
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
            <h2 className="section-title">Operator tools</h2>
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

            <h2 className="section-title">Core probes</h2>
            <div className="probe-list">
              {CORE_APPS.map((app) => {
                const probe = probes[app.id];
                return (
                  <div key={app.id} className="probe-row">
                    <span>{app.name}</span>
                    <em className={`probe ${probe?.state || "idle"}`}>
                      {probe?.state || "not checked"}
                      {probe?.ms != null ? ` · ${probe.ms}ms` : ""}
                    </em>
                  </div>
                );
              })}
            </div>
            <button type="button" className="btn primary block" onClick={() => void runProbes()}>
              Run status check
            </button>
          </section>
        )}

        {state.tab === "notes" && (
          <section className="pane" aria-label="Notes">
            <h2 className="section-title">Private notes</h2>
            <p className="muted">
              Stored only on this device via OS-backed Preferences. Not uploaded to TalkToAI servers.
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
                  showToast("Notes copied");
                }}
              >
                Copy
              </button>
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  state.setNotes("");
                  showToast("Notes cleared");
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
                  <option value="embed">In-app embed (web)</option>
                  <option value="sheet">System browser sheet</option>
                </select>
              </label>
              <p className="muted">Native Android/iOS always prefers the secure browser sheet for reliable logins.</p>
            </div>

            <div className="panel">
              <p>
                <strong>Version</strong> {APP_VERSION} · build {APP_BUILD}
              </p>
              <p className="muted">
                {platformLabel()} · {isNative() ? "Native shell" : "Progressive web app"}
              </p>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.sourceMobile)}>
                Mobile source
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.sourceDesktop)}>
                Desktop source
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.mobilePrivacy)}>
                Privacy
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.installHub)}>
                Install hub + QR
              </button>
              <button type="button" className="btn ghost block" onClick={() => void openExternal(LINKS.playKit)}>
                Play Console kit
              </button>
            </div>

            <div className="panel danger">
              <strong>Reset local data</strong>
              <p className="muted">Clears favorites, recents, notes, bookmarks, and onboarding on this device only.</p>
              <button
                type="button"
                className="btn ghost"
                onClick={async () => {
                  await state.resetLocal();
                  showToast("Local data reset");
                }}
              >
                Reset this device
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
          <div className="sheet" role="dialog" aria-label="Assistant" onClick={(e) => e.stopPropagation()}>
            <header className="sheet-head">
              <strong>ZERO ONE Assistant</strong>
              <button type="button" className="btn ghost" onClick={() => setAssistantOpen(false)}>
                Close
              </button>
            </header>
            <p className="muted">Straight answers. For deep AI chat, open OpenZero or ZeroThink.</p>
            <div className="faq-list">
              {ASSISTANT_FAQ.map((item) => (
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
          <div className="sheet" role="dialog" onClick={(e) => e.stopPropagation()}>
            <header className="sheet-head">
              <strong>Security checklist</strong>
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
              <p className="empty">No bookmarks yet. Open an app and tap Save, or add an HTTPS URL in Apps.</p>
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
