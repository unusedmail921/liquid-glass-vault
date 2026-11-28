# Liquid Glass Vault 💎

An iOS-style Liquid Glass (glassmorphism) design system and offline password manager application built with React Native and Expo.

---

## 🎨 Design System & Visual Language

- **Frosted Glass (BlurView)**: Theme-adaptive translucent glass cards layered with hairline borders (`rgba(255,255,255,0.22)`) and diagonal specular top-left reflections.
- **Organic Drifting Color Blobs**: Soft animated gradient mesh with multi-layered color blobs drifting in 20–28s continuous loops behind content. Blobs automatically pause when the app is backgrounded.
- **iOS Human Interface Typography**: 8pt spatial grid, 20px screen padding, large collapsing headers (34pt bold), and generous line heights.
- **Fluid Gestures & Micro-Interactions**: Custom spring animations (damping 15, stiffness 150) powered by Reanimated and Gesture Handler, with tactile feedback via Expo Haptics.
- **Accessibility & Fallback**: Support for `Reduce Transparency` (switches to solid high-contrast surfaces) and `Reduce Motion`.

---

## 🧩 Components

1. **GlassCard**: Reusable blur container with specular highlight, 24pt radius, soft shadow, and spring press animation.
2. **GlassButton**: Primary (accent-tinted glass with glow), secondary (neutral frosted glass), destructive (red-tinted glass), and ghost variants.
3. **GlassInput**: Frosted text field with animated floating label, focus border glow, and password show/hide eye toggle.
4. **FloatingGlassTabBar**: Pill-shaped floating dock elevated above the bottom safe area with an animated sliding highlight pill.
5. **EntryListItem**: Glass row with colored gradient avatar, title, username, category badge, and swipe gestures (swipe left to delete, swipe right to copy).
6. **GlassBottomSheet**: Frosted modal sheet with 32pt rounded top corners, top-edge specular highlight, drag handle, and gesture dismissal.
7. **CollapsingGlassHeader**: iOS-style large title that shrinks into a compact blurred navigation bar on scroll.
8. **PasswordGeneratorCard**: Interactive preview box, 8–64 character length stepper, glass toggles, and 360° spin animation.
9. **PasswordStrengthMeter**: Animated gradient bar (red → orange → green → blue) displaying real-time entropy bits.
10. **GlassToast**: Compact frosted glass pill sliding from the top island with auto-dismiss countdown.
11. **LockScreen**: Full-screen blurred background, centered glass card, PIN/master password field, and a biometric button with animated pulse rings.

---

## 🔒 Security & Privacy

- **100% Offline Vault**: Zero cloud telemetry or external network calls.
- **Privacy Shield**: Full-screen frosted glass overlay covering sensitive vault content in the app switcher and background state.
- **10-Second Auto-Hide**: Passwords revealed on tap/hold automatically re-mask after 10 seconds.
- **30-Second Clipboard Purge**: Any copied password triggers an automatic clipboard purge after the configured duration.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Expo CLI (`npx expo`)

### Install Dependencies
```bash
npm install
```

### Run the App
```bash
# Start Metro bundler
npx expo start

# Run on Android
npx expo run:android

# Run on iOS (requires macOS)
npx expo run:ios
```

### Build APK
```bash
# Using EAS Build (cloud)
npx eas-cli build -p android --profile preview

# Or local build
npx expo prebuild --platform android
cd android && ./gradlew assembleDebug
```
