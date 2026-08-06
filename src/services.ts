export type ServiceId = "home" | "openzero" | "zerothink" | "zmail" | "callchat";

export interface ServiceDefinition {
  id: Exclude<ServiceId, "home">;
  name: string;
  short: string;
  description: string;
  accent: string;
  url: string;
  externalHint: string;
}

export const SERVICES: ServiceDefinition[] = [
  {
    id: "openzero",
    name: "OpenZero",
    short: "AI",
    description: "Models, runs, tools and the full OpenZero panel.",
    accent: "#00ff85",
    url: "https://openzero.talktoai.org/",
    externalHint: "Full panel works best in the system browser on some devices.",
  },
  {
    id: "zerothink",
    name: "ZeroThink",
    short: "Think",
    description: "Research studio, reasoning, and durable memory.",
    accent: "#a970ff",
    url: "https://zerothink.talktoai.org/studio",
    externalHint: "Google sign-in may open the system browser once.",
  },
  {
    id: "zmail",
    name: "ZMail",
    short: "Mail",
    description: "Secure mail and workspace messaging.",
    accent: "#20c8ff",
    url: "https://webmail.zmail.my/?_task=workspace",
    externalHint: "Stay signed in inside this app after first login.",
  },
  {
    id: "callchat",
    name: "CallChat",
    short: "Call",
    description: "Voice, video and live presence.",
    accent: "#ff4fd8",
    url: "https://callchat.org/app/",
    externalHint: "Camera and mic require your permission.",
  },
];

export const DESKTOP_DOWNLOAD = "https://talktoai.org/ZeroOne/";
export const SOURCE_URL = "https://github.com/ResearchForumOnline/ZERO-ONE-Mobile";
