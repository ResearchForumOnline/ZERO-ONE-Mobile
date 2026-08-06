# Apple App Store / TestFlight — ZERO ONE Mobile

**Bundle ID:** `org.talktoai.zeroone` (must match Xcode)  
**Display name:** ZERO ONE  
**Category:** Productivity  
**Price:** Free

## Requirements (Apple only)

1. [Apple Developer Program](https://developer.apple.com/programs/) membership (~$99/year).
2. A **Mac** with Xcode 16+ (IPA cannot be built on Windows).
3. App Store Connect app record with the same bundle ID.

## On a Mac

```bash
git clone https://github.com/ResearchForumOnline/ZERO-ONE-Mobile.git
cd ZERO-ONE-Mobile
npm ci
npm run build
npx cap sync ios
npx cap open ios
```

In Xcode:

1. Select **App** target → **Signing & Capabilities** → your Team.
2. Bundle Identifier: `org.talktoai.zeroone`.
3. Version / Build: `0.1.1` / increment build each upload.
4. **Product → Archive** → Distribute App → **App Store Connect** → Upload.
5. In App Store Connect → TestFlight → add internal testers.

### Fastlane (optional, on Mac)

```bash
cd ios
bundle install   # if using Gemfile
fastlane beta    # see fastlane/Fastfile
```

Set secrets: `APP_STORE_CONNECT_API_KEY_PATH`, `MATCH_PASSWORD` if using match.

## App Store listing

### Subtitle (30 chars)

```
AI · mail · calls · one shell
```

### Promotional text

```
One private mobile shell for OpenZero, ZeroThink, ZMail and CallChat.
```

### Description

Same body as Play Store full description in `PLAY_STORE.md`.

### Keywords (100 chars)

```
AI,OpenZero,ZeroThink,ZMail,CallChat,TalkToAI,productivity,mail,chat,private
```

### Privacy policy URL

`https://talktoai.org/privacy`

### App Privacy (labels)

- Camera: App Functionality (CallChat only)  
- Microphone: App Functionality (CallChat only)  
- No tracking / no third-party advertising from the shell  

### Encryption

Export compliance: **No** proprietary encryption beyond HTTPS (standard).  
`ITSAppUsesNonExemptEncryption` = false (already in Info.plist).

## Screenshots

iPhone 6.7" and 6.5" required for modern submission. Capture home + workspaces + help.

## Support URL

`https://talktoai.org/ZeroOne/`
