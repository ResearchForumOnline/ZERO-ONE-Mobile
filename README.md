[![android-ci](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/actions/workflows/android-ci.yml/badge.svg)](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/actions/workflows/android-ci.yml)

# ZERO ONE Mobile

Private mobile command center for the TalkToAI stack — **OpenZero**, **ZeroThink**, **ZMail**, and **CallChat** — as:

- an **installable PWA** (Home Screen on iOS/Android browsers) → [talktoai.org/ZeroOne/app](https://talktoai.org/ZeroOne/app/)
- a **Capacitor Android** app (`org.talktoai.zeroone`) with GitHub Actions APK builds
- a **Capacitor iOS** app (same app id) — open in Xcode on a Mac, set signing, archive for TestFlight

**Current mobile version: 0.3.1** (versionCode 6) — full command center with official ZERO ONE logo on launcher, splash, PWA, and in-app

| Artifact | Where |
|----------|--------|
| PWA | https://talktoai.org/ZeroOne/app/ |
| Signed APK | https://talktoai.org/ZeroOne/ZERO-ONE-0.3.1-android-release.apk |
| Play AAB | https://talktoai.org/ZeroOne/ZERO-ONE-0.3.1-android-release.aab |
| Privacy | https://talktoai.org/ZeroOne/privacy-mobile.html |
| Store guides | `store/PLAY_STORE.md`, `store/APP_STORE.md`

**Upload keystore** is only on the build machine and GitHub Actions secrets — never in git.

Desktop installers (stay signed-in, ZSEC) remain at [talktoai.org/ZeroOne](https://talktoai.org/ZeroOne/).

## Quick start

```bash
npm install
npm run dev
```

## Build web / PWA

```bash
npm run build
```

Output is `dist/` — deploy to `https://talktoai.org/ZeroOne/app/` (or any HTTPS host).

## Native shells

```bash
npm run cap:sync
npx cap add android   # once
npx cap add ios       # once, on macOS
npx cap open android
npx cap open ios
```

### Android CI

GitHub Actions workflow `.github/workflows/android.yml` builds a debug APK on tags `v*`.

### iOS

Requires Xcode on macOS. Open the `ios` project after `cap sync`, set signing team, archive for TestFlight / App Store.

## Security notes

- Remote workspaces load over HTTPS only.
- Some sites may refuse iframes; the UI offers **Browser** (system browser / Capacitor Browser) as fallback.
- Camera and microphone are only requested when CallChat needs them.
- Desktop **ZSEC Shield** folder scanning is not part of the mobile shell.

## License

Apache-2.0 · QUANTUMENCRYPTION1 LTD
