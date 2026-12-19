# Tidy & Sort

Offline-first 2D casual sorting and tidying puzzle game built with Expo + React Native + TypeScript.

## Setup & Run

```bash
npm install
npm run typecheck
npm test
npx expo start
```

Press `a` in the Expo CLI to open on an Android emulator or scan the QR code in Expo Go.

## Android EAS Build Instructions

1. Install and log in to EAS CLI:
   ```bash
   npx eas-cli@latest login
   ```
2. Configure the project (first time only):
   ```bash
   npx eas-cli@latest build:configure
   ```
3. Build an installable Android APK for device testing (`preview` profile):
   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```
4. Build a Google Play App Bundle (`.aab`) for release (`production` profile):
   ```bash
   npx eas-cli@latest build --platform android --profile production
   ```

## Release Checklist (Device Verification Required)

- Test fresh install on a physical Android device.
- Verify offline gameplay in airplane mode across Home, Level, Completion, and Settings.
- Verify force-close and reopen preserves unlocked levels and settings.
- Verify small-screen layout, sound/haptics toggles, and reduced-motion mode.
- Verify app icon, splash screen, package ID (`com.tidyandsort.app`), and version before Play Store submission.
