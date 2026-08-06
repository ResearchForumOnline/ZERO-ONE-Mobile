export const APP_VERSION = "0.2.0";
export const APP_BUILD = 4;

export type TabId = "home" | "apps" | "tools" | "notes" | "more";
export type OpenMode = "embed" | "sheet";

export interface AppItem {
  id: string;
  name: string;
  short: string;
  description: string;
  accent: string;
  url: string;
  category: "ai" | "comms" | "work" | "learn" | "secure" | "tools";
  tip: string;
  needsMedia?: boolean;
  featured?: boolean;
  badge?: string;
}

export interface ToolItem {
  id: string;
  name: string;
  description: string;
  action: "open" | "copy" | "share" | "notes" | "status" | "desktop" | "checklist";
  url?: string;
  accent: string;
}

export const CORE_APPS: AppItem[] = [
  {
    id: "openzero",
    name: "OpenZero",
    short: "AI",
    description: "Free AI panel — models, runs, tools, voice.",
    accent: "#00ff85",
    url: "https://openzero.talktoai.org/",
    category: "ai",
    tip: "Sign in once if the panel asks. Local-friendly AI workspace.",
    featured: true,
    badge: "Core",
  },
  {
    id: "zerothink",
    name: "ZeroThink",
    short: "Think",
    description: "Deeper research, reasoning, studio & memory.",
    accent: "#a970ff",
    url: "https://zerothink.talktoai.org/studio",
    category: "ai",
    tip: "Google sign-in may open once in a secure sheet, then return here.",
    featured: true,
    badge: "Core",
  },
  {
    id: "zmail",
    name: "ZMail",
    short: "Mail",
    description: "Secure mail, files, workspace messaging.",
    accent: "#20c8ff",
    url: "https://webmail.zmail.my/?_task=workspace",
    category: "comms",
    tip: "Stay signed in after first login on this phone.",
    featured: true,
    badge: "Core",
  },
  {
    id: "callchat",
    name: "CallChat",
    short: "Call",
    description: "Voice, video and live presence.",
    accent: "#ff4fd8",
    url: "https://callchat.org/app/",
    category: "comms",
    tip: "Camera & mic only when you start a call.",
    needsMedia: true,
    featured: true,
    badge: "Core",
  },
];

export const ECOSYSTEM_APPS: AppItem[] = [
  {
    id: "howto",
    name: "How To store",
    short: "Learn",
    description: "$1 digital packs — plain-English how-tos.",
    accent: "#ffd166",
    url: "https://talktoai.org/how-to/",
    category: "learn",
    tip: "Instant download after PayPal. Family-safe catalogue.",
    badge: "Shop",
  },
  {
    id: "dna",
    name: "DNA reports",
    short: "DNA",
    description: "Private DNA / ancestry style reports.",
    accent: "#5eead4",
    url: "https://talktoai.org/dna",
    category: "learn",
    tip: "Opens the DNA product page on talktoai.org.",
  },
  {
    id: "docs",
    name: "Docs & manuals",
    short: "Docs",
    description: "Ecosystem guides, manuals, PDFs.",
    accent: "#93c5fd",
    url: "https://docs.talktoai.org/",
    category: "learn",
    tip: "Official documentation hub.",
  },
  {
    id: "fwp",
    name: "FreeWebPanel",
    short: "Panel",
    description: "Hosting control panel — sites, SSL, mail, SQL.",
    accent: "#34d399",
    url: "https://freewebpanel.com/",
    category: "work",
    tip: "Server control panel for domains and hosting ops.",
  },
  {
    id: "zsec",
    name: "ZSEC info",
    short: "ZSEC",
    description: "Security scanner product page (full scan on desktop).",
    accent: "#86efac",
    url: "https://talktoai.org/zsec/",
    category: "secure",
    tip: "On-device folder scanning is a desktop ZERO ONE feature.",
  },
  {
    id: "research",
    name: "Research",
    short: "Lab",
    description: "Research Forum / TalkToAI research lane.",
    accent: "#c4b5fd",
    url: "https://research.talktoai.org/",
    category: "learn",
    tip: "Research and community context.",
  },
  {
    id: "gateway",
    name: "Gateway",
    short: "Gate",
    description: "TalkToAI gateway entry.",
    accent: "#67e8f9",
    url: "https://talktoai.org/gateway",
    category: "tools",
    tip: "Infrastructure / gateway landing.",
  },
  {
    id: "talktoai",
    name: "TalkToAI home",
    short: "Home",
    description: "Main site — ecosystem overview.",
    accent: "#fbbf24",
    url: "https://talktoai.org/",
    category: "work",
    tip: "Marketing site and product map.",
  },
  {
    id: "desktop-dl",
    name: "Desktop app",
    short: "PC",
    description: "Windows / Mac / Linux installers + QR hub.",
    accent: "#38bdf8",
    url: "https://talktoai.org/ZeroOne/install/",
    category: "tools",
    tip: "Full desktop command center with stay-signed-in + ZSEC.",
    badge: "PC",
  },
  {
    id: "github-desktop",
    name: "Desktop source",
    short: "Git",
    description: "ZERO ONE Desktop open source.",
    accent: "#e2e8f0",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop",
    category: "tools",
    tip: "Apache-2.0 source and releases.",
  },
  {
    id: "github-mobile",
    name: "Mobile source",
    short: "Git",
    description: "This app’s open source + APKs.",
    accent: "#cbd5e1",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
    category: "tools",
    tip: "Releases, issues, and store kits.",
  },
  {
    id: "zmath",
    name: "ZMath",
    short: "Math",
    description: "ZMath secure / research surface.",
    accent: "#f9a8d4",
    url: "https://talktoai.org/zmath/",
    category: "secure",
    tip: "Security / math research product page.",
  },
];

