import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { LINKS } from "./catalog";
import type { OpenMode } from "./types";

export function opensInBrowser(url: string, mode: OpenMode) {
  // GitHub project and release pages reject embedded frames.
  return mode === "sheet" || new URL(url).hostname === "github.com";
}

export function isNative() {
  return Capacitor.isNativePlatform();
}

export function platformLabel() {
  if (!isNative()) return "Web · add to Home Screen for best use";
  return Capacitor.getPlatform() === "ios" ? "iPhone / iPad" : "Android";
}

export async function lightTap() {
  try {
    if (isNative()) await Haptics.impact({ style: ImpactStyle.Light });
  } catch {
    // web / unsupported
  }
}

export async function openExternal(url: string) {
  if (isNative()) {
    await Browser.open({ url, presentationStyle: "fullscreen" });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

export async function shareInstallLink() {
  const data = {
    title: "Install ZERO ONE",
    text: "ZERO ONE Mobile setup guide",
    url: LINKS.installHub,
  };
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    await navigator.share(data);
    return "shared" as const;
  }
  await copyText(LINKS.installHub);
  return "copied" as const;
}

export async function shareText(title: string, text: string) {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    await navigator.share({ title, text });
    return "shared" as const;
  }
  await copyText(text);
  return "copied" as const;
}

export async function copyText(text: string) {
  if (!text) return;
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for older webviews
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.left = "-9999px";
  document.body.appendChild(el);
  el.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Copy unavailable");
  } finally { document.body.removeChild(el); }
}

/**
 * Network-layer reachability only (no-cors).
 * Success means the browser could contact the host — not that login works.
 */
export async function probeUrl(url: string, timeoutMs = 6500): Promise<{ ok: boolean; ms: number }> {
  const start = performance.now();
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    await fetch(url, {
      method: "HEAD",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      mode: "no-cors",
      cache: "no-store",
      signal: ctrl.signal,
    });
    return { ok: true, ms: Math.round(performance.now() - start) };
  } catch {
    return { ok: false, ms: Math.round(performance.now() - start) };
  } finally {
    window.clearTimeout(timer);
  }
}

export function wordCount(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}

export function formatWhen(iso?: string): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}
