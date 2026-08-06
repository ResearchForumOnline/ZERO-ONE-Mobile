export type TabId = "home" | "apps" | "tools" | "notes" | "more";
export type OpenMode = "embed" | "sheet";
export type AppCategory = "ai" | "comms" | "work" | "learn" | "secure" | "tools";
/** Honest probe states — no-cors only proves the host answered at the network layer. */
export type ProbeState = "idle" | "checking" | "reachable" | "unreachable";

export interface AppItem {
  id: string;
  name: string;
  short: string;
  description: string;
  accent: string;
  url: string;
  category: AppCategory;
  /** One-line tip shown in the workspace header */
  tip: string;
  needsMedia?: boolean;
  featured?: boolean;
  badge?: string;
  keywords?: string[];
}

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  action:
    | "open"
    | "copy"
    | "share"
    | "notes"
    | "status"
    | "desktop"
    | "checklist"
    | "bookmarks"
    | "whatsnew"
    | "gettingstarted";
  url?: string;
  accent: string;
}

export interface Bookmark {
  id: string;
  title: string;
  url: string;
  createdAt: string;
}

export interface ProbeResult {
  state: ProbeState;
  ms?: number;
  checkedAt?: string;
}

export interface ReleaseInfo {
  desktopVersion: string;
  mobileVersion: string;
  apkUrl: string;
  aabUrl: string;
  sha256Apk?: string;
  updated?: string;
}

export interface FaqItem {
  q: string;
  a: string;
  link?: string;
  tags?: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  highlights: string[];
}
