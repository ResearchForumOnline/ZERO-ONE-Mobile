# Build signed release APK + AAB (requires keystore.properties + JDK 21 + Android SDK)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$jdk = Get-ChildItem "C:\Program Files\Microsoft" -Directory -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -like "jdk-21*" } | Select-Object -First 1
if (-not $jdk) { throw "JDK 21 not found under Program Files\Microsoft" }
$env:JAVA_HOME = $jdk.FullName
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$env:ANDROID_HOME = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME

$props = Join-Path $root "android\keystore.properties"
if (-not (Test-Path $props)) {
  $fallback = "C:\Users\Administrator\.zero-one-secrets\android-signing.properties"
  if (Test-Path $fallback) {
    Copy-Item $fallback $props -Force
    Write-Host "Copied keystore.properties from secrets folder"
  } else {
    throw "Missing android/keystore.properties — create from ANDROID_KEYSTORE_BACKUP"
  }
}

npm run build
npx cap sync android
Push-Location android
.\gradlew.bat clean bundleRelease assembleRelease --no-daemon
Pop-Location

$pkg = Get-Content (Join-Path $root "package.json") -Raw | ConvertFrom-Json
$ver = $pkg.version
$out = Join-Path $root "release-mobile"
New-Item -ItemType Directory -Force -Path $out | Out-Null
Copy-Item "android\app\build\outputs\apk\release\app-release.apk" (Join-Path $out "ZERO-ONE-$ver-android-release.apk") -Force
Copy-Item "android\app\build\outputs\bundle\release\app-release.aab" (Join-Path $out "ZERO-ONE-$ver-android-release.aab") -Force
Copy-Item "android\app\build\outputs\apk\release\app-release.apk" (Join-Path $out "ZERO-ONE-android-latest.apk") -Force
Get-FileHash (Join-Path $out "ZERO-ONE-$ver-android-release.apk") -Algorithm SHA256 | Format-List
Get-ChildItem $out | Format-Table Name, Length
Write-Host "Done. ZERO ONE $ver signed APK/AAB ready. Upload the .aab to Google Play Console." -ForegroundColor Green
