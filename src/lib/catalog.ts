import type { AppItem, ChangelogEntry, FaqItem, ToolItem } from "./types";

export const APP_VERSION = "0.4.1";
export const APP_BUILD = 8;

/** Always points at the latest signed sideload package on the CDN. */
export const LATEST_APK_URL = "https://talktoai.org/ZeroOne/ZERO-ONE-android-latest.apk";

export const CORE_APPS: AppItem[] = [
  {
    id: "openzero",
    name: "OpenZero",
    short: "AI",
    description: "Everyday AI chat — models, tools, and voice when you need them.",
    accent: "#00ff85",
    url: "https://openzero.talktoai.org/",
    category: "ai",
    tip: "Your main AI workspace. Sign in once if asked.",
    featured: true,
    badge: "Core",
    keywords: ["chat", "llm", "gpt", "assistant"],
  },
  {
    id: "zerothink",
    name: "ZeroThink",
    short: "Think",
    description: "Longer research sessions with memory and structured reasoning.",
    accent: "#a970ff",
    url: "https://zerothink.talktoai.org/studio",
    category: "ai",
    tip: "Google sign-in may open once, then you return here.",
    featured: true,
    badge: "Core",
    keywords: ["research", "studio", "memory"],
  },
  {
    id: "zmail",
    name: "ZMail",
    short: "Mail",
    description: "Secure webmail, files, and workspace messaging.",
    accent: "#20c8ff",
    url: "https://webmail.zmail.my/?_task=workspace",
    category: "comms",
    tip: "Your mail stays signed in after the first login on this phone.",
    featured: true,
    badge: "Core",
    keywords: ["email", "inbox", "files"],
  },
  {
    id: "callchat",
    name: "CallChat",
    short: "Call",
    description: "Voice and video calls when you need a live conversation.",
    accent: "#ff4fd8",
    url: "https://callchat.org/app/",
    category: "comms",
    tip: "Camera and mic are only requested when you start a call.",
    needsMedia: true,
    featured: true,
    badge: "Core",
    keywords: ["video", "voice", "meeting", "webrtc"],
  },
];

