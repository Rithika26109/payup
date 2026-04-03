# SplitSmart — Remaining Steps

Steps not yet implemented. Organized by phase.

---

## Phase 7: Monetization + Polish (Remaining)

### 7.5 — Toast Notifications

- Install `react-native-toast-message` or use Paper `Snackbar`
- Show success/error toasts for: expense created, settlement recorded, group created, member added
- Wire into store actions and screen callbacks

### 7.6 — Pull-to-Refresh

- Add `RefreshControl` to `HomeScreen`, `ActivityFeedScreen`, `BalancesScreen`, `GroupDashboardScreen`
- Trigger re-subscription or data refetch on pull

### 7.8 — Haptic Feedback

- Install `expo-haptics`
- Add subtle vibration on: expense save, settlement confirm, UPI payment trigger, split mode selection

### 7.9 — Animations

- Bottom sheet for settle/split selection (react-native-reanimated or Animated API)
- Pill transition on split mode change
- Count-up animation on balance amounts
- Use `useNativeDriver: true` wherever possible

### 7.10 — Dark Mode

- Add dark color palette to `src/styles/colors.ts`
- Create `useColorScheme` hook detecting system preference
- Apply via NativeWind or Paper's theme provider
- Update all screens to use dynamic colors

### 7.12 — Premium / Monetization

- Install `react-native-purchases` (RevenueCat) or `expo-in-app-purchases`
- Create `PremiumScreen` with pricing (₹99/month, ₹699/year)
- Wire upgrade prompts at group limit (3 groups) in `CreateGroupScreen`
- Wire upgrade prompts at scan limit (5/month) in `CameraScreen`
- Update Firestore `isPremium` on purchase
- Implement restore purchases
- **Dependency:** Google Play Console developer account

---

## Phase 8: Testing + Security Hardening (Remaining)

### 8.1 — Component Tests

- Install `@testing-library/react-native`
- Write tests for: `SplitModePill`, `AvatarPicker`, `SplitSummary`, `ItemRow`
- Test rendering, user interaction, and callback triggering

### 8.2 — Firestore Rules Tests

- Install `@firebase/rules-unit-testing`
- Test: non-member read blocked, creator-only expense delete, payer/payee settlement create, user self-only profile write
- **Critical:** These rules are the only server-side authorization

### 8.3 — Firebase App Check

- Enable Play Integrity provider in Firebase Console
- Configure in `app.config.ts` and `src/services/firebase/config.ts`
- Blocks unauthorized API access from scripts/emulators

### 8.4 — Invite Token Expiry

- Enforce `inviteExpiresAt` check in `joinGroupByToken` (field exists in type but not enforced)
- Reject expired tokens (>7 days)

### 8.5 — Cloud Function Rate Limiting

- Install `firebase-functions-rate-limiter` or custom Firestore-based limiter
- Apply to `scanReceipt` (10 scans/min per user) and `onExpenseCreated`
- Prevents cost overruns from abuse

### 8.8 — Manual Testing Checklist

- Auth flow: Google Sign-In + Phone OTP on physical device
- Full expense flow: Create group → Add members → Add expense → Split → GST → Preview → Save
- Settlement flow: View balances → Settle → UPI deep link → Mark paid
- OCR flow: Camera → Scan → Edit → Use items
- Test on 3+ Android devices (different screen sizes, Android 10/12/14)
- Test poor network (airplane mode mid-flow)
- Test UPI with GPay, PhonePe, Paytm
- Test groups of 2, 5, and 10+ members
- Test free tier limits (4th group, 6th scan)

---

## Phase 9: Deployment

### 9.1 — Firebase Production Project

- Create separate Firebase project for production
- Configure Auth providers, Firestore, Storage, Cloud Functions

### 9.2 — Deploy Firebase Resources

- `firebase deploy --only firestore:rules`
- `firebase deploy --only storage`
- `firebase deploy --only functions`

### 9.3 — Set EAS Secrets

- `eas secret:create` for all env vars (Firebase config, Mindee API key)

### 9.4 — Play Store Listing

- App icon (512x512), feature graphic (1024x500), 5+ screenshots
- Short/full description, category (Finance), content rating, privacy policy URL

### 9.5 — EAS Production Build

- `eas build --platform android --profile production`
- Test signed AAB on physical device

### 9.6 — Internal Testing (5-10 testers)

- Upload to Play Console Internal Testing track

### 9.7 — Closed Testing (50-100 users, 1-2 weeks)

- Promote to Closed testing, collect feedback

### 9.8 — Production Launch

- Fix bugs from testing, promote to Production

### 9.9 — Post-Launch Setup

- Install `expo-updates` for OTA patches
- Configure Crashlytics monitoring
- Configure Analytics (DAU, feature usage)
- Set Firebase budget alerts (₹500, ₹1000, ₹2000)
- Add in-app feedback button
