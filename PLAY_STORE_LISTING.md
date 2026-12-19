# Google Play Store Listing — Aqua Sort

> **Pre-publish note**: Verify trademark/name availability for **Aqua Sort** (and package ID `com.aquasort.hps` in `app.json`) before submitting to Google Play.

## Store Listing Copy

- **App Name Ideas (max 30 chars — verify Play Store & trademark availability before publishing)**:
  1. `TintVial: Liquid Sort Puzzle` (28 chars)
  2. `AuraPour: Color Sort Puzzle` (27 chars)
  3. `HueFlask: Offline Liquid Sort` (29 chars)
  4. `LumaVial: Liquid Color Sort` (27 chars)
  5. `PourZen: Color Vial Puzzle` (26 chars)
- **Short Description (max 80 chars)**: `Sort colorful liquids into matching glasses. 50 relaxing offline puzzle levels!`
- **Category**: `Game > Puzzle`
- **Tags**: `Puzzle`, `Casual`, `Offline`, `Single player`, `Brain training`

### Full Description
Turn colorful chaos into calm order in **Aqua Sort**—an offline-first liquid sorting puzzle game built for quick, relaxing sessions anywhere.

**How to Play**
- Tap a glass to lift and pour the top liquid layer.
- Pour into an empty glass or onto a matching top color.
- Fill every glass with a single color to clear the level!

**Features**
- **50 Handcrafted-Progression Levels**: Starts simple and ramps up to 8-color challenges.
- **Helpful Controls**: Free **Undo**, **Hint**, **Restart**, and **+1 Extra Glass** when you need breathing room.
- **100% Offline**: No Wi-Fi or account required—your progress saves locally on your device.
- **Accessible & Comfortable**: Sound, haptic, and reduced-motion options in Settings.

## Data Safety & Privacy Summary (Current MVP)
- **Data collected**: None.
- **Data shared**: None.
- **Offline storage**: Level progress and settings are stored locally on the user's device via AsyncStorage.
- **Ads / IAP**: None in MVP. (If you add AdMob or In-App Purchases later, update your Data Safety form, privacy policy URL, and Play Console ads declaration before publishing.)

## Android Build Commands (EAS)
1. Log in to Expo / EAS:
   ```bash
   npx eas-cli@latest login
   ```
2. Build an installable **APK** to test on a physical Android phone:
   ```bash
   npx eas-cli@latest build --platform android --profile preview
   ```
3. Build the signed **Android App Bundle (.aab)** for Google Play Console:
   ```bash
   npx eas-cli@latest build --platform android --profile production
   ```