export const ECOSYSTEM_APPS: AppItem[] = [
  {
    id: "howto",
    name: "How-To store",
    short: "Learn",
    description: "Plain-English digital how-to packs ($1), instant download.",
    accent: "#ffd166",
    url: "https://talktoai.org/how-to/",
    category: "learn",
    tip: "PayPal checkout, automated delivery, family-safe catalogue.",
    badge: "Shop",
    keywords: ["howto", "guides", "buy", "shop"],
  },
  {
    id: "dna",
    name: "DNA reports",
    short: "DNA",
    description: "Private DNA / ancestry-style reporting products.",
    accent: "#5eead4",
    url: "https://talktoai.org/dna",
    category: "learn",
    tip: "Product page on talktoai.org — not a medical service.",
  },
  {
    id: "docs",
    name: "Docs & manuals",
    short: "Docs",
    description: "Guides and manuals for the TalkToAI ecosystem.",
    accent: "#93c5fd",
    url: "https://docs.talktoai.org/",
    category: "learn",
    tip: "Start here when you need step-by-step product docs.",
  },
  {
    id: "fwp",
    name: "FreeWebPanel",
    short: "Panel",
    description: "Hosting control panel — sites, SSL, mail, databases, backups.",
    accent: "#34d399",
    url: "https://freewebpanel.com/",
    category: "work",
    tip: "For domains and servers you already host.",
  },
  {
    id: "zsec",
    name: "ZSEC Shield",
    short: "ZSEC",
    description: "Security overview. Full folder scanning is on the desktop app.",
    accent: "#86efac",
    url: "https://talktoai.org/zsec/",
    category: "secure",
    tip: "Phone app explains ZSEC; desktop runs the on-device scanner.",
  },
  {
    id: "research",
    name: "Research",
    short: "Lab",
    description: "Research Forum / TalkToAI research landing.",
    accent: "#c4b5fd",
    url: "https://research.talktoai.org/",
    category: "learn",
    tip: "Background research and community context.",
  },
  {
    id: "gateway",
    name: "Gateway",
    short: "Gate",
    description: "Infrastructure gateway entry for TalkToAI services.",
    accent: "#67e8f9",
    url: "https://talktoai.org/gateway",
    category: "tools",
    tip: "Most people can skip this — for operators and routing.",
  },
  {
    id: "talktoai",
    name: "TalkToAI home",
    short: "Home",
    description: "Main website — products, links, and company pages.",
    accent: "#fbbf24",
    url: "https://talktoai.org/",
    category: "work",
    tip: "Marketing site and full product map.",
  },
  {
    id: "desktop-dl",
    name: "Desktop app",
    short: "PC",
    description: "Windows, Mac, and Linux installers with stay-signed-in sessions.",
    accent: "#38bdf8",
    url: "https://talktoai.org/ZeroOne/install/",
    category: "tools",
    tip: "Best experience on a computer: stay signed in + ZSEC.",
    badge: "PC",
  },
  {
    id: "github-desktop",
    name: "Desktop source",
    short: "Git",
    description: "ZERO ONE Desktop — Apache-2.0 open source on GitHub.",
    accent: "#e2e8f0",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop",
    category: "tools",
    tip: "Code, issues, and desktop release assets.",
  },
  {
    id: "github-mobile",
    name: "Mobile source",
    short: "Git",
    description: "This app’s source code, APKs, and release history.",
    accent: "#cbd5e1",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
    category: "tools",
    tip: "Releases, checksums, and store submission kits.",
  },
  {
    id: "zmath",
    name: "ZMath",
    short: "Math",
    description: "ZMath research / security product page.",
    accent: "#f9a8d4",
    url: "https://talktoai.org/zmath/",
    category: "secure",
    tip: "Specialist research surface — not required for daily use.",
  },
  {
    id: "gallery",
    name: "Gallery",
    short: "Art",
    description: "Public gallery of visual work on TalkToAI.",
    accent: "#fda4af",
    url: "https://talktoai.org/gallery/",
    category: "work",
    tip: "Browse visuals; optional for command-center use.",
  },
  {
    id: "photoedit",
    name: "Photo edit",
    short: "Edit",
    description: "Browser image editing tools on TalkToAI.",
    accent: "#a5b4fc",
    url: "https://talktoai.org/photoedit/",
    category: "tools",
    tip: "Quick edits in the browser — no install required.",
  },
];

export const ALL_APPS: AppItem[] = [...CORE_APPS, ...ECOSYSTEM_APPS];

export const TOOLS: ToolItem[] = [
  {
    id: "probe",
    name: "Check core services",
    description: "See if OpenZero, ZeroThink, ZMail, and CallChat answer from this network.",
    action: "status",
    accent: "#00ff85",
  },
  {
    id: "gettingstarted",
    name: "Getting started",
    description: "A short checklist for first-time setup on phone or desktop.",
    action: "gettingstarted",
    accent: "#16e8d5",
  },
  {
    id: "whatsnew",
    name: "What’s new",
    description: "Highlights from the latest ZERO ONE Mobile release.",
    action: "whatsnew",
    accent: "#a970ff",
  },
  {
    id: "checklist",
    name: "Security basics",
    description: "What this app does and does not claim about privacy and safety.",
    action: "checklist",
    accent: "#ffd166",
  },
  {
    id: "bookmarks",
    name: "Your bookmarks",
    description: "Links you saved from workspaces or custom HTTPS URLs.",
    action: "bookmarks",
    accent: "#f472b6",
  },
  {
    id: "share",
    name: "Share install link",
    description: "Send the install hub to a teammate (share sheet or clipboard).",
    action: "share",
    accent: "#20c8ff",
  },
  {
    id: "copy-install",
    name: "Copy install link",
    description: "Copies https://talktoai.org/ZeroOne/install/ to the clipboard.",
    action: "copy",
    url: "https://talktoai.org/ZeroOne/install/",
    accent: "#a970ff",
  },
  {
    id: "notes",
    name: "Private notes",
    description: "Open the notes tab — text stays on this device only.",
    action: "notes",
    accent: "#fb7185",
  },
  {
    id: "desktop",
    name: "Get the desktop app",
    description: "Windows, Mac, Linux — stay signed in and ZSEC on the computer.",
    action: "desktop",
    url: "https://talktoai.org/ZeroOne/#desktop",
    accent: "#38bdf8",
  },
  {
    id: "tab-pilot",
    name: "Tab Pilot for Chrome / Brave",
    description: "Install the official OpenZero extension for consent-controlled work in one approved desktop-browser tab.",
    action: "open",
    url: "https://chromewebstore.google.com/detail/openzero-tab-pilot/cgaalobjjknalamgchppccbocnhonhbf",
    accent: "#16e8d5",
  },
  {
    id: "apk",
    name: "Download Android APK",
    description: "Latest signed package for sideload install (not from Play Store).",
    action: "open",
    url: LATEST_APK_URL,
    accent: "#4ade80",
  },
  {
    id: "status-json",
    name: "Release status (JSON)",
    description: "Machine-readable versions and download URLs for scripts.",
    action: "open",
    url: "https://talktoai.org/ZeroOne/status.json",
    accent: "#94a3b8",
  },
];

