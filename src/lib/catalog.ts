import type { AppCategory, AppItem, ChangelogEntry, FaqItem, ToolItem } from "./types";
import { rankSearch } from "./search";

export const APP_VERSION = "0.8.1";
export const APP_BUILD = 14;

export const MOBILE_RELEASE = "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest";

export const CORE_APPS: AppItem[] = [
  {
    id: "openzero",
    name: "OpenZero",
    short: "AI",
    description: "Set up a local AI server on your computer.",
    accent: "#00ff85",
    url: "https://github.com/ResearchForumOnline/OpenZero",
    category: "ai",
    tip: "See setup instructions and model choices.",
    keywords: [
      "chat",
      "models",
      "assistant",
      "fit 3"
    ],
    featured: true,
    badge: "Project"
  },
  {
    id: "zerothink",
    name: "ZeroThink",
    short: "Think",
    description: "Research workspace and setup guide.",
    accent: "#a970ff",
    url: "https://github.com/ResearchForumOnline/ZeroThink",
    category: "ai",
    tip: "Follow the project guide on a supported computer.",
    keywords: [
      "research",
      "studio"
    ],
    featured: true,
    badge: "Project"
  },
  {
    id: "talk-code",
    name: "TalkToAi Code",
    short: "Code",
    description: "Get the desktop assistant with local chat and voice.",
    accent: "#20c8ff",
    url: "https://github.com/ResearchForumOnline/TalkToAi-Code/releases/latest",
    category: "ai",
    tip: "Choose your computer’s platform on GitHub Releases.",
    keywords: [
      "agent zero",
      "voice",
      "fit 3"
    ],
    featured: true,
    badge: "Project"
  },
  {
    id: "callchat",
    name: "CallChat",
    short: "Call",
    description: "Set up your own voice and video calls.",
    accent: "#ff4fd8",
    url: "https://github.com/ResearchForumOnline/CallChat",
    category: "comms",
    tip: "See the project guide before starting your own service.",
    keywords: [
      "video",
      "calls",
      "voice"
    ],
    featured: true,
    badge: "Project"
  }
];

export const ECOSYSTEM_APPS: AppItem[] = [
  {
    id: "zchip",
    name: "ZChip",
    short: "Fit 3",
    description: "Check supported models and review recovery options for Fit 3.",
    accent: "#f9a8d4",
    url: "https://github.com/ResearchForumOnline/ZChip",
    category: "tools",
    tip: "Use ZChip Auto on Windows to check local model files.",
    keywords: [
      "GGUF",
      "SpectraMind",
      "V14"
    ]
  },
  {
    id: "zmath",
    name: "ZMath Code",
    short: "Math",
    description: "Explore the language behind the offline V14 inspector.",
    accent: "#93c5fd",
    url: "https://github.com/ResearchForumOnline/ZMath-Code",
    category: "learn",
    tip: "Open Tools here to inspect words offline.",
    keywords: [
      "ZMath",
      "V14"
    ]
  },
  {
    id: "zsec",
    name: "ZSEC Shield",
    short: "ZSEC",
    description: "Review the desktop scanner and its limitations.",
    accent: "#86efac",
    url: "https://github.com/ResearchForumOnline/ZSEC-Shield",
    category: "secure",
    tip: "The phone app does not scan your folders.",
    keywords: []
  },
  {
    id: "research",
    name: "Research",
    short: "Lab",
    description: "Browse public papers and supporting files.",
    accent: "#c4b5fd",
    url: "https://github.com/ResearchForumOnline/research",
    category: "learn",
    tip: "Read the documentation accompanying each paper.",
    keywords: []
  },
  {
    id: "talktoai",
    name: "TalkToAI home",
    short: "Home",
    description: "Find current projects and news.",
    accent: "#fbbf24",
    url: "https://talktoai.org/",
    category: "work",
    tip: "Visit the project website.",
    keywords: []
  },
  {
    id: "desktop-dl",
    name: "Desktop app",
    short: "PC",
    description: "View published desktop installers and checksums.",
    accent: "#38bdf8",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop/releases/latest",
    category: "tools",
    tip: "Choose the package for your computer.",
    keywords: []
  },
  {
    id: "github-desktop",
    name: "Desktop source",
    short: "Git",
    description: "ZERO ONE Desktop source on GitHub.",
    accent: "#e2e8f0",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop",
    category: "tools",
    tip: "Read desktop documentation and view issues.",
    keywords: []
  },
  {
    id: "github-mobile",
    name: "Mobile source",
    short: "Git",
    description: "ZERO ONE Mobile code and installation guide.",
    accent: "#cbd5e1",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
    category: "tools",
    tip: "See published releases and checksums.",
    keywords: []
  }
];

