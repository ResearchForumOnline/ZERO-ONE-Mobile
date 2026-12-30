[![android-ci](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/actions/workflows/android-ci.yml/badge.svg)](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/actions/workflows/android-ci.yml)

# ZERO ONE Mobile

Inspect V14 words offline, save notes on this device, and find setup guides for OpenZero, ZeroThink, TalkToAi Code, ZChip and CallChat. Network checks run on request.

Available as:

- **Installable PWA** (Home Screen on iOS/Android) → [talktoai.org/ZeroOne/app](https://talktoai.org/ZeroOne/app/)
- **Capacitor Android** app (`org.talktoai.zeroone`) with signed APK / AAB releases
- **Capacitor iOS** project — open in Xcode on a Mac for TestFlight / App Store signing

**[Android 0.8.1](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/tag/v0.8.1)** (build 14) · [Download the signed APK](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.8.1/ZERO-ONE-0.8.1-android-release.apk) · [SHA-256 checksums](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.8.1/SHA256SUMS-mobile-0.8.1.txt) · [Release notes](release-mobile/RELEASE-NOTES-0.8.1.md)

Open **Tools** to inspect a V14 word offline. Try the signed dot product with inputs 3 and −4 and weights −5 and 2. The result is −23. Choose any binary word to inspect it.

The [Mobile 0.8.1 release](release-mobile/RELEASE-NOTES-0.8.1.md) adds offline batch inspection of up to 128 V14 words. The Mobile 0.8.1 and Desktop 8.9.1 sources use the same [ZMath program](zmath/inspect.zm) and bundled [JavaScript module](src/inspect.mjs). No compiler or network is needed. Integer word mapping adapted from Shafaet Brady Hussain’s [Quantum Seal V](https://doi.org/10.5281/zenodo.25464668), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

See [offline search and bit edits](zmath/README.md) for the complete verification steps. In the inspector, expand **Compare signed weights** and choose **Try cancellation** to compare the products even when the two totals agree.

Developers can regenerate the module with [ZMath Code 0.1.16](https://github.com/ResearchForumOnline/ZMath-Code) by writing to an unused path with `zmath emit-host zmath/inspect.zm -o inspect.mjs` and comparing it to `src/inspect.mjs`. To compare all 16,384 recovery decisions with the external compiler, put `zmath` 0.1.9 or later on PATH and run `node scripts/check-v14.mjs` with Node 24.

Use `node scripts/check-v14.mjs --host /path/to/zmath` with version 0.1.16 to compare the bundled module with a fresh build as well.

| Artifact | Where |
|----------|--------|
| PWA | https://talktoai.org/ZeroOne/app/ |
| Android builds | [Official release assets and checksums](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest) |
| Privacy | [Mobile privacy summary](store/PRIVACY_MOBILE.md) |
| Release metadata | [GitHub Releases API](https://api.github.com/repos/ResearchForumOnline/ZERO-ONE-Mobile/releases/latest) |
| Store guides | `store/PLAY_STORE.md`, `store/APP_STORE.md` |

**Upload keystore** lives only on the build machine and GitHub Actions secrets — never in git.

Get [desktop installers](https://github.com/ResearchForumOnline/ZERO-ONE-Desktop/releases/latest) from the desktop repository.

## Android upgrade checks

The tag workflow runs `node scripts/verify-android-release.mjs` before it publishes assets. It requires the tag to match the source version, the APK package to be `org.talktoai.zeroone`, the build number to match the catalog and exceed 13, a non-debuggable APK targeting API 36 or later, and both signatures to verify with the same public certificate as the published 0.4.1 APK and AAB. An intentional key rotation needs a separate review of the upgrade path. The verification script only needs the public artifacts, Android build tools and a JDK.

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

### Android 16 release checks

The Android shell compiles against API 36 and targets API 36. Its minimum stays at API 23. Capacitor adds system-bar and display-cutout margins on Android 15 and later. Check both gesture and three-button navigation on a device, including Back with an unsaved note open.

Use Node 24, JDK 21, Android SDK Platform 36 and Build Tools 36.0.0. The project pins Android Gradle Plugin 8.10.1 and the Gradle 8.11.1 distribution checksum. Install dependencies with `npm ci` in a clean checkout.

```bash
python scripts/bump-android-version.py --check
python scripts/test_android_version.py
npm run check
npx cap sync android
cd android
./gradlew :app:testReleaseUnitTest :app:assembleRelease :app:bundleRelease --max-workers=1
```

On Windows use `gradlew.bat`. Run the version helper without `--check` to sync the Gradle fields after updating the package and mobile catalog. It refuses downgrades and reused build numbers when changing versions.

A clean checkout without local signing configuration produces unsigned packages. They are for review only. The host tests check the offline inspector, bundled bridge settings and network policy. Run the device tests separately with a signed test build.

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
- The mobile shell does not request camera or microphone permission. Sites opened in a separate browser manage their own permissions.
- Notes, favorites, and bookmarks stay on-device in this shell.
- Desktop **ZSEC** folder scanning is not part of the mobile shell.

## License

Apache-2.0 · QUANTUMENCRYPTION1 LTD
