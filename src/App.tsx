import { useCallback, useEffect, useMemo, useState } from "react";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Preferences } from "@capacitor/preferences";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import {
  APP_VERSION,
  DESKTOP_DOWNLOAD,
  DESKTOP_SOURCE,
  MOBILE_PAGE,
  SERVICES,
  SOURCE_URL,
  type ServiceDefinition,
  type ServiceId,
} from "./services";

const LAST_VIEW_KEY = "zero-one-mobile-last-view";
const ONBOARD_KEY = "zero-one-mobile-onboard-v2";
const OPEN_MODE_KEY = "zero-one-mobile-open-mode";

type OpenMode = "embed" | "sheet";

async function lightTap() {
  try {
    if (Capacitor.isNativePlatform()) await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // web / unsupported
  }
}

async function openExternal(url: string) {
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url, presentationStyle: "fullscreen" });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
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

function InstallBanner({ platformLabel }: { platformLabel: string }) {
  const native = Capacitor.isNativePlatform();
  if (native) return null;
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
  return (
    <div className="install-banner" role="note">
      <strong>Install ZERO ONE on this phone</strong>
      <span>
        {isIos
          ? "Safari → Share → Add to Home Screen. Full-screen icon, works offline shell."
          : "Chrome menu → Install app or Add to Home screen. One tap from your home screen."}
      </span>
      <small>{platformLabel}</small>
    </div>
  );
}

function Onboarding({ onDone }: { onDone: () => void }) {
  return (
    <div className="onboard-backdrop" role="dialog" aria-labelledby="onboard-title">
      <div className="onboard-card">
        <span className="mark">Ø</span>
        <p className="eyebrow">WELCOME</p>
        <h1 id="onboard-title">Four workspaces. One calm mobile shell.</h1>
        <ul className="onboard-list">
          <li><strong>OpenZero</strong> — free AI panel</li>
          <li><strong>ZeroThink</strong> — deeper research studio</li>
          <li><strong>ZMail</strong> — secure mail (stay signed in)</li>
          <li><strong>CallChat</strong> — voice &amp; video when you need it</li>
        </ul>
        <p className="onboard-note">
          HTTPS only. No desktop ZSEC scanner on phones — use desktop ZERO ONE for folder scans.
        </p>
        <button type="button" className="primary wide" onClick={onDone}>
          Start using ZERO ONE
        </button>
      </div>
    </div>
  );
}

function HelpView({ onBack, openMode, setOpenMode }: {
  onBack: () => void;
  openMode: OpenMode;
  setOpenMode: (mode: OpenMode) => void;
}) {
  const native = Capacitor.isNativePlatform();
  return (
    <div className="help">
      <header className="workspace-bar">
        <button type="button" className="back" onClick={onBack} aria-label="Back">←</button>
        <div>
          <strong>Help &amp; settings</strong>
          <small>ZERO ONE Mobile {APP_VERSION}</small>
        </div>
        <span className="chip">{native ? Capacitor.getPlatform() : "web"}</span>
      </header>
      <div className="help-body">
        <section className="help-card">
          <h2>How workspaces open</h2>
          <p>
            {native
              ? "On Android and iPhone, workspaces open in a secure full-screen browser sheet so logins and anti-frame sites still work."
              : "In the browser/PWA we embed when possible. If a site blocks frames, use Open outside."}
          </p>
          {!native && (
            <div className="mode-row">
              <button type="button" className={openMode === "embed" ? "active" : ""} onClick={() => setOpenMode("embed")}>
                Prefer embed
              </button>
              <button type="button" className={openMode === "sheet" ? "active" : ""} onClick={() => setOpenMode("sheet")}>
                Prefer new tab
              </button>
            </div>
          )}
        </section>
        <section className="help-card">
          <h2>Install</h2>
          <p><strong>iPhone:</strong> Safari → Share → Add to Home Screen.</p>
          <p><strong>Android:</strong> Chrome → Install app / Add to Home screen.</p>
          <p><strong>Windows / Mac / Linux:</strong> desktop installers on the download page.</p>
          <a className="linkish" href={MOBILE_PAGE}>talktoai.org/ZeroOne</a>
        </section>
        <section className="help-card">
          <h2>Stay signed in</h2>
          <p>
            Phone sessions follow each site’s normal cookies. Desktop ZERO ONE 0.6.3+ also saves encrypted
            ZMail logins and durable ZeroThink cookies on that PC.
          </p>
        </section>
        <section className="help-card">
          <h2>Links</h2>
          <a className="link-row" href={DESKTOP_DOWNLOAD}>Desktop installers</a>
          <a className="link-row" href={SOURCE_URL} target="_blank" rel="noreferrer">Mobile source (GitHub)</a>
          <a className="link-row" href={DESKTOP_SOURCE} target="_blank" rel="noreferrer">Desktop source (GitHub)</a>
        </section>
      </div>
    </div>
  );
}