export const ALL_APPS: AppItem[] = [...CORE_APPS, ...ECOSYSTEM_APPS];

export const TOOLS: ToolItem[] = [
  {
    id: "probe",
    name: "Check core services",
    description: "Check whether the official project pages respond from this network.",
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
    description: "Share the installation guide or copy its link.",
    action: "share",
    accent: "#20c8ff",
  },
  {
    id: "copy-install",
    name: "Copy install link",
    description: "Copies https://github.com/ResearchForumOnline/ZERO-ONE-Mobile to the clipboard.",
    action: "copy",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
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
    description: "View the latest published desktop packages.",
    action: "desktop",
    url: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop/releases/latest",
    accent: "#38bdf8",
  },
  {
    id: "tab-pilot",
    name: "Tab Pilot for Chrome / Brave",
    description: "Review the desktop extension and requested permissions in the Chrome Web Store.",
    action: "open",
    url: "https://chromewebstore.google.com/detail/openzero-tab-pilot/cgaalobjjknalamgchppccbocnhonhbf",
    accent: "#16e8d5",
  },
  {
    id: "apk",
    name: "Android releases",
    description: "View the latest published build and checksums on GitHub.",
    action: "open",
    url: MOBILE_RELEASE,
    accent: "#4ade80",
  },
  {
    id: "status-json",
    name: "Release status (JSON)",
    description: "Latest published Android release details from GitHub.",
    action: "open",
    url: "https://api.github.com/repos/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest",
    accent: "#94a3b8",
  },
];

