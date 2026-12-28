import { useEffect, useState } from "react";
import type { AppItem, OpenMode } from "../lib/types";
import { isNative, openExternal, opensInBrowser } from "../lib/platform";
import { Browser } from "@capacitor/browser";
import { IconStar } from "./Icons";

export function Workspace({
  app,
  openMode,
  isFavorite,
  onBack,
  onToggleFavorite,
  onBookmark,
}: {
  app: AppItem;
  openMode: OpenMode;
  isFavorite: boolean;
  onBack: () => void;
  onToggleFavorite: () => void;
  onBookmark: () => void;
}) {
  const native = isNative();
  const preferSheet = native || opensInBrowser(app.url, openMode);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(!preferSheet);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!native) return;
    let alive = true;
    let opened = false;
    const sub = Browser.addListener("browserFinished", () => { if (alive && opened) onBack(); });
    void (async () => {
      try {
        await sub;
        if (!alive) return;
        opened = true;
        await openExternal(app.url);
      } catch {
        if (alive) setFailed(true);
      }
    })();
    return () => {
      alive = false;
      void sub.then((h) => h.remove()).catch(() => {});
      if (opened) void Browser.close().catch(() => {});
    };
  }, [native, app.url, onBack, reloadKey]);

  return (
    <div className="workspace" role="region" aria-label={`${app.name} workspace`}>
      <header className="workspace-bar" style={{ borderColor: `${app.accent}55` }}>
        <button type="button" className="btn ghost icon" onClick={onBack} aria-label="Back to command center">
          ←
        </button>
        <div className="workspace-meta">
          <strong>{app.name}</strong>
          <small>{app.tip}</small>
        </div>
        <div className="bar-actions">
          <button
            type="button"
            className="btn ghost icon"
            onClick={onToggleFavorite}
            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            aria-pressed={isFavorite}
          >
            <IconStar filled={isFavorite} />
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              if (preferSheet && !native) { void openExternal(app.url); return; }
              setFailed(false);
              setLoading(true);
              setReloadKey((k) => k + 1);
            }}
          >
            Reload
          </button>
          <button type="button" className="btn ghost" onClick={onBookmark} title="Save to bookmarks">
            Save
          </button>
          <button type="button" className="btn ghost" onClick={() => void openExternal(app.url)}>
            Open
          </button>
        </div>
      </header>

      {preferSheet ? (
        <div className="workspace-panel">
          <h2>{app.name}</h2>
          <p>
            {native
              ? "It is running in a secure browser sheet. Close that sheet — or tap Back — to return to ZERO ONE."
              : "This page opens in another tab. If your browser blocked it, tap Open below."}
          </p>
          {app.needsMedia && (
            <p className="tip">CallChat may ask for camera and microphone when you join a call.</p>
          )}
          <div className="btn-row center">
            <button type="button" className="btn primary" onClick={() => void openExternal(app.url)}>
              Open {app.name}
            </button>
            <button type="button" className="btn ghost" onClick={onBack}>
              Back to command center
            </button>
          </div>
          {failed && <p className="error-text">Could not open — check your connection and try again.</p>}
        </div>
      ) : (
        <>
          {loading && !failed && (
            <div className="workspace-loading" role="status">
              <span className="spinner" />
              <strong>Opening {app.name}…</strong>
            </div>
          )}
          {failed ? (
            <div className="workspace-panel">
              <h2>This site cannot run inside the frame</h2>
              <p>Many secure sites block embedding. Opening outside still uses your normal login.</p>
              <button type="button" className="btn primary" onClick={() => void openExternal(app.url)}>
                Open {app.name}
              </button>
            </div>
          ) : (
            <iframe
              key={`${app.id}-${reloadKey}`}
              title={app.name}
              className="workspace-frame"
              src={app.url}
              allow="camera 'none'; microphone 'none'; clipboard-read 'none'; clipboard-write 'none'"
              referrerPolicy="no-referrer"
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
