import { useCallback, useEffect, useMemo, useState } from "react";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Preferences } from "@capacitor/preferences";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import {
  ALL_APPS,
  APP_BUILD,
  APP_VERSION,
  ASSISTANT_FAQ,
  CORE_APPS,
  DESKTOP_DOWNLOAD,
  DESKTOP_SOURCE,
  INSTALL_HUB,
  SECURITY_CHECKLIST,
  SOURCE_URL,
  STATUS_JSON,
  TOOLS,
  appById,
  categoryLabel,
  type AppItem,
  type OpenMode,
  type TabId,
} from "./services";

const K = {
  onboard: "zo-onboard-v3",
  openMode: "zo-open-mode",
  favorites: "zo-favorites",
  recent: "zo-recent",
  notes: "zo-notes",
  lastTab: "zo-last-tab",
};

type ProbeState = "idle" | "checking" | "online" | "offline" | "error";
type ProbeMap = Record<string, { state: ProbeState; ms?: number }>;

async function tap() {
  try {
    if (Capacitor.isNativePlatform()) await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    /* web */
  }
}

async function openUrl(url: string) {
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url, presentationStyle: "fullscreen" });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

async function shareInstall() {
  const data = {
    title: "ZERO ONE",
    text: "Private command center for AI, mail, calls and tools.",
    url: INSTALL_HUB,
  };
  if (navigator.share) {
    await navigator.share(data);
    return;
  }
  await navigator.clipboard.writeText(INSTALL_HUB);
}

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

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

async function probeUrl(url: string): Promise<{ ok: boolean; ms: number }> {
  const start = performance.now();
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6500);
    // no-cors so CORS does not false-fail; timing still useful
    await fetch(url, { method: "GET", mode: "no-cors", cache: "no-store", signal: ctrl.signal });
    clearTimeout(t);
    return { ok: true, ms: Math.round(performance.now() - start) };
  } catch {
    return { ok: false, ms: Math.round(performance.now() - start) };
  }
}

function Onboarding({ onDone }: { onDone: () => void }) {
  return (
    <div className="onboard-backdrop" role="dialog" aria-labelledby="ob-title">
      <div className="onboard-card">
        <span className="mark">Ø</span>
        <p className="eyebrow">ZERO ONE · MOBILE {APP_VERSION}</p>
        <h1 id="ob-title">Not just four links. A real command center.</h1>
        <ul className="onboard-list">
          <li><strong>12+ apps</strong> — AI, mail, calls, shop, docs, panel, more</li>
          <li><strong>Tools</strong> — live status checks, security checklist, share</li>
          <li><strong>Notes</strong> — private, on-device only</li>
          <li><strong>Favorites &amp; recents</strong> — pin what you use daily</li>
          <li><strong>Assistant</strong> — plain answers + deep links</li>
        </ul>
        <button type="button" className="primary wide" onClick={onDone}>Enter command center</button>
      </div>
    </div>
  );
}

