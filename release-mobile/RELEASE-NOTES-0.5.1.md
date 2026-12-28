# ZERO ONE Mobile 0.5.1 · build 10

Use **Tools** to encode and inspect V14 words offline. Flip bits directly, compare ZChip and ZMath signed values and see when a recovery candidate exists.

Notes report when storage confirms a save. Retry a failed save without losing the text on screen. An intentionally empty favorites list persists. Reset affects only ZERO ONE preferences, and reopening the app no longer writes defaults over stored data.

Project guides and releases now point to their official pages. No service checks run automatically. The native shell no longer requests camera or microphone access.

Before the tag workflow attaches public release files, it runs the tests, verifies the APK package and version against the tag, verifies both APK and AAB signatures and compares their public certificate fingerprints with the published 0.4.1 builds. An unexpected key change blocks publication. Review any intentional key rotation separately.

This build requests the Android 35 SDK and build tools explicitly. The previous 0.5.0 workflow stopped during SDK setup before it produced a release. The existing tag and the 0.4.1 signing identity are preserved.
