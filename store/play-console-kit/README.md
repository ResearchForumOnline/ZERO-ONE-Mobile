# Play Console kit — ZERO ONE

Everything you need to publish with your **paid** Google Play developer account.

| Path | Purpose |
|------|---------|
| `bin/*.aab` | **Upload this** to Play (signed) |
| `bin/*.apk` | Sideload / website download |
| `listings/en-US/*` | Title + descriptions (copy-paste) |
| `graphics/*` | Icon, feature graphic, screenshots |
| `DATA_SAFETY.yml` | Data safety questionnaire guide |
| `UPLOAD_KEY.txt` | Certificate fingerprints |
| `CONSOLE_CLICKPATH.md` | Step-by-step Console UI |

**Live mirrors:** https://talktoai.org/ZeroOne/play/

**API upload later:** put service account JSON at  
`C:\Users\Administrator\.zero-one-secrets\play-service-account.json`  
then:

```bash
node scripts/play-upload.mjs --track internal
```