export const ASSISTANT_FAQ: FaqItem[] = [
  {
    q: "What is ZERO ONE?",
    a: "One place to open the TalkToAI apps you already use: AI (OpenZero, ZeroThink), mail (ZMail), calls (CallChat), plus docs, hosting tools, and private notes. It is a command center, not a new account system.",
    tags: ["intro", "overview"],
  },
  {
    q: "Is this just a bookmark list?",
    a: "No. You get favorites, recent apps, search, service checks, private notes, bookmarks, a security checklist, and short help. The desktop app also keeps sessions signed in and can run ZSEC folder scans.",
    tags: ["features"],
  },
  {
    q: "How do I install this on my phone?",
    a: "Fastest: open talktoai.org/ZeroOne/app and use “Add to Home Screen” (Safari on iPhone, Chrome menu on Android). Or install the signed Android APK from the install hub.",
    link: "https://talktoai.org/ZeroOne/install/",
    tags: ["install", "iphone", "android"],
  },
  {
    q: "How do I stay signed in?",
    a: "On the phone, each site follows its normal browser-cookie policy. On desktop ZERO ONE 0.6.4+, persistent workspaces keep server-issued sessions attached; optional saved-login help is available only when your operating system provides secure credential storage.",
    link: "https://talktoai.org/ZeroOne/#desktop",
    tags: ["login", "desktop"],
  },
  {
    q: "Where is ZSEC folder scanning?",
    a: "Only in the desktop app. This phone app will not scan your folders. Camera and microphone stay off until you open CallChat and allow them.",
    link: "https://talktoai.org/zsec/",
    tags: ["security", "zsec"],
  },
  {
    q: "Does ZERO ONE sell my data?",
    a: "The shell has no ads SDK and no analytics SDK. Notes and favorites stay on your device. When you open OpenZero, mail, or calls, those services’ own policies apply.",
    link: "https://talktoai.org/ZeroOne/privacy-mobile",
    tags: ["privacy"],
  },
  {
    q: "Why does “Check services” say reachable, not online?",
    a: "The check only verifies that the host responds from your network. It is not a full login or health API. Treat “unreachable” as a network or outage signal, then try the app itself.",
    tags: ["status", "tools"],
  },
  {
    q: "Android warned me about unknown apps — is that normal?",
    a: "Yes for sideloaded APKs. Only install packages from talktoai.org/ZeroOne or the official GitHub release, and verify the SHA-256 when you can.",
    link: LATEST_APK_URL,
    tags: ["android", "apk", "security"],
  },
  {
    q: "How do I get the Windows app?",
    a: "Use the install hub or the downloads page. Prefer the GitHub release EXE and expect a SmartScreen warning until Authenticode signing is purchased.",
    link: "https://talktoai.org/ZeroOne/#desktop",
    tags: ["windows", "desktop"],
  },
  {
    q: "How does OpenZero Tab Pilot connect?",
    a: "On a Windows, Mac, or Linux computer, install Tab Pilot from the Chrome Web Store in Chrome or Brave. Keep OpenZero running at the loopback address shown in ZERO ONE, then choose the one-click local connection in the extension. Every browser tab still requires your explicit grant.",
    link: "https://chromewebstore.google.com/detail/openzero-tab-pilot/cgaalobjjknalamgchppccbocnhonhbf",
    tags: ["openzero", "extension", "brave", "chrome", "browser"],
  },
  {
    q: "Can I open my own HTTPS links?",
    a: "Yes — Apps tab → “Open any HTTPS link”. Non-HTTPS URLs are blocked on purpose.",
    tags: ["apps", "url"],
  },
];

