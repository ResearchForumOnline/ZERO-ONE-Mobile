import type { AppItem, ProbeResult } from "../lib/types";
import { categoryLabel } from "../lib/catalog";
import { IconStar } from "./Icons";

export function AppCard({
  app,
  favorite,
  probe,
  onOpen,
  onToggleFavorite,
  disabled,
}: {
  app: AppItem;
  favorite?: boolean;
  probe?: ProbeResult;
  onOpen: () => void;
  onToggleFavorite?: () => void;
  disabled?: boolean;
}) {
  return (
    <article className="app-card" style={{ ["--accent" as string]: app.accent }}>
      <button type="button" className="app-card-main" onClick={onOpen} disabled={disabled} aria-label={`Open ${app.name}`}>
        <div className="card-top">
          <span className="glyph" aria-hidden="true">{app.short}</span>
          {app.badge ? <span className="badge">{app.badge}</span> : <span className="badge ghost">{categoryLabel(app.category)}</span>}
        </div>
        <strong>{app.name}</strong>
        <small>{app.description}</small>
        {probe && probe.state !== "idle" && (
          <em className={`probe ${probe.state}`}>
            {probe.state}
            {probe.ms != null ? ` · ${probe.ms}ms` : ""}
          </em>
        )}
      </button>
      {onToggleFavorite && (
        <button
          type="button"
          className={`fav-btn ${favorite ? "on" : ""}`}
          aria-label={favorite ? `Remove ${app.name} from favorites` : `Add ${app.name} to favorites`}
          aria-pressed={favorite}
          onClick={onToggleFavorite}
        >
          <IconStar filled={favorite} />
        </button>
      )}
    </article>
  );
}
