export type ServiceId = "home" | "openzero" | "zerothink" | "zmail" | "callchat" | "help";

export interface ServiceDefinition {
  id: Exclude<ServiceId, "home" | "help">;
  name: string;
  short: string;
  description: string;
  accent: string;
  url: string;
  tip: string;
  needsMedia?: boolean;
}

export const APP_VERSION = "0.1.1";

export const SERVICES: ServiceDefinition[] = [
  {
    id: "openzero",
    name: "OpenZero",
    short: "AI",
    description: "Models, runs, tools and the full OpenZero panel.",
    accent: "#00ff85",
    url: "https://openzero.talktoai.org/",
    tip: "Your free AI panel. Sign in once if prompted.",
  },
  {
    id: "zerothink",
    name: "ZeroThink",
    short: "Think",
    description: "Research studio, deeper reasoning, and memory.",
    accent: "#a970ff",
    url: "https://zerothink.talktoai.org/studio",
    tip: "Google sign-in may open a secure browser once, then return here.",
  },
  {
    id: "zmail",
    name: "ZMail",
    short: "Mail",
    description: "Secure mail, files and workspace messaging.",
    accent: "#20c8ff",
    url: "https://webmail.zmail.my/?_task=workspace",
    tip: "Stay signed in after the first login on this phone.",
  },
  {
    id: "callchat",
    name: "CallChat",
    short: "Call",
    description: "Voice, video and live presence.",
    accent: "#ff4fd8",
    url: "https://callchat.org/app/",
    tip: "Allow camera and microphone only when you start a call.",
    needsMedia: true,
  },
];

export const DESKTOP_DOWNLOAD = "https://talktoai.org/ZeroOne/#desktop";
export const MOBILE_PAGE = "https://talktoai.org/ZeroOne/#mobile";
export const SOURCE_URL = "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile";
export const DESKTOP_SOURCE = "https://github.com/ResearchForumOnline/ZERO-ONE-Desktop";