function Workspace({
  app,
  openMode,
  onBack,
  onToggleFav,
  isFav,
}: {
  app: AppItem;
  openMode: OpenMode;
  onBack: () => void;
  onToggleFav: () => void;
  isFav: boolean;
}) {
  const native = Capacitor.isNativePlatform();
  const preferSheet = native || openMode === "sheet";
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(!preferSheet);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!preferSheet) return;
    let alive = true;
    void (async () => {
      try {
        await openUrl(app.url);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    if (!native) return () => { alive = false; };
    const sub = Browser.addListener("browserFinished", () => onBack());
    return () => {
      alive = false;
      void sub.then((h) => h.remove());
      void Browser.close().catch(() => {});
    };
  }, [preferSheet, native, app.url, onBack, key]);

  return (
    <div className="workspace">
      <header className="workspace-bar" style={{ borderColor: `${app.accent}55` }}>
        <button type="button" className="back" onClick={onBack} aria-label="Back">←</button>
        <div>
          <strong>{app.name}</strong>
          <small>{app.tip}</small>
        </div>
        <div className="bar-actions">
          <button type="button" className="ghost" onClick={onToggleFav}>{isFav ? "★" : "☆"}</button>
          <button type="button" className="ghost" onClick={() => { setFailed(false); setLoading(true); setKey((k) => k + 1); }}>Reload</button>
          <button type="button" className="ghost" onClick={() => void openUrl(app.url)}>Open</button>
        </div>
      </header>
      {preferSheet ? (
        <div className="workspace-panel">
          <span className="spinner" />
          <h2>{app.name} is open</h2>
          <p>{native ? "Secure in-app browser sheet. Close it or tap ← to return." : "Opened in a new tab. Keep ZERO ONE pinned on your Home Screen."}</p>
          {app.needsMedia && <p className="tip">CallChat may request camera and microphone.</p>}
          <button type="button" className="primary" onClick={() => void openUrl(app.url)}>Open again</button>
          {failed && <p className="error-text">Could not open — check connection.</p>}
        </div>
      ) : (
        <>
          {loading && !failed && (
            <div className="workspace-loading" role="status">
              <span className="spinner" /><strong>Opening {app.name}…</strong>
            </div>
          )}
          {failed ? (
            <div className="workspace-panel">
              <h2>Could not embed this site</h2>
              <p>Some pages block frames. Open outside — your login still works.</p>
              <button type="button" className="primary" onClick={() => void openUrl(app.url)}>Open {app.name}</button>
            </div>
          ) : (
            <iframe
              key={`${app.id}-${key}`}
              title={app.name}
              className="workspace-frame"
              src={app.url}
              allow="camera; microphone; clipboard-read; clipboard-write; fullscreen"
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setLoading(false)}
              onError={() => { setLoading(false); setFailed(true); }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function App() {
  const online = useOnline();
  const [tab, setTab] = useState<TabId>("home");
  const [showOnboard, setShowOnboard] = useState(false);
  const [openMode, setOpenMode] = useState<OpenMode>("embed");
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(["openzero", "zerothink", "zmail", "callchat"]);
  const [recent, setRecent] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | AppItem["category"]>("all");
  const [probes, setProbes] = useState<ProbeMap>({});
  const [toast, setToast] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantQ, setAssistantQ] = useState<string | null>(null);
  const [checklistOpen, setChecklistOpen] = useState(false);
  const [releaseInfo, setReleaseInfo] = useState<string>("");

  const platformLabel = useMemo(() => {
    if (!Capacitor.isNativePlatform()) return "Web · install to Home Screen";
    return Capacitor.getPlatform() === "ios" ? "iPhone / iPad" : "Android";
  }, []);

  const activeApp = activeAppId ? appById(activeAppId) : null;

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_APPS.filter((a) => {
      if (category !== "all" && a.category !== category) return false;
      if (!q) return true;
      return `${a.name} ${a.description} ${a.short} ${a.category}`.toLowerCase().includes(q);
    });
  }, [query, category]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  useEffect(() => {
    void (async () => {
      try {
        if (Capacitor.isNativePlatform()) {
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: "#05070b" });
          await SplashScreen.hide();
        }
      } catch { /* optional */ }
      const [ob, mode, fav, rec, note, lastTab] = await Promise.all([
        Preferences.get({ key: K.onboard }),
        Preferences.get({ key: K.openMode }),
        Preferences.get({ key: K.favorites }),
        Preferences.get({ key: K.recent }),
        Preferences.get({ key: K.notes }),
        Preferences.get({ key: K.lastTab }),
      ]);
      if (!ob.value) setShowOnboard(true);
      if (mode.value === "sheet" || mode.value === "embed") setOpenMode(mode.value);
      if (fav.value) {
        try { setFavorites(JSON.parse(fav.value)); } catch { /* keep default */ }
      }
      if (rec.value) {
        try { setRecent(JSON.parse(rec.value)); } catch { /* */ }
      }
      if (note.value) setNotes(note.value);
      if (lastTab.value && ["home", "apps", "tools", "notes", "more"].includes(lastTab.value)) {
        setTab(lastTab.value as TabId);
      }
      try {
        const r = await fetch(STATUS_JSON, { cache: "no-store" });
        if (r.ok) {
          const j = await r.json();
          setReleaseInfo(`Desktop ${j.desktop?.version || "?"} · Mobile ${j.mobile?.version || APP_VERSION}`);
        }
      } catch { /* offline */ }
    })();
  }, []);

  useEffect(() => { void Preferences.set({ key: K.openMode, value: openMode }); }, [openMode]);
  useEffect(() => { void Preferences.set({ key: K.favorites, value: JSON.stringify(favorites) }); }, [favorites]);
  useEffect(() => { void Preferences.set({ key: K.recent, value: JSON.stringify(recent) }); }, [recent]);
  useEffect(() => { void Preferences.set({ key: K.notes, value: notes }); }, [notes]);
  useEffect(() => { void Preferences.set({ key: K.lastTab, value: tab }); }, [tab]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => Promise<void> } | undefined;
    void CapApp.addListener("backButton", ({ canGoBack }) => {
      if (activeAppId) { setActiveAppId(null); return; }
      if (assistantOpen) { setAssistantOpen(false); return; }
      if (checklistOpen) { setChecklistOpen(false); return; }
      if (tab !== "home") { setTab("home"); return; }
      if (!canGoBack) void CapApp.exitApp();
    }).then((l) => { handle = l; });
    return () => { void handle?.remove(); };
  }, [activeAppId, assistantOpen, checklistOpen, tab]);

  const openApp = useCallback(async (id: string) => {
    await tap();
    setActiveAppId(id);
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 12));
  }, []);

  const toggleFav = useCallback((id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    showToast(favorites.includes(id) ? "Removed from favorites" : "Added to favorites");
  }, [favorites]);

  const runProbes = useCallback(async () => {
    await tap();
    const next: ProbeMap = {};
    for (const app of CORE_APPS) next[app.id] = { state: "checking" };
    setProbes({ ...next });
    await Promise.all(
      CORE_APPS.map(async (app) => {
        const res = await probeUrl(app.url);
        setProbes((p) => ({
          ...p,
          [app.id]: { state: res.ok ? "online" : "offline", ms: res.ms },
        }));
      }),
    );
    showToast("Status check finished");
  }, []);

  const runTool = useCallback(async (id: string) => {
    await tap();
    const tool = TOOLS.find((t) => t.id === id);
    if (!tool) return;
    switch (tool.action) {
      case "status":
        setTab("tools");
        await runProbes();
        break;
      case "checklist":
        setChecklistOpen(true);
        break;
      case "share":
        try {
          await shareInstall();
          showToast("Share sheet opened / link copied");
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
        setTab("notes");
        break;
      case "desktop":
      case "open":
        if (tool.url) await openUrl(tool.url);
        break;
      default:
        break;
    }
  }, [runProbes]);

  if (activeApp) {
    return (
      <div className="shell">
        <Workspace
          app={activeApp}
          openMode={openMode}
          onBack={() => setActiveAppId(null)}
          onToggleFav={() => toggleFav(activeApp.id)}
          isFav={favorites.includes(activeApp.id)}
        />
      </div>
    );
  }

  return (
    <div className="shell">
      {showOnboard && (
        <Onboarding
          onDone={async () => {
            await tap();
            await Preferences.set({ key: K.onboard, value: "1" });
            setShowOnboard(false);
          }}
        />
      )}

      {!online && <div className="offline-banner" role="status">Offline — reconnect to open workspaces.</div>}

      <header className="topbar">
        <div>
          <p className="eyebrow">ZERO ONE · {platformLabel}</p>
          <h1 className="top-title">Command center</h1>
          {releaseInfo && <p className="release-line">{releaseInfo}</p>}
        </div>
        <button type="button" className="assist-btn" onClick={() => { void tap(); setAssistantOpen(true); }}>
          Assistant
        </button>
      </header>

      <main className="main-scroll">
        {tab === "home" && (
          <section className="pane">
            <div className="hero-card">
              <span className="mark sm">Ø</span>
              <div>
                <strong>Your stack, one shell</strong>
                <p>AI · mail · calls · shop · docs · panel · tools. Pin favorites. Check status. Keep notes private on-device.</p>
              </div>
            </div>

            <div className="quick-row">
              <button type="button" className="quick" onClick={() => void runProbes()}>Check status</button>
              <button type="button" className="quick" onClick={() => void runTool("share")}>Share</button>
              <button type="button" className="quick" onClick={() => void openUrl(INSTALL_HUB)}>Install hub</button>
              <button type="button" className="quick" onClick={() => void openUrl(DESKTOP_DOWNLOAD)}>Desktop</button>
            </div>

            <h2 className="section-title">Favorites</h2>
            <div className="app-grid">
              {favorites.map((id) => {
                const app = appById(id);
                if (!app) return null;
                const probe = probes[app.id];
                return (
                  <button key={id} type="button" className="app-card" style={{ ["--accent" as string]: app.accent }} onClick={() => void openApp(id)} disabled={!online}>
                    <span className="glyph">{app.short}</span>
                    <strong>{app.name}</strong>
                    <small>{app.description}</small>
                    {probe && <em className={`probe ${probe.state}`}>{probe.state}{probe.ms != null ? ` · ${probe.ms}ms` : ""}</em>}
                  </button>
                );
              })}
            </div>

            {recent.length > 0 && (
              <>
                <h2 className="section-title">Recent</h2>
                <div className="chip-row">
                  {recent.map((id) => {
                    const app = appById(id);
                    if (!app) return null;
                    return (
                      <button key={id} type="button" className="chip-btn" onClick={() => void openApp(id)}>{app.name}</button>
                    );
                  })}
                </div>
              </>
            )}

            <h2 className="section-title">Core workspaces</h2>
            <div className="app-grid">
              {CORE_APPS.map((app) => (
                <button key={app.id} type="button" className="app-card" style={{ ["--accent" as string]: app.accent }} onClick={() => void openApp(app.id)} disabled={!online}>
                  <div className="card-top">
                    <span className="glyph">{app.short}</span>
                    {app.badge && <span className="badge">{app.badge}</span>}
                  </div>
                  <strong>{app.name}</strong>
                  <small>{app.description}</small>
                </button>
              ))}
            </div>

            <button type="button" className="link-wide" onClick={() => setTab("apps")}>Browse all apps →</button>
          </section>
        )}

        {tab === "apps" && (
          <section className="pane">
            <input
              className="search"
              placeholder="Search apps…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search apps"
            />
            <div className="chip-row wrap">
              {(["all", "ai", "comms", "work", "learn", "secure", "tools"] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`chip-btn ${category === c ? "active" : ""}`}
                  onClick={() => setCategory(c)}
                >
                  {c === "all" ? "All" : categoryLabel(c)}
                </button>
              ))}
            </div>
            <div className="app-grid">
              {filteredApps.map((app) => (
                <button key={app.id} type="button" className="app-card" style={{ ["--accent" as string]: app.accent }} onClick={() => void openApp(app.id)} disabled={!online && !app.url.startsWith("https://talktoai.org")}>
                  <div className="card-top">
                    <span className="glyph">{app.short}</span>
                    <button
                      type="button"
                      className="fav-mini"
                      aria-label="Toggle favorite"
                      onClick={(e) => { e.stopPropagation(); toggleFav(app.id); }}
                    >
                      {favorites.includes(app.id) ? "★" : "☆"}
                    </button>
                  </div>
                  <strong>{app.name}</strong>
                  <small>{app.description}</small>
                  <em className="cat">{categoryLabel(app.category)}</em>
                </button>
              ))}
            </div>
            {filteredApps.length === 0 && <p className="empty">No apps match that search.</p>}
          </section>
        )}

        {tab === "tools" && (
          <section className="pane">
            <h2 className="section-title">Tools that add real value</h2>
            <div className="tool-list">
              {TOOLS.map((tool) => (
                <button key={tool.id} type="button" className="tool-card" style={{ borderColor: `${tool.accent}44` }} onClick={() => void runTool(tool.id)}>
                  <strong style={{ color: tool.accent }}>{tool.name}</strong>
                  <span>{tool.description}</span>
                </button>
              ))}
            </div>

            <h2 className="section-title">Core service probes</h2>
            <div className="probe-list">
              {CORE_APPS.map((app) => {
                const p = probes[app.id];
                return (
                  <div key={app.id} className="probe-row">
                    <span>{app.name}</span>
                    <em className={`probe ${p?.state || "idle"}`}>{p?.state || "not checked"}{p?.ms != null ? ` · ${p.ms}ms` : ""}</em>
                  </div>
                );
              })}
            </div>
            <button type="button" className="primary wide" onClick={() => void runProbes()}>Run status check</button>
          </section>
        )}

        {tab === "notes" && (
          <section className="pane">
            <h2 className="section-title">Private notes</h2>
            <p className="fine">Stored only on this device via secure Preferences. Not synced to TalkToAI servers.</p>
            <textarea
              className="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Meeting notes, account reminders, ideas…"
              rows={14}
            />
            <div className="row-btns">
              <button type="button" className="ghost" onClick={async () => { await copyText(notes); showToast("Notes copied"); }}>Copy</button>
              <button type="button" className="ghost" onClick={() => { setNotes(""); showToast("Notes cleared"); }}>Clear</button>
            </div>
          </section>
        )}

        {tab === "more" && (
          <section className="pane">
            <h2 className="section-title">Settings</h2>
            <div className="settings-card">
              <label className="setting-row">
                <span>Open workspaces in</span>
                <select value={openMode} onChange={(e) => setOpenMode(e.target.value as OpenMode)}>
                  <option value="embed">In-app embed (web)</option>
                  <option value="sheet">System browser sheet</option>
                </select>
              </label>
              <p className="fine">Android/iOS native always prefers the secure browser sheet so logins work.</p>
            </div>

            <div className="settings-card">
              <p><strong>Version</strong> {APP_VERSION} (build {APP_BUILD})</p>
              <p className="fine">{platformLabel} · Capacitor {Capacitor.isNativePlatform() ? "native" : "PWA"}</p>
              <button type="button" className="link-wide" onClick={() => void openUrl(SOURCE_URL)}>Mobile source on GitHub</button>
              <button type="button" className="link-wide" onClick={() => void openUrl(DESKTOP_SOURCE)}>Desktop source on GitHub</button>
              <button type="button" className="link-wide" onClick={() => void openUrl("https://talktoai.org/ZeroOne/privacy-mobile")}>Privacy</button>
              <button type="button" className="link-wide" onClick={() => void openUrl(INSTALL_HUB)}>Install hub + QR</button>
            </div>

            <div className="settings-card danger-zone">
              <strong>Reset local data</strong>
              <p className="fine">Clears favorites, recents, notes, onboarding flag on this device only.</p>
              <button
                type="button"
                className="ghost"
                onClick={async () => {
                  await Preferences.clear();
                  setFavorites(["openzero", "zerothink", "zmail", "callchat"]);
                  setRecent([]);
                  setNotes("");
                  setShowOnboard(true);
                  showToast("Local data reset");
                }}
              >
                Reset this device
              </button>
            </div>
          </section>
        )}
      </main>

      <nav className="tabbar five" aria-label="Main">
        {([
          ["home", "Home"],
          ["apps", "Apps"],
          ["tools", "Tools"],
          ["notes", "Notes"],
          ["more", "More"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" className={tab === id ? "active" : ""} onClick={() => { void tap(); setTab(id); }}>
            <span>{label === "Home" ? "Ø" : label.slice(0, 1)}</span>
            <small>{label}</small>
          </button>
        ))}
      </nav>

      {assistantOpen && (
        <div className="sheet-backdrop" onClick={() => setAssistantOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Assistant">
            <header className="sheet-head">
              <strong>ZERO ONE Assistant</strong>
              <button type="button" className="ghost" onClick={() => setAssistantOpen(false)}>Close</button>
            </header>
            <p className="fine">Straight answers. For deep AI chat, open OpenZero or ZeroThink.</p>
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
                        <em className="linkish" onClick={(e) => { e.stopPropagation(); void openUrl(item.link!); }}>Open related page →</em>
                      )}
                    </>
                  )}
                </button>
              ))}
            </div>
            <div className="row-btns">
              <button type="button" className="primary" onClick={() => void openApp("openzero")}>Open OpenZero</button>
              <button type="button" className="ghost" onClick={() => void openApp("zerothink")}>Open ZeroThink</button>
            </div>
          </div>
        </div>
      )}

      {checklistOpen && (
        <div className="sheet-backdrop" onClick={() => setChecklistOpen(false)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog">
            <header className="sheet-head">
              <strong>Security checklist</strong>
              <button type="button" className="ghost" onClick={() => setChecklistOpen(false)}>Close</button>
            </header>
            <ul className="check-list">
              {SECURITY_CHECKLIST.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
