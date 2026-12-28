# OmniHub Android

OmniHub packages the complete Telegram-style React experience in a native Android WebView shell.

## Included
- Chats, message composer, drafts, replies, editing, reactions, forwarding, pinning, archiving and chat search
- Groups/channels, polls, stickers, GIF-style cards and attachment selection
- Community feed, comments, likes, reposts, profile editing and dark/light theme
- Contacts, call history UI, settings, local persistence and responsive mobile layout
- Android file picker integration and system back navigation

## Build
Requirements: Node.js 22, JDK 17, Android SDK 36, Gradle 8.13.

```bash
cd web
npm install
npm run build
cd ..
mkdir -p app/src/main/assets/web
cp -R web/dist/. app/src/main/assets/web/
gradle assembleDebug
```

The APK is generated at `app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions performs these steps automatically on pushes to `main` and on manual workflow dispatch.

## Important scope
This is a local-first UI clone. It does not connect to Telegram servers, and call controls are interface simulations rather than real voice/video calls. Messages and profile data are stored locally on the device.
