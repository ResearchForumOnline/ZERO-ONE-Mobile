# ZERO ONE Mobile 0.5.0 · build 9

Use **Tools** to encode and inspect V14 words offline. Flip bits directly, compare ZChip and ZMath signed values and see when a recovery candidate exists.

Notes report when storage confirms a save. Retry a failed save without losing the text on screen. An intentionally empty favorites list persists. Reset affects only ZERO ONE preferences, and reopening the app no longer writes defaults over stored data.

Project guides and releases now point to their official pages. No service checks run automatically. The native shell no longer requests camera or microphone access.

Before the tag workflow attaches public release files, it runs the tests, verifies the APK package and version against the tag, verifies both APK and AAB signatures and compares their public certificate fingerprints with the published 0.4.1 builds. An unexpected key change blocks publication. Review any intentional key rotation separately.

Check offline loading, note recovery and the V14 tool on native devices before release. Keep previous signed builds available until an approved replacement is ready.