function Home({
  onOpen,
  onHelp,
  platformLabel,
  online,
}: {
  onOpen: (id: Exclude<ServiceId, "home" | "help">) => void;
  onHelp: () => void;
  platformLabel: string;
  online: boolean;
}) {
  return (
    <div className="home">
      {!online && (
        <div className="offline-banner" role="status">You are offline. Reconnect to open workspaces.</div>
      )}
      <header className="home-hero">
        <span className="mark">Ø</span>
        <p className="eyebrow">ZERO ONE · MOBILE {APP_VERSION}</p>
        <h1>Your stack.<br /><em>One private command.</em></h1>
        <p className="lead">
          OpenZero, ZeroThink, ZMail and CallChat — without juggling four bookmarks.
          Install to your Home Screen for an app icon.
        </p>
        <p className="platform-chip">{platformLabel}</p>
      </header>

      <InstallBanner platformLabel={platformLabel} />

      <section className="service-grid" aria-label="Workspaces">
        {SERVICES.map((service) => (
          <button
            key={service.id}
            type="button"
            className="service-card"
            style={{ ["--accent" as string]: service.accent }}
            onClick={() => onOpen(service.id)}
            disabled={!online}
          >
            <span className="glyph">{service.short}</span>
            <strong>{service.name}</strong>
            <small>{service.description}</small>
          </button>
        ))}
      </section>

      <section className="home-links">
        <button type="button" className="link-card buttonish" onClick={onHelp}>
          <strong>Help &amp; install tips</strong>
          <span>Settings · wording · links</span>
        </button>
        <a className="link-card" href={DESKTOP_DOWNLOAD}>
          <strong>Desktop for PC</strong>
          <span>Windows · macOS · Linux · ZSEC</span>
        </a>
      </section>

      <p className="fineprint">
        HTTPS only. Camera and mic are asked only for CallChat. Folder scanning with ZSEC is on the desktop app.
      </p>
    </div>
  );
}

