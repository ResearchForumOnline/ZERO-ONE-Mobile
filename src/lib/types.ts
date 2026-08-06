export type TabId = "home" | "apps" | "tools" | "notes" | "more";
export type OpenMode = "embed" | "sheet";
export type AppCategory = "ai" | "comms" | "work" | "learn" | "secure" | "tools";
export type ProbeState = "idle" | "checking" | "online" | "offline";

export interface AppItem {
  id: string;
  name: string;
  short: string;
  description: string;
  accent: string;
  url: string;
  category: AppCategory;
  tip: string;
  needsMedia?: boolean;
  featured?: boolean;
  badge?: string;
}

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  action: "open" | "copy" | "share" | "notes" | "status" | "desktop" | "checklist" | "bookmarks";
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

export interface ReleaseStatus {
  desktopVersion?: string;
  mobileVersion?: string;
  updated?: string;
}

export interface FaqItem {
  q: string;
  a: string;
  link?: string;
}
