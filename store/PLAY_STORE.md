# Google Play Console — ZERO ONE Mobile

**Package:** `org.talktoai.zeroone`  
**GitHub release:** [0.6.0](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/tag/v0.6.0) (versionCode 11). Check the Play track separately.<br>
**Category:** Productivity  
**Free / open source:** Apache-2.0

## One-time setup (you)

1. Create a [Google Play Console](https://play.google.com/console) developer account (~$25 one-time).
2. Create app **ZERO ONE** → package name **must** be `org.talktoai.zeroone`.
3. Complete **App content**: privacy policy, ads (no), target audience, data safety.
4. Upload the **signed AAB** from a release build (see below).
5. Enroll in **Play App Signing** (recommended): Google holds the app signing key; you keep the upload keystore in `~/.zero-one-secrets/`.

### Privacy policy URL

Use: `https://talktoai.org/privacy`  
(or host `store/PRIVACY_MOBILE.md` at `https://talktoai.org/ZeroOne/privacy-mobile.html`)

### Data safety (summary)

| Data type | Collected? | Shared? | Notes |
|-----------|------------|---------|-------|
| Location | No | No | |
| Personal info | No by the shell | No | Workspaces (ZMail etc.) have their own policies |
| Photos / camera | Only when user opens CallChat | To CallChat service | OS permission |
| Microphone | Only for CallChat | To CallChat service | OS permission |
| App activity | No analytics SDK | No | |
| Device IDs | No | No | |

Declare: **no data collected by ZERO ONE shell itself**; embedded third-party workspaces process data under their policies.

## Store listing copy

### Short description (80 chars max)

```
Private shell for OpenZero, ZeroThink, ZMail & CallChat — one calm app.
```

### Full description

```
ZERO ONE is your mobile command center for the TalkToAI stack.

Open four workspaces without juggling bookmarks:
• OpenZero — free AI panel
• ZeroThink — research and deeper reasoning
• ZMail — secure mail
• CallChat — voice and video when you need it

Install once. Sign in to each service as needed. HTTPS only.
Camera and microphone are requested only for CallChat.

Prefer the installable web app? https://talktoai.org/ZeroOne/app/

Desktop (Windows, macOS, Linux) with stay-signed-in and ZSEC:
https://talktoai.org/ZeroOne/

Open source (Apache-2.0):
https://github.com/ResearchForumOnline/ZERO-ONE-Mobile
```

## Build signed release (local)

```powershell
# Secrets live in C:\Users\Administrator\.zero-one-secrets\
# android\keystore.properties points at the upload keystore (gitignored)

cd ZERO-ONE-Mobile
npm run build
npx cap sync android
cd android
.\gradlew.bat bundleRelease assembleRelease
```

Artifacts:

- `android/app/build/outputs/bundle/release/app-release.aab` → upload to Play
- `android/app/build/outputs/apk/release/app-release.apk` → sideload / GitHub

## Screenshots (minimum)

Phone: 2–8 screenshots, 16:9 or 9:16. Capture:

1. Home grid of four workspaces  
2. Help / install tips  
3. ZeroThink or OpenZero open  
4. ZMail open  

Optional feature graphic: 1024×500.

## Contact

Developer: QUANTUMENCRYPTION1 LTD  
Support: https://talktoai.org/ZeroOne/  
Email: use your Play Console contact email
