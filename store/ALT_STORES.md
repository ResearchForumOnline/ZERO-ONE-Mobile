# ZERO ONE Mobile — alternate / free distribution channels

**Package:** `org.talktoai.zeroone`  
**GitHub release:** [0.6.0](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/tag/v0.6.0) (versionCode 11)<br>
**License:** Apache-2.0  
**Source:** https://github.com/ResearchForumOnline/ZERO-ONE-Mobile

This guide lists easy, free or low-friction ways to ship the Android app **outside** Google Play and the Apple App Store. Play/App Store steps remain in [`PLAY_STORE.md`](./PLAY_STORE.md) and [`APP_STORE.md`](./APP_STORE.md).

---

## Current public artifacts (0.6.0)

| Channel | URL / path |
|---------|------------|
| **PWA** (install from browser) | https://talktoai.org/ZeroOne/app/ |
| **Signed APK** (upload keystore) | https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/ZERO-ONE-0.6.0-android-release.apk |
| **AAB** (Play upload) | https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/ZERO-ONE-0.6.0-android-release.aab |
| **Privacy** | https://talktoai.org/ZeroOne/privacy-mobile.html |
| **Local release copies** | `release-mobile/` (gitignored binaries; rebuild with `npm run android:release`) |

Compare the SHA-256 digest of your download with the matching filename in the [published checksums](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/SHA256SUMS-mobile-0.6.0.txt).

---

## 1. GitHub Releases (recommended first)

**Effort:** low · **Cost:** free · **Audience:** developers, power users

1. Tag the tree that matches Play versionCode (e.g. `v0.1.1` after `versionCode`/`versionName` are correct in `android/app/build.gradle`).
2. Create a [GitHub Release](https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases) on that tag.
3. Attach:
   - `ZERO-ONE-0.1.1-android-release.apk`
   - optional: `.aab` (less useful for end users)
   - paste SHA-256 from `scripts/verify-release-hashes.mjs` into the release notes
4. Link the release from https://talktoai.org/ZeroOne/ and the README.

**Notes**

- APK is signed with the **upload keystore** (same as website). Users who later install from **F-Droid** cannot upgrade in place — different signing keys.
- Prefer Releases over committing APKs to git (repo already gitignores `*.apk` / `*.aab`).

---

## 2. Website direct APK

**Effort:** low · **Cost:** free (existing hosting)

Signed APK on GitHub

- https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/ZERO-ONE-0.6.0-android-release.apk

Checklist when shipping a new version:

1. Build with `npm run android:release` (or CI).
2. Run `node scripts/verify-release-hashes.mjs` and record hashes in release notes / this doc’s version table.
3. Upload APK (and AAB if desired) next to the existing ZeroOne paths.
4. Update any HTML download buttons and the README artifact table.
5. On Android 8+, users must allow install from the browser/source.

---

## 3. Progressive Web App (PWA)

**Effort:** already done · **Cost:** free · **Best for:** zero install friction, iOS home-screen

- URL: https://talktoai.org/ZeroOne/app/
- Built from `npm run build` → deploy `dist/`
- No Play review; updates are web deploys
- Missing some native polish vs Capacitor APK, but same workspaces

Document both **PWA** and **APK** on the marketing page so users can choose.

---

## 4. F-Droid (submit for inclusion)

**Effort:** medium · **Cost:** free · **Audience:** FOSS / de-Googled users  
**Metadata draft:** [`metadata/org.talktoai.zeroone.yml`](../metadata/org.talktoai.zeroone.yml)

### Reality check

| Topic | Status for ZERO ONE |
|-------|---------------------|
| License | Apache-2.0 — OK |
| Source public | GitHub — OK |
| No closed SDK required for core shell | No `google-services.json`; GS plugin optional — good |
| Network | Loads remote workspaces → expect **NonFreeNet** AntiFeature |
| Build | Capacitor: must `npm ci` → `npm run build` → `npx cap sync android` → Gradle |
| Signing | F-Droid **rebuilds and re-signs**. Website APK signature ≠ F-Droid APK |
| Reproducible builds | Prefer server build from source; do not rely on shipping your pre-signed APK into the main repo |

### Submit steps (high level)

