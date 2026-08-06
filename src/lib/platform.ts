import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { LINKS } from "./catalog";

export function isNative() {
  return Capacitor.isNativePlatform();
}

export function platformLabel() {
  if (!isNative()) return "Web · install to Home Screen";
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
    title: "ZERO ONE",
    text: "Private command center for AI, mail, calls, and tools.",
    url: LINKS.installHub,
  };
  if (typeof navigator !== "undefined" && navigator.share) {
    await navigator.share(data);
    return "shared";
  }
  await navigator.clipboard.writeText(LINKS.installHub);
  return "copied";
}

export async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

export async function probeUrl(url: string, timeoutMs = 6500): Promise<{ ok: boolean; ms: number }> {
  const start = performance.now();
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    await fetch(url, {
      method: "GET",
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
