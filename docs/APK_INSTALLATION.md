# Tigomara — Android APK Installation Guide

## Direct Installation (Android 7.0+)
1. Download `Tigomara.apk` from the Tigomara public website (`/downloads/Tigomara.apk`) or copy `release/Tigomara.apk` to your Android phone.
2. Tap the downloaded `Tigomara.apk` file in your Files app or browser Downloads.
3. If prompted, enable **Allow from this source** for your browser or Files app.
4. Tap **Install**, then **Open** to launch Tigomara (`com.tigomara.app`).
5. On first launch, choose **English**, **Filipino**, or **Bisaya** and sign in or create your account.

## Verify File Integrity (SHA-256)
Compare the APK checksum against `release/SHA256SUMS.txt`:
```powershell
Get-FileHash release\Tigomara.apk -Algorithm SHA256
```

## ADB Installation (Developers / QA)
```powershell
adb install -r release\Tigomara.apk
adb shell monkey -p com.tigomara.app -c android.intent.category.LAUNCHER 1
```