export const ASSISTANT_FAQ: FaqItem[] = [
  {
    q: "What is ZERO ONE?",
    a: "Find official project guides, inspect V14 words offline, keep notes and bookmarks on your device and choose which sites to open.",
    tags: ["intro", "overview"],
  },
  {
    q: "Is this just a bookmark list?",
    a: "No. You get favorites, recent apps, search, service checks, private notes, bookmarks, a security checklist, and short help. The desktop app also keeps sessions signed in and can run ZSEC folder scans.",
    tags: ["features"],
  },
  {
    q: "How do I install this on my phone?",
    a: "Use Add to Home Screen in Safari or Chrome when viewing the web app. For Android builds, open the official GitHub releases.",
    link: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
    tags: ["install", "iphone", "android"],
  },
  {
    q: "How do I stay signed in?",
    a: "Each website manages its own session in your browser. ZERO ONE Mobile does not store your account credentials.",
    link: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop/releases/latest",
    tags: ["login", "desktop"],
  },
  {
    q: "Where is ZSEC folder scanning?",
    a: "Folder scanning is available on the desktop. The mobile app links to the project guide and does not scan local folders.",
    link: "https://github.com/ResearchForumOnline/ZSEC-Shield",
    tags: ["security", "zsec"],
  },
  {
    q: "Does ZERO ONE sell my data?",
    a: "The app has no advertising or analytics SDK. Notes and favorites stay on this device. Sites you visit have their own policies.",
    link: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/blob/master/store/PRIVACY_MOBILE.md",
    tags: ["privacy"],
  },
  {
    q: "Why does “Check services” say reachable, not online?",
    a: "The check only verifies that the host responds from your network. It is not a full login or health API. Treat “unreachable” as a network or outage signal, then try the app itself.",
    tags: ["status", "tools"],
  },
  {
    q: "Android warned me about unknown apps — is that normal?",
    a: "Yes for sideloaded APKs. Only install packages from the official GitHub release, and verify the SHA-256 when you can.",
    link: MOBILE_RELEASE,
    tags: ["android", "apk", "security"],
  },
  {
    q: "How do I get the Windows app?",
    a: "Open the official ZERO ONE Desktop releases page and check the package name and checksum for your system.",
    link: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop/releases/latest",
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
  "Only grant site permissions when you use the feature that needs them",
  "No advertising or analytics SDK inside the ZERO ONE shell",
  "Notes, favorites, and bookmarks stay on this device unless you copy them out",
  "Service checks prove network reachability — not full account health",
  "Folder scanning (ZSEC) is desktop-only and on-demand",
  "Install APKs only from official GitHub Releases",
  "Windows SmartScreen may warn on unsigned desktop builds — verify checksums",
  "Reset local data anytime from More → Reset this device",
];

export const GETTING_STARTED = [
  {
    title: "Pin the four core apps",
    body: "OpenZero, ZeroThink, TalkToAi Code and CallChat have official project links. Star what you use most.",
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
    body: "Check the published Android release and its checksum before installing.",
  },
  {
    title: "Desktop for long sessions",
    body: "For all-day work, install the desktop app — workspaces stay open between tabs, and ZSEC offers explicit on-demand folder scans.",
  },
];

export const CHANGELOG: ChangelogEntry[] = [
  {
    version: "0.8.1",
    date: "2026-12-30",
    highlights: [
      "Compare up to 128 V14 words offline. Paste your own list or try the sample in Tools.",
      "See separate counts for exact words, possible matches, unresolved words and invalid entries.",
      "Tap a valid word to inspect its bits. Your original list stays unchanged.",
    ],
  },
  {
    version: "0.8.0",
    date: "2026-12-28",
    highlights: [
      "Back and Escape close one layer at a time. A rapid second Back press no longer exits the app.",
      "If a note is still saving or needs attention, Back keeps it open for recovery.",
      "Repeated taps on Check services now share one check and wait for all results.",
    ],
  },
  {
    version: "0.7.0",
    date: "2026-12-28",
    highlights: [
      "Find apps and help by combining keywords in any order, even offline.",
      "Track all the bits you change in Tools. The inspector now remembers your starting payload.",
      "Try cancellation to see how two wrong products can still give the right total.",
    ],
  },
  {
    version: "0.6.0",
    date: "2026-12-28",
    highlights: [
      "Try a signed dot product in Tools. Change the inputs and weights to see both products and their sum.",
      "Tap any example word to inspect its bits and compare the two signed values.",
      "Run the bundled ZMath program offline and view its source in the inspector.",
    ],
  },
  {
    version: "0.5.1",
    date: "2026-12-28",
    highlights: [
      "Inspect V14 words offline in Tools and compare signed ZChip and ZMath values.",
      "Notes now confirm successful saves and offer a retry if storage fails.",
      "Empty favorites stay empty. Reset clears only ZERO ONE preferences.",
    ],
  },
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
  installHub: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
  desktop: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop/releases/latest",
  downloads: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest",
  mobilePrivacy: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/blob/master/store/PRIVACY_MOBILE.md",
  statusJson: "https://api.github.com/repos/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest",
  sourceMobile: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile",
  sourceDesktop: "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop",
  playKit: "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/tree/master/store/play-console-kit",
  androidReleases: MOBILE_RELEASE,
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

function appFields(app: AppItem) {
  return {
    title: app.name,
    keywords: [app.short, app.category, app.badge || "", ...(app.keywords || [])],
    description: app.description + " " + app.tip,
  };
}

export function matchesAppQuery(app: AppItem, q: string): boolean {
  return rankSearch([app], q, appFields).length > 0;
}

export function searchApps(query: string, category: AppCategory | "all") {
  const pool = category === "all" ? ALL_APPS : ALL_APPS.filter(app => app.category === category);
  return rankSearch(pool, query, appFields);
}

export function searchHelp(query: string) {
  return rankSearch(ASSISTANT_FAQ, query, item => ({
    title: item.q, description: item.a, keywords: item.tags,
  }));
}