function Workspace({
  service,
  onBack,
  openMode,
}: {
  service: ServiceDefinition;
  onBack: () => void;
  openMode: OpenMode;
}) {
  const native = Capacitor.isNativePlatform();
  const preferSheet = native || openMode === "sheet";
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(!preferSheet);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!preferSheet) return;
    let alive = true;
    void (async () => {
      try {
        await openExternal(service.url);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    if (!native) return () => {
      alive = false;
    };
    const sub = Browser.addListener("browserFinished", () => {
      onBack();
    });
    return () => {
      alive = false;
      void sub.then((handle) => handle.remove());
      void Browser.close().catch(() => {});
    };
  }, [preferSheet, native, service.url, onBack, reloadKey]);

  return (
    <div className="workspace">
      <header className="workspace-bar" style={{ borderColor: `${service.accent}55` }}>
        <button type="button" className="back" onClick={onBack} aria-label="Back to home">←</button>
        <div>
          <strong>{service.name}</strong>
          <small>{service.tip}</small>
        </div>
        <div className="bar-actions">
          <button
            type="button"
            className="ghost"
            onClick={() => {
              setFailed(false);
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
          >
            Reload
          </button>
          <button type="button" className="ghost" onClick={() => void openExternal(service.url)}>
            Open
          </button>
        </div>
      </header>

      {preferSheet ? (
        <div className="workspace-panel">
          <span className="spinner" />
          <h2>{service.name} is open</h2>
          <p>
            {native
              ? "Use the secure sheet above. Close it or tap ← to return to ZERO ONE."
              : "Opened in a new browser tab. Come back here any time from the Home Screen icon."}
          </p>
          {service.needsMedia && (
            <p className="tip">CallChat may ask for camera and microphone permission.</p>
          )}
          <button type="button" className="primary" onClick={() => void openExternal(service.url)}>
            Open {service.name} again
          </button>
          {failed && <p className="error-text">Could not open — check your connection and try again.</p>}
        </div>
      ) : (
        <>
          {loading && !failed && (
            <div className="workspace-loading" role="status">
              <span className="spinner" />
              <strong>Opening {service.name}…</strong>
            </div>
          )}
          {failed ? (
            <div className="workspace-panel">
              <h2>Could not show this page inside the app</h2>
              <p>Some sites block embedded frames. Open outside instead — it still works with your account.</p>
              <button type="button" className="primary" onClick={() => void openExternal(service.url)}>
                Open {service.name}
              </button>
            </div>
          ) : (
            <iframe
              key={`${service.id}-${reloadKey}`}
              title={service.name}
              className="workspace-frame"
              src={service.url}
              allow="camera; microphone; clipboard-read; clipboard-write; fullscreen; geolocation"
              referrerPolicy="no-referrer-when-downgrade"
              onLoad={() => setLoading(false)}
              onError={() => {
                setLoading(false);
                setFailed(true);
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState<ServiceId>("home");
  const [showOnboard, setShowOnboard] = useState(false);
  const [openMode, setOpenMode] = useState<OpenMode>("embed");
  const online = useOnline();

  const platformLabel = useMemo(() => {
    if (!Capacitor.isNativePlatform()) return "Web · install to Home Screen";
    return Capacitor.getPlatform() === "ios" ? "iPhone / iPad app" : "Android app";
  }, []);

  const service = useMemo(
    () => (view === "home" || view === "help" ? null : SERVICES.find((item) => item.id === view) || null),
    [view],
  );

  useEffect(() => {
    void (async () => {
      try {
        if (Capacitor.isNativePlatform()) {
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: "#05070b" });
          await SplashScreen.hide();
        }
      } catch {
        // optional
      }
      const [onboard, mode, saved] = await Promise.all([
        Preferences.get({ key: ONBOARD_KEY }),
        Preferences.get({ key: OPEN_MODE_KEY }),
        Preferences.get({ key: LAST_VIEW_KEY }),
      ]);
      if (!onboard.value) setShowOnboard(true);
      if (mode.value === "sheet" || mode.value === "embed") setOpenMode(mode.value);
      if (saved.value && SERVICES.some((s) => s.id === saved.value)) {
        setView(saved.value as ServiceId);
      }
    })();
  }, []);

  useEffect(() => {
    if (view === "home" || view === "help") return;
    void Preferences.set({ key: LAST_VIEW_KEY, value: view });
  }, [view]);

  useEffect(() => {
    void Preferences.set({ key: OPEN_MODE_KEY, value: openMode });
  }, [openMode]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let handle: { remove: () => Promise<void> } | undefined;
    void CapApp.addListener("backButton", ({ canGoBack }) => {
      if (view !== "home") {
        setView("home");
        return;
      }
      if (!canGoBack) void CapApp.exitApp();
    }).then((listener) => {
      handle = listener;
    });
    return () => {
      void handle?.remove();
    };
  }, [view]);

  const open = useCallback(async (id: Exclude<ServiceId, "home" | "help">) => {
    await lightTap();
    setView(id);
  }, []);

  const back = useCallback(async () => {
    await lightTap();
    setView("home");
  }, []);

  const finishOnboard = useCallback(async () => {
    await lightTap();
    await Preferences.set({ key: ONBOARD_KEY, value: "1" });
    setShowOnboard(false);
  }, []);

  return (
    <div className="shell">
      {showOnboard && <Onboarding onDone={finishOnboard} />}
      {view === "help" ? (
        <HelpView onBack={back} openMode={openMode} setOpenMode={setOpenMode} />
      ) : service ? (
        <Workspace service={service} onBack={back} openMode={openMode} />
      ) : (
        <Home
          onOpen={open}
          onHelp={() => void (async () => { await lightTap(); setView("help"); })()}
          platformLabel={platformLabel}
          online={online}
        />
      )}
      {view === "home" && (
        <nav className="tabbar" aria-label="Quick open">
          {SERVICES.map((item) => (
            <button key={item.id} type="button" onClick={() => void open(item.id)} disabled={!online}>
              <span style={{ color: item.accent }}>{item.short}</span>
              <small>{item.name}</small>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