export const ALL_APPS: AppItem[] = [...CORE_APPS, ...ECOSYSTEM_APPS];

export const TOOLS: ToolItem[] = [
  {
    id: "probe",
    name: "Service status check",
    description: "Ping core workspaces and show online/offline.",
    action: "status",
    accent: "#00ff85",
  },
  {
    id: "checklist",
    name: "Security checklist",
    description: "HTTPS, permissions, desktop ZSEC, signed APK tips.",
    action: "checklist",
    accent: "#ffd166",
  },
  {
    id: "share",
    name: "Share ZERO ONE",
    description: "Send the install hub link to a friend.",
    action: "share",
    accent: "#20c8ff",
  },
  {
    id: "copy-install",
    name: "Copy install link",
    description: "Copy https://talktoai.org/ZeroOne/install/",
    action: "copy",
    url: "https://talktoai.org/ZeroOne/install/",
    accent: "#a970ff",
  },
  {
    id: "notes",
    name: "Quick notes",
    description: "Private notes stored only on this device.",
    action: "notes",
    accent: "#f472b6",
  },
  {
    id: "desktop",
    name: "Get desktop app",
    description: "Windows stay-signed-in installer + Mac/Linux.",
    action: "desktop",
    url: "https://talktoai.org/ZeroOne/#desktop",
    accent: "#38bdf8",
  },
  {
    id: "apk",
    name: "Android APK",
    description: "Signed sideload package for this phone.",
    action: "open",
    url: "https://talktoai.org/ZeroOne/ZERO-ONE-0.1.1-android-release.apk",
    accent: "#4ade80",
  },
  {
    id: "playkit",
    name: "Play Console kit",
    description: "AAB, listing copy, screenshots for Google Play.",
    action: "open",
    url: "https://talktoai.org/ZeroOne/play/",
    accent: "#fbbf24",
  },
];

export const ASSISTANT_FAQ: { q: string; a: string; link?: string }[] = [
  {
    q: "What is ZERO ONE?",
    a: "Your private command center for the TalkToAI stack — AI, mail, calls, learning, and tools in one app. Phone shell + full desktop app.",
  },
  {
    q: "How do I stay signed in?",
    a: "On phone: each site keeps normal cookies. On desktop ZERO ONE 0.6.3+: ZeroThink cookies + encrypted ZMail autofill survive restarts.",
    link: "https://talktoai.org/ZeroOne/#desktop",
  },
  {
    q: "Where is ZSEC scanning?",
    a: "Folder scanning ships in the desktop app. This phone app opens ZSEC info and keeps camera/mic locked until CallChat needs them.",
    link: "https://talktoai.org/zsec/",
  },
  {
    q: "How do I install on iPhone?",
    a: "Open the mobile app in Safari → Share → Add to Home Screen. You get a full-screen icon without the App Store.",
    link: "https://talktoai.org/ZeroOne/app/",
  },
  {
    q: "How do I get the Windows app?",
    a: "Use Install hub or Desktop downloads for the 0.6.3 EXE. SmartScreen may warn until Authenticode signing is purchased.",
    link: "https://talktoai.org/ZeroOne/install/",
  },
  {
    q: "Is my data sold?",
    a: "The ZERO ONE shell has no ads SDK and no analytics SDK. Workspaces (mail, AI, calls) have their own policies when you sign in.",
    link: "https://talktoai.org/ZeroOne/privacy-mobile",
  },
];

export const SECURITY_CHECKLIST = [
  "Remote workspaces use HTTPS only",
  "Camera & microphone only for CallChat when you allow",
  "No ad / tracking SDK in the ZERO ONE shell",
  "Notes stay on this device (Preferences storage)",
  "Desktop ZSEC folder scan is separate and on-demand",
  "Prefer APK/checksums from talktoai.org or GitHub Releases",
  "Windows SmartScreen warning is normal for unsigned public builds",
];

export const DESKTOP_DOWNLOAD = "https://talktoai.org/ZeroOne/#desktop";
export const INSTALL_HUB = "https://talktoai.org/ZeroOne/install/";
export const MOBILE_PAGE = "https://talktoai.org/ZeroOne/#mobile";
export const SOURCE_URL = "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile";
export const DESKTOP_SOURCE = "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop";
export const STATUS_JSON = "https://talktoai.org/ZeroOne/status.json";

export function categoryLabel(cat: AppItem["category"]) {
  switch (cat) {
    case "ai": return "AI";
    case "comms": return "Comms";
    case "work": return "Work";
    case "learn": return "Learn";
    case "secure": return "Secure";
    case "tools": return "Tools";
  }
}

export function appById(id: string) {
  return ALL_APPS.find((a) => a.id === id);
}