1. Confirm a **public tag** whose `android/app/build.gradle` has `versionName "0.1.1"` and `versionCode 3` (and that `npm` build works from a clean clone).
2. Copy `metadata/org.talktoai.zeroone.yml` into an [fdroiddata](https://gitlab.com/fdroid/fdroiddata) fork at `metadata/org.talktoai.zeroone.yml`.
3. Set `Builds[0].commit` to that tag’s commit SHA.
4. Locally (optional): follow [F-Droid build docs](https://f-droid.org/docs/Submitting_to_F-Droid_Quick_Start_Guide/) and run `fdroid build org.talktoai.zeroone`.
5. Open a merge request. Respond to reviewer notes (Node version, scanignore, etc.).
6. After merge, the app appears after the next build cycle — not instant.

### Do not

- Do not put the upload keystore or `keystore.properties` in the recipe.
- Do not claim the website APK is the F-Droid build; signatures differ.
- Do not expect bit-identical APKs to the upload-key build (different signer, possibly different build env).

---

## 5. Obtainium (user-side updates from GitHub/website)

**Effort:** very low for you · **Cost:** free  
**Client:** [Obtainium](https://github.com/ImranR98/Obtainium) (also on F-Droid)

Users add a source; Obtainium checks for new APKs and prompts to update.

Suggested sources to document for users:

1. **GitHub** → repo `ResearchForumOnline/ZERO-ONE-Mobile` (prefer Releases with attached APKs).
2. **Direct APK URL** → `https://github.com/ResearchForumOnline/ZERO-ONE-Mobile/releases/download/v0.6.0/ZERO-ONE-0.6.0-android-release.apk`<br>
   (versioned filenames need a stable “latest” URL or GitHub Releases for smoother auto-detect.)

**Maintainer tip:** publish a stable redirect or always attach APKs to GitHub Releases so Obtainium can track versions without manual URL edits each release.

---

## 6. APKPure (user-upload — use caution)

**Effort:** low · **Cost:** free · **Trust:** mixed

- Third-party store; users can upload APKs.
- **Risks:** unofficial mirrors, delayed malware scanning, brand confusion, ToS changes.
- Only consider if you control the publisher account and re-upload every release yourself.
- Prefer GitHub + official website + F-Droid over APKPure for an open-source app.
- If you upload: use the same upload-key signed APK, publish SHA-256, and link back to source + privacy.

**Recommendation:** skip unless there is clear demand; document official hashes so users can verify any mirror.

---

## 7. Amazon Appstore (optional, later)

**Effort:** medium · **Cost:** free developer registration (verify current Amazon policy)  
**When:** after Play listing is stable

1. Create an Amazon developer account.
2. Create app with package `org.talktoai.zeroone`.
3. Upload the **same upload-key APK** (Amazon does not use Play AAB the same way — confirm current package format requirements).
4. Reuse listing copy from `store/play-console-kit/listings/en-US/` and privacy URL.
5. Expect a separate review queue and content policies.

Not required for MVP distribution.

---

## 8. Other options (reference only)

| Channel | Notes |
|---------|--------|
| **IzzyOnDroid** | Faster FOSS-friendly repo; still needs metadata/build review. |
| **Accrescent / GrapheneOS app store** | Different packaging models; evaluate later. |
| **Direct QR on talktoai.org** | QR → APK or PWA URL; great for conferences. |
| **Corporate MDM** | Sideload AAB/APK via managed Google Play or enterprise tools. |

---

## Signature matrix (what users can upgrade between)

| Install A → Install B | In-place upgrade? |
|----------------------|-------------------|
| Website APK → newer Website APK (same upload key) | Yes |
| Website APK → Play (Play App Signing) | Yes if Play App Signing enrolled with same upload key |
| Website/Play → F-Droid | **No** — uninstall first |
| F-Droid → Website/Play | **No** — uninstall first |
| PWA | Independent of APK signatures |

---

## Release checklist (alt channels)

- [ ] Bump `versionName` / `versionCode` in `android/app/build.gradle` and `package.json` / `APP_VERSION`
- [ ] `npm run android:release`
- [ ] `node scripts/verify-release-hashes.mjs` → paste into GitHub Release + site
- [ ] Upload APK (+ AAB) to talktoai.org/ZeroOne/
- [ ] GitHub Release with APK + checksums
- [ ] Deploy PWA `dist/` if web UI changed
- [ ] Update `metadata/org.talktoai.zeroone.yml` `CurrentVersion*` and Builds commit when submitting F-Droid
- [ ] Optional: Obtainium-friendly stable release asset naming

---

## Related files

| Path | Role |
|------|------|
| [`metadata/org.talktoai.zeroone.yml`](../metadata/org.talktoai.zeroone.yml) | F-Droid recipe draft |
| [`scripts/verify-release-hashes.mjs`](../scripts/verify-release-hashes.mjs) | Expected SHA-256 for release artifacts |
| [`scripts/build-android-release.ps1`](../scripts/build-android-release.ps1) | Local signed APK+AAB build |
| [`PLAY_STORE.md`](./PLAY_STORE.md) | Google Play |
| [`APP_STORE.md`](./APP_STORE.md) | Apple |
| [`PRIVACY_MOBILE.md`](./PRIVACY_MOBILE.md) | Privacy summary |
