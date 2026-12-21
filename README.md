# KAGE Companion Mobile

> **A shadow that stays with you.**
> Native Android companion app based on KAGE Companion desktop.
> Developer: **Isbandu Rahuman R.**

## Key Features
- **Reused Core Intelligence:** Verbatim port of the desktop `dialogueDatabase`, `personalityEngine`, `relationshipEngine`, and `autonomousEngine` with injectable `StorageAdapter`.
- **15+ Character States:** 28 sprites for **KAGE** and 21 states for **KAGE-CHAN**, copied from the desktop repository without modifying the desktop app.
- **100% Offline & Private:** Local SQLite persistence (`expo-sqlite`), versioned migrations, zero telemetry, zero cloud dependencies.
- **Optional Android Floating Companion:** Native Kotlin `FloatingCompanionModule` + `FloatingCompanionService` with `SYSTEM_ALERT_WINDOW`, foreground notification, drag/reposition, boundary clamping, and persistent coordinates.
- **Dark-Mode Identity:** Deep black (`#070709`), charcoal (`#0f0f14`), blood red (`#ff1a2b`), and crisp white typography.

## Setup & Tests
```bash
npm install
npm test
npm run typecheck
```

## Android Prebuild & APK Build
```bash
# Generate native android/ project
npx expo prebuild --platform android

# Copy Kotlin overlay files into android/app/src/main/java/com/isbandu/kagecompanion/mobile/
# Register FloatingCompanionPackage() in MainApplication.kt
# Merge android-native/AndroidManifest.overlay.xml permissions & <service> into AndroidManifest.xml

# Build Debug APK (requires Android SDK / ANDROID_HOME)
cd android
./gradlew assembleDebug

# Build Release APK (configure local signing keystore; never commit keystores)
./gradlew assembleRelease
```

## Documentation
- [Architecture & Audit Report](docs/ARCHITECTURE.md)
- [Desktop → Mobile Migration Guide](docs/DESKTOP_MIGRATION.md)

# KAGE-COMPANION-MOBILE-
