[![android-ci](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/actions/workflows/android-ci.yml/badge.svg)](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/actions/workflows/android-ci.yml)

# ZERO ONE Mobile

Private **command center** for the TalkToAI stack — **OpenZero**, **ZeroThink**, **ZMail**, and **CallChat** — plus docs, tools, notes, and install links.

Available as:

- **Installable PWA** (Home Screen on iOS/Android) → [talktoai.org/ZeroOne/app](https://talktoai.org/ZeroOne/app/)
- **Capacitor Android** app (`org.talktoai.zeroone`) with signed APK / AAB releases
- **Capacitor iOS** project — open in Xcode on a Mac for TestFlight / App Store signing

**Current mobile version: 0.4.0** (versionCode 7)

| Artifact | Where |
|----------|--------|
| PWA | https://talktoai.org/ZeroOne/app/ |
| Latest APK (alias) | https://talktoai.org/ZeroOne/ZERO-ONE-android-latest.apk |
| Signed APK 0.4.0 | https://talktoai.org/ZeroOne/ZERO-ONE-0.4.0-android-release.apk |
| Play AAB | https://talktoai.org/ZeroOne/ZERO-ONE-0.4.0-android-release.aab |
| Install hub | https://talktoai.org/ZeroOne/install/ |
| Privacy | https://talktoai.org/ZeroOne/privacy-mobile.html |
| Status JSON | https://talktoai.org/ZeroOne/status.json |
| Store guides | `store/PLAY_STORE.md`, `store/APP_STORE.md` |

**Upload keystore** lives only on the build machine and GitHub Actions secrets — never in git.

Desktop installers (stay signed-in, ZSEC) remain at [talktoai.org/ZeroOne](https://talktoai.org/ZeroOne/).

## What 0.4.0 improves

- Clearer wording (less jargon; honest “reachable” service checks)
- What’s new + getting started checklists in the app
- Notes: word count, share/export, confirmed reset
- Always-current APK link (`ZERO-ONE-android-latest.apk`)
- Official ZERO ONE logo on launcher, splash, PWA, and in-app chrome

## Quick start

```bash
npm install
npm run dev
```

## Build web / PWA

```bash
npm run build
```

Output is `dist/` — deploy to `https://talktoai.org/ZeroOne/app/`.

## Native shells

```bash
npm run cap:sync
npx cap open android
npx cap open ios   # macOS + Xcode
```

### Android release (local)

```powershell
npm run android:release
```

Requires JDK 21, Android SDK, and `android/keystore.properties` (or secrets under `~/.zero-one-secrets`).

### iOS

Requires Xcode on macOS. Open the `ios` project after `cap sync`, set signing team, archive for TestFlight / App Store.

## Branding assets

```bash
python scripts/generate-android-branding.py
python scripts/generate-ios-appicon.py
```

Source mark: desktop repo `assets/zero-one-icon.png`.

## Security notes

- Remote workspaces load over HTTPS only.
- Service checks prove network reachability (not full account health).
- Camera and microphone are only requested when CallChat needs them.
- Notes, favorites, and bookmarks stay on-device in this shell.
- Desktop **ZSEC** folder scanning is not part of the mobile shell.

## License

Apache-2.0 · QUANTUMENCRYPTION1 LTD
