# OmniHub Android

A native Android starter app for **OmniHub**, built with Kotlin and Jetpack Compose. The initial scaffold uses a dark theme and includes Home, Modules, and Settings placeholder destinations so the custom feature set can be defined next.

## Requirements
- JDK 17
- Android SDK 36
- Gradle 8.13 (the GitHub Actions workflow installs it)

## Build a debug APK
```bash
gradle assembleDebug
```
The APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

## Build in GitHub Actions
Push to `main` or run **Build Android APK** from the Actions tab. The workflow uploads the debug APK as an artifact.

## App identity
- Name: OmniHub
- Application ID: `com.omnihub.app`
- Version: `1.0.0` (versionCode 1)
- Minimum Android: 8.0 (API 26)
- Target/compile SDK: 36

This is a starter shell, not a finished feature specification. The Modules screen is intentionally a placeholder until the custom functionality is chosen.
