import { useCallback, useEffect, useMemo, useState } from "react";
import { App as CapApp } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Preferences } from "@capacitor/preferences";
import { StatusBar, Style } from "@capacitor/status-bar";
import { DESKTOP_DOWNLOAD, SERVICES, SOURCE_URL, type ServiceDefinition, type ServiceId } from "./services";

const LAST_VIEW_KEY = "zero-one-mobile-last-view";

async function lightTap() {
  try {
    if (Capacitor.isNativePlatform()) await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // web / unsupported
  }
}

async function openExternal(url: string) {
  if (Capacitor.isNativePlatform()) {
    await Browser.open({ url, presentationStyle: "popover" });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

function Home({
  onOpen,
  platformLabel,
}: {
  onOpen: (id: Exclude<ServiceId, "home">) => void;
  platformLabel: string;
}) {
  return (
    <div className="home">
      <header className="home-hero">
        <span className="mark">Ø</span>
        <p className="eyebrow">ZERO ONE · MOBILE</p>
        <h1>Your stack.<br /><em>One private command.</em></h1>
        <p className="lead">
          OpenZero, ZeroThink, ZMail and CallChat in a focused mobile shell.
          Install as an app on Android or iPhone — sessions stay in this app.
        </p>
        <p className="platform-chip">{platformLabel}</p>
      </header>

      <section className="service-grid" aria-label="Workspaces">
        {SERVICES.map((service) => (
          <button
            key={service.id}
            type="button"
            className="service-card"
            style={{ ["--accent" as string]: service.accent }}
            onClick={() => onOpen(service.id)}
          >
            <span className="glyph">{service.short}</span>
            <strong>{service.name}</strong>
            <small>{service.description}</small>
          </button>
        ))}
      </section>

      <section className="home-links">
        <a className="link-card" href={DESKTOP_DOWNLOAD}>
          <strong>Desktop installers</strong>
          <span>Windows · macOS · Linux</span>
        </a>
        <a className="link-card" href={SOURCE_URL} target="_blank" rel="noreferrer">
          <strong>Source</strong>
          <span>Apache-2.0 · GitHub</span>
        </a>
      </section>

      <p className="fineprint">
        Remote pages load over HTTPS only. Camera/mic are requested only when you open CallChat.
        Desktop ZSEC Shield remains a desktop feature.
      </p>
    </div>
  );
}

function Workspace({
  service,
  onBack,
}: {
  service: ServiceDefinition;
  onBack: () => void;
}) {
  const native = Capacitor.isNativePlatform();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(!native);

  // Native: Chrome Custom Tabs / SFSafariViewController avoid X-Frame-Options blocks.
  useEffect(() => {
    if (!native) return;
    let alive = true;
    void (async () => {
      try {
        await Browser.open({ url: service.url, presentationStyle: "fullscreen" });
      } catch {
        if (alive) setFailed(true);
      }
    })();
    const sub = Browser.addListener("browserFinished", () => {
      onBack();
    });
    return () => {
      alive = false;
      void sub.then((handle) => handle.remove());
      void Browser.close().catch(() => {});
    };
  }, [native, service.url, onBack]);

  return (
    <div className="workspace">
      <header className="workspace-bar" style={{ borderColor: `${service.accent}44` }}>
        <button type="button" className="back" onClick={onBack} aria-label="Back to home">
          ←
        </button>
        <div>
          <strong>{service.name}</strong>
          <small>{native ? "Opened in the secure in-app browser sheet." : service.externalHint}</small>
        </div>
        <button type="button" className="ghost" onClick={() => void openExternal(service.url)}>
          Browser
        </button>
      </header>
      {native ? (
        <div className="workspace-error" style={{ position: "relative", inset: "auto", flex: 1 }}>
          <span className="spinner" />
          <h2>{service.name} is open</h2>
          <p>Use the in-app browser sheet above. Close it or tap back to return to ZERO ONE.</p>
          <button type="button" className="primary" onClick={() => void openExternal(service.url)}>
            Re-open {service.name}
          </button>
          {failed && <p>Could not open the sheet — try Browser again.</p>}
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
            <div className="workspace-error">
              <h2>Could not embed this page</h2>
              <p>Some sites block in-app frames. Open in your system browser instead.</p>
              <button type="button" className="primary" onClick={() => void openExternal(service.url)}>
                Open {service.name}
              </button>
            </div>
          ) : (
            <iframe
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
  const platformLabel = useMemo(() => {
    if (!Capacitor.isNativePlatform()) return "Web app · install to Home Screen";
    return Capacitor.getPlatform() === "ios" ? "iOS app" : "Android app";
  }, []);

  const service = useMemo(
    () => (view === "home" ? null : SERVICES.find((item) => item.id === view) || null),
    [view],
  );

  useEffect(() => {
    void (async () => {
      try {
        if (Capacitor.isNativePlatform()) {
          await StatusBar.setStyle({ style: Style.Dark });
          await StatusBar.setBackgroundColor({ color: "#05070b" });
        }
      } catch {
        // optional plugin
      }
      const saved = await Preferences.get({ key: LAST_VIEW_KEY });
      if (saved.value && SERVICES.some((s) => s.id === saved.value)) {
        setView(saved.value as ServiceId);
      }
    })();
  }, []);

  useEffect(() => {
    void Preferences.set({ key: LAST_VIEW_KEY, value: view });
  }, [view]);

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

  const open = useCallback(async (id: Exclude<ServiceId, "home">) => {
    await lightTap();
    setView(id);
  }, []);

  const back = useCallback(async () => {
    await lightTap();
    setView("home");
  }, []);

  return (
    <div className="shell">
      {service ? <Workspace service={service} onBack={back} /> : <Home onOpen={open} platformLabel={platformLabel} />}
      {view === "home" && (
        <nav className="tabbar" aria-label="Quick open">
          {SERVICES.map((item) => (
            <button key={item.id} type="button" onClick={() => void open(item.id)}>
              <span style={{ color: item.accent }}>{item.short}</span>
              <small>{item.name}</small>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