export const SECURITY_CHECKLIST = [
  "Remote workspaces load over HTTPS only",
  "Camera and microphone only for CallChat, and only if you allow them",
  "No advertising or analytics SDK inside the ZERO ONE shell",
  "Notes, favorites, and bookmarks stay on this device unless you copy them out",
  "Service checks prove network reachability — not full account health",
  "Folder scanning (ZSEC) is desktop-only and on-demand",
  "Install APKs only from talktoai.org/ZeroOne or official GitHub Releases",
  "Windows SmartScreen may warn on unsigned desktop builds — verify checksums",
  "Reset local data anytime from More → Reset this device",
];

export const GETTING_STARTED = [
  {
    title: "Pin the four core apps",
    body: "OpenZero, ZeroThink, ZMail, and CallChat are pre-favorited. Star anything else you use daily.",
  },
  {
    title: "Run a service check once",
    body: "Home → Check services. If something is unreachable, fix Wi‑Fi/VPN before troubleshooting logins.",
  },
  {
    title: "Add to Home Screen (recommended)",
    body: "On iPhone: Safari → Share → Add to Home Screen. On Android Chrome: menu → Install app / Add to Home screen.",
  },
  {
    title: "Optional: install the Android APK",
    body: "Use the install hub if you want a native package. Allow installs from your browser once.",
  },
  {
    title: "Desktop for long sessions",
    body: "For all-day work, install the desktop app — workspaces stay open between tabs, and ZSEC offers explicit on-demand folder scans.",
  },
];

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "0.4.1",
    date: "2026-08-09",
    highlights: [
      "Official OpenZero Tab Pilot install and connection guidance",
      "Current desktop 0.6.4 and mobile 0.4.1 download metadata",
      "Capacitor, Vite, and test-tool security updates",
      "Repaired store kits and release links",
    ],
  },
  {
    version: "0.4.0",
    date: "2026-08-06",
    highlights: [
      "Clearer wording throughout — less jargon, honest service checks",
      "What’s new + getting started guides inside the app",
      "Notes: word count, export/share, safer reset confirmation",
      "Always-current Android APK link + fixed install-page checksums",
      "Searchable help, status strip on home, stronger empty states",
    ],
  },
  {
    version: "0.3.1",
    date: "2026-08-06",
    highlights: [
      "Official ZERO ONE logo on launcher, splash, PWA, and in-app chrome",
      "Branding generation pipeline for Android, iOS, and web icons",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-08-06",
    highlights: [
      "Full command-center layout: favorites, tools, notes, assistant",
      "Status probes, bookmarks, security checklist",
    ],
  },
];

export const LINKS = {
  installHub: "https://talktoai.org/ZeroOne/install/",
  desktop: "https://talktoai.org/ZeroOne/#desktop",
  downloads: "https://talktoai.org/ZeroOne/",
  mobilePrivacy: "https://talktoai.org/ZeroOne/privacy-mobile",
  statusJson: "https://talktoai.org/ZeroOne/status.json",
  sourceMobile: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
  sourceDesktop: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop",
  playKit: "https://talktoai.org/ZeroOne/play/",
  latestApk: LATEST_APK_URL,
  mobileRelease: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest",
} as const;

export function categoryLabel(cat: AppItem["category"] | "all") {
  const map = {
    all: "All",
    ai: "AI",
    comms: "Comms",
    work: "Work",
    learn: "Learn",
    secure: "Secure",
    tools: "Tools",
  } as const;
  return map[cat];
}

export function appById(id: string) {
  return ALL_APPS.find((a) => a.id === id);
}

export function probeLabel(state: string | undefined): string {
  switch (state) {
    case "checking":
      return "Checking…";
    case "reachable":
    case "online": // legacy
      return "Reachable";
    case "unreachable":
    case "offline":
      return "Unreachable";
    default:
      return "Not checked";
  }
}

export function matchesAppQuery(app: AppItem, q: string): boolean {
  if (!q) return true;
  const hay = [
    app.name,
    app.description,
    app.short,
    app.category,
    app.badge || "",
    app.tip,
    ...(app.keywords || []),
  ]
    .join(" ")
    .toLowerCase();
  return hay.includes(q);
}
