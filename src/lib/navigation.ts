import type { ProbeState } from "./types";
import { backRoute, exitDelayMs, probeStatus, visibleLayer } from "./navigation-table";

type Surface = {
  workspace: boolean;
  reset: boolean;
  bookmarks: boolean;
  guide: boolean;
  checklist: boolean;
  help: boolean;
  news: boolean;
};
type Device = {
  hardware: boolean;
  ready: boolean;
  home: boolean;
  history: boolean;
  note: "idle" | "saving" | "saved" | "error";
  elapsedMs: number;
};
const actions = [
  "stay", "workspace", "reset", "bookmarks", "guide", "checklist", "help",
  "news", "home", "saving", "recover-note", "exit",
] as const;

export function backAction(s: Surface, d: Device) {
  const layer = +s.workspace | (+s.reset << 1) | (+s.bookmarks << 2) | (+s.guide << 3) |
    (+s.checklist << 4) | (+s.help << 5) | (+s.news << 6);
  const route = +d.hardware | (+d.ready << 1) | (+d.home << 2) | (+d.history << 3) |
    (+(d.note === "saving") << 4) | (+(d.note === "error") << 5) | (+!(d.elapsedMs >= exitDelayMs) << 6);
  return actions[visibleLayer[layer] || backRoute[route]] ?? "stay";
}

type BackEvent = { canGoBack: boolean };
type Subscription = { remove: () => Promise<void> };
type Listen = (cb: (event: BackEvent) => void) => Promise<Subscription>;

// Capacitor's registration may finish after React has replaced the tree.
// A disposed callback is inert even during the asynchronous remove().
export function bindDeviceBack(listen: Listen, dispatch: (canGoBack: boolean) => void) {
  let live = true;
  let handle: Subscription | undefined;
  const remove = (h: Subscription) => { void h.remove().catch(() => {}); };
  void listen((event) => {
    if (live) dispatch(event.canGoBack !== false);
  }).then((registered) => {
    if (live) handle = registered;
    else remove(registered);
  }).catch(() => { live = false; });
  return () => {
    if (!live) return;
    live = false;
    if (handle) remove(handle);
  };
}

export function checkSummary(values: (ProbeState | undefined)[]) {
  let good = 0, bad = 0, mask = 0;
  for (const value of values) {
    if (value === "reachable") { good++; mask |= 4; }
    else if (value === "unreachable") { bad++; mask |= 8; }
    else mask |= value === "checking" ? 1 : 2;
  }
  switch (probeStatus[mask]) {
    case 0: return { label: "Services not checked yet", tone: "idle" as const };
    case 1: return { label: "Checking services…", tone: "checking" as const };
    case 2: return { label: `All ${good} core services reachable`, tone: "ok" as const };
    case 3: return { label: "Core services unreachable — check network", tone: "bad" as const };
    case 4: return { label: `${good} reachable · ${bad} unreachable`, tone: "mixed" as const };
    default: return { label: "Service check incomplete. Check again.", tone: "mixed" as const };
  }
}

// Acquire synchronously, before haptics or any network call. Overlapping
// taps see the same completion and cannot replace newer per-service results.
export function sharedCheck(run: () => Promise<void>) {
  let current: Promise<void> | undefined;
  return () => {
    if (!current) current = Promise.resolve().then(run).finally(() => { current = undefined; });
    return current;
  };
}
