# SplitSmart — Progress Tracker

> **Rule:** Check this file BEFORE making any change. Review the current phase's checklist and mistakes log to avoid repeating errors.

---

## Phase 0: Project Foundation

**Status:** Complete ✅

### Checklist

- [x] Expo project scaffolded with TypeScript template
- [x] `app.config.ts` configured (name, slug, bundle ID)
- [x] `tsconfig.json` with path aliases (`@/` → `src/`)
- [x] React Navigation installed and configured
- [x] Zustand installed
- [x] NativeWind + Tailwind configured (config + babel plugin + type defs)
- [x] React Native Paper installed
- [x] Firebase JS SDK installed and initialized in `src/services/firebase/config.ts`
- [x] `expo-dev-client` installed for development builds
- [x] `.env.example` created with placeholder keys
- [x] `.gitignore` updated (`.env`, `google-services.json`, `node_modules/`)
- [x] `eas.json` created with dev/preview/prod profiles
- [x] `firestore.rules` created (deny-all default)
- [x] `storage.rules` created (deny-all default)
- [x] TypeScript types defined in `src/types/` (User, Group, Expense, Settlement, Activity, Navigation)
- [x] Navigation skeleton built (RootNavigator, AuthStack, MainTabs, GroupStack)
- [x] Placeholder screens created for all routes (21 screens)
- [x] Theme files created (`colors.ts`, `typography.ts`, `spacing.ts`)
- [x] Zustand store skeletons created (typed interfaces, 5 stores)
- [x] App bundles for Android successfully (1399 modules, 0 errors)
- [x] TypeScript compiles with 0 errors (`tsc --noEmit`)

### Mistakes & Lessons

- **[2026-03-21]** `create-expo-app` fails if directory has existing files → Scaffold in /tmp then copy missing files (package.json, tsconfig.json) over. Keep existing project files intact.
- **[2026-03-21]** Expo SDK 55 blank-typescript template no longer includes `babel.config.js` → Must create it manually. NativeWind v4 requires `babel-preset-expo` in devDependencies + NativeWind babel preset in config.
- **[2026-03-21]** Copying `package-lock.json` from a different directory causes module resolution failures (`Cannot find module '@expo/cli'`) → Always do a clean `rm -rf node_modules package-lock.json && npm install` instead of copying lockfiles.
- **[2026-03-21]** `babel-preset-expo` not in default devDependencies → Must explicitly install it: `npm install --save-dev babel-preset-expo`. Metro bundler will fail without it.

---

## Phase 1: Authentication

**Status:** Complete ✅

### Checklist

- [x] `src/services/firebase/auth.ts` — signInWithGoogle, sendOtp, verifyOtp, signOut, onAuthStateChanged
- [x] `src/services/firebase/firestore.ts` — getUserProfile, createUserProfile, updateUserProfile
- [x] `src/utils/validators.ts` — isValidUpiId, isValidPhoneNumber, normalizePhoneNumber, hashPhoneNumber
- [x] `src/stores/authStore.ts` — user/firebaseUid state, initialize() with onAuthStateChanged + profile check
- [x] `LoginScreen` — Google button, phone +91 input, send OTP, branding
- [x] `OtpScreen` — 6-digit individual boxes, auto-advance, auto-submit, resend timer (60s), back button
- [x] `ProfileSetupScreen` — photo picker, name input, UPI ID input with validation, save to Firestore
- [x] `RootNavigator` auth flow wired (loading → unauth → AuthStack, no profile → ProfileSetup, ready → MainTabs)
- [x] Auth tokens stored with `expo-secure-store` (in auth.ts signIn/verify/signOut)
- [x] Firestore rules for `users` collection (read/write: self only)
- [x] TypeScript compiles with 0 errors
- [x] Android bundle compiles successfully (5.4MB)

### Notes

- Google Sign-In requires a dev build with `google-services.json` — shows alert in Expo Go
- Phone OTP requires reCAPTCHA verifier — needs Firebase project setup to test live
- Profile photo upload to Firebase Storage not yet wired (TODO in Phase 2)
- Firestore rules will expand in Phase 2 to allow group-member cross-reads

### Mistakes & Lessons

- No major issues in this phase. Clean compilation on first try after Phase 0 lessons were applied.

---

## Phase 2: Groups

**Status:** Complete ✅

### Checklist

- [x] Firestore group helpers — createGroup, subscribeToUserGroups, subscribeToGroup, addMemberToGroup, removeMemberFromGroup, archiveGroup, findUserByPhoneHash, createInviteToken
- [x] `src/services/firebase/storage.ts` — uploadImage, getImageUrl
- [x] `src/stores/groupStore.ts` — real-time subscriptions, createGroup, addMember, removeMember, archiveGroup
- [x] `HomeScreen` — group card list with cover/name/members/balance, FAB, empty state
- [x] `CreateGroupScreen` — name input, cover photo picker, create + navigate to AddMembers
- [x] `AddMembersScreen` — phone search by hash, add member, member list, done button
- [x] `GroupDashboardScreen` — cover, members row, balance cards, expense placeholder, action bar
- [x] `src/utils/shareUtils.ts` — WhatsApp invite sharing, settlement summary sharing, formatCurrency
- [x] Navigation updated: GroupStack now starts at HomeScreen, nested in MainTabs HomeTab
- [x] Navigation types updated: added `Home: undefined` to GroupStackParamList
- [x] Firestore rules for `groups` collection (read: members only, create: self in memberIds, update: members only)
- [x] Firestore rules for `users` updated (allow reads for member lookups)
- [x] TypeScript compiles with 0 errors
- [x] Android bundle compiles successfully (5.6MB)

### Mistakes & Lessons

- **[2026-03-21]** Subagent used `@expo/vector-icons` which wasn't installed → Had to `npm install @expo/vector-icons`. Always check if agent-introduced imports need new deps.
- **[2026-03-21]** HomeScreen needs to be the initial route of GroupStack (not GroupDashboard) since GroupDashboard requires `groupId` param → Added `Home` as initial screen in GroupStack and updated navigation types.

---

## Phase 3: Expenses + Item-Level Split

**Status:** Complete ✅

### Checklist — 3a: Core Logic

- [x] `src/utils/gstCalculator.ts` — calculateGst, applyGstToItems, itemTotalWithGst, grandTotal
- [x] `src/utils/splitCalculator.ts` — calculateItemSplit, calculateExpenseSplits, splitsToRecord (solo/all/custom, paisa rounding, multi-payer)
- [x] `src/utils/debtSimplifier.ts` — simplifyDebts (greedy min-transactions), computeGroupDebts
- [x] Unit tests for gstCalculator — 7 tests (all 4 slabs, zero, rounding)
- [x] Unit tests for splitCalculator — 22 tests (equal, solo, mixed, rounding, GST attribution, multi-payer, edge cases, large groups)
- [x] Unit tests for debtSimplifier — 9 tests (2/3/5 person, circular, balanced, threshold)
- [x] All 41 tests passing

### Checklist — 3b: Expense UI

- [x] `AddExpenseScreen` — title, date, paid-by, add items/photo buttons
- [x] `AddItemsScreen` — dynamic item rows, add/remove, running total, next button
- [x] `ItemSplitScreen` — per-item split pills (green/blue/amber), avatar picker, real-time summary
- [x] `GstScreen` — per-item slab selector, apply-all, updated totals
- [x] `SplitPreviewScreen` — per-person breakdown, confirm & save

### Checklist — 3c: Firestore Integration

- [x] `createExpense` in firestore.ts — writes expense + updates totalExpenses + activity log
- [x] `subscribeToExpenses`, `deleteExpense`, `updateGroupDebts` in firestore.ts
- [x] `expenseStore.ts` — real-time subscription, draft management, saveExpense with debt recalculation
- [x] Activity log: createActivityEntry, subscribeToActivity
- [x] Firestore rules for expenses (read: members, create: members, update/delete: creator only)
- [x] Firestore rules for settlements (read: members, create/update: payer or payee)
- [x] Firestore rules for activity (read/create: members)

### Mistakes & Lessons

- **[2026-03-21]** Cloud Functions `functions/` dir included in main tsconfig causing TS errors → Added `"exclude": ["functions"]` to tsconfig.json
- **[2026-03-21]** expo-notifications NotificationBehavior type changed in SDK 55 — requires `shouldShowBanner` and `shouldShowList` fields

---

## Phase 4: Settlement + UPI

**Status:** Complete ✅

### Checklist

- [x] `src/services/upi/deeplink.ts` — buildUpiLink, openUpiPayment
- [x] `BalancesScreen` — debt cards (you owe / owes you), settle buttons, WhatsApp share
- [x] `SettleScreen` — payee card, editable amount, UPI pay button, cash button, confirm, transaction ID
- [x] `src/stores/settlementStore.ts` — subscribeToSettlements, createSettlement with activity log
- [x] Firestore: createSettlement, subscribeToSettlements in firestore.ts
- [x] shareUtils.ts — WhatsApp settlement summary (already done in Phase 2)
- [x] Firestore rules for settlements subcollection

### Mistakes & Lessons

- No issues in this phase.

---

## Phase 5: Bill OCR Scanning

**Status:** Deferred to Second Cut ⏸️

> **[2026-04-03] Decision:** Premium/subscription model and bill scanning features deferred to second cut (post-launch). All code is commented out but preserved in-place for easy re-enablement. Files untouched: `src/screens/scan/`, `src/services/ocr/`, `functions/src/ocr/`, `src/stores/subscriptionStore.ts`. User type fields (`isPremium`, `scanCount`) kept dormant in types and Firestore init.

### Checklist

- [x] Cloud Functions project set up (`functions/` with package.json, tsconfig, src/)
- [x] `scanReceipt` Cloud Function — Mindee API proxy (placeholder until API key configured)
- [x] `onExpenseCreated` Cloud Function — push notifications via Expo Push API
- [x] `src/services/ocr/mindee.ts` — scanReceipt, scannedToExpenseItems
- [x] `CameraScreen` — permission handling, full-screen camera, guide overlay, capture, preview, use/retake
- [x] `ScanResultScreen` — editable item list, add/remove items, total, "Use These Items" → ItemSplitScreen
- [x] OCR → expense flow integration (scan result creates draft and navigates to ItemSplitScreen)
- [x] `firebase.json` created for deployment config
- [x] `storage.rules` updated (user photos, group covers, bill photos)

### Notes

- Mindee OCR is a placeholder until API key is set in Cloud Functions env
- ML Kit on-device fallback not yet implemented (V2)
- Scan counter enforcement needs premium check (wired in store but not enforced on screen yet)

### Mistakes & Lessons

- No issues in this phase.

---

## Phase 6: Activity Feed + Notifications

**Status:** Complete ✅

### Checklist

- [x] `ActivityFeedScreen` — chronological list with emoji icons, group badges, relative timestamps, aggregated across groups
- [x] Activity tab in MainTabs working
- [x] `src/services/notifications/push.ts` — registerForPushNotifications, notification handler, response listener
- [x] Cloud Function: `onExpenseCreated` trigger → push to group members via Expo Push API
- [x] `ProfileScreen` — full profile view with avatar, name, email, UPI ID, plan info, sign out

### Notes

- Expense comments subcollection not yet built (lower priority V2 feature)
- Push notifications need physical device + Firebase project to test
- Settlement notification trigger not yet in Cloud Functions (add onSettlementCreated)

### Mistakes & Lessons

- No issues in this phase.

---

## Quick Split Feature (Standalone)

**Status:** Complete ✅

### Overview

Standalone bill splitter accessible from the home screen — no login, groups, or phone numbers required. Users enter a total amount, add temp members by name, and split using multiple modes.

### Checklist

- [x] `src/utils/quickSplitCalculator.ts` — equal, percentage, custom amounts, shares (ratio-based), paisa math
- [x] `src/screens/home/QuickSplitScreen.tsx` — full split UI with mode selector, per-member inputs, real-time breakdown, WhatsApp share
- [x] Navigation: `QuickSplit` route added to GroupStack, accessible from HomeScreen banner
- [x] HomeScreen updated with prominent "Quick Split" banner card (primary color, always visible)
- [x] `__DEV__` auth bypass in RootNavigator for testing
- [x] Unit tests: 22 tests for quickSplitCalculator (all passing)
- [x] TypeScript compiles with 0 errors
- [x] All 63 tests passing (41 existing + 22 new)

### Split Modes

- **Equal** — divide evenly, remainder paisa to first person
- **Percentage** — assign % per person, with "Split equally" helper button
- **Custom amounts** — enter exact amounts, shows allocated vs remaining
- **Shares** — ratio-based with +/- stepper controls (e.g., 2:1:1)

### Mistakes & Lessons

- Gradle 9.0 incompatible with React Native (IBM_SEMERU removed) → use Gradle 8.13
- AGP requires minimum Gradle 8.13 → don't go below that
- Network proxy issues can cause Metro/Gradle timeouts → set longer timeouts

---

## Phase 7: Monetization + Polish

**Status:** Partially Complete (code structure ready, polish items pending) — Monetization deferred to second cut ⏸️

### Checklist — Monetization (Deferred)

> Deferred to second cut along with Phase 5 (scanning). Re-enable when ready for premium launch.

- [x] `src/stores/subscriptionStore.ts` — premium status, limit tracking (built in Phase 0, unused/dormant)
- [ ] ~~Upgrade prompts at group limit (3) and scan limit (5/month)~~
- [ ] ~~Premium screen with pricing (₹99/month, ₹699/year)~~
- [ ] ~~Payment integration (RevenuCat or Google Play Billing)~~
- [ ] ~~Firestore `isPremium` updated on purchase~~
- [ ] ~~Restore purchases working~~

### Checklist — UI Polish

- [x] Loading states (skeleton loaders) on all lists
- [x] Error states with retry buttons
- [x] Empty states with illustrations and CTAs
- [ ] Haptic feedback on key interactions
- [ ] Animations (bottom sheets, pill transitions, number count-up)
- [ ] Dark mode support
- [ ] Toast notifications (success/error)
- [ ] Pull-to-refresh on all lists
- [x] Swipe-to-delete on expenses

### Checklist — Error Handling

- [x] Global error boundary component
- [x] Network status detection + offline banner
- [x] Firebase offline persistence configured
- [ ] Graceful quota limit handling

### Checklist — Accessibility

- [x] `accessibilityLabel` on all interactive elements (80 labels across 25 files)
- [ ] Color contrast verified (especially split pills)
- [ ] Screen reader tested

### Mistakes & Lessons

- **[2026-04-03]** Subagent converting arrow function `renderDebt` to block function left stray `);` — always typecheck after agent modifications.
- **[2026-04-03]** `Image` style prop doesn't accept `ViewStyle` directly — use inline style object for Image, not ViewStyle variable.

---

## Phase 8: Testing + Security Hardening

**Status:** Partially Complete (unit tests done, manual testing pending)

### Checklist — Tests

- [x] Unit tests all passing — 41 tests (splitCalculator, debtSimplifier, gstCalculator)
- [ ] Component tests passing (SplitModePill, AvatarPicker, SplitSummary, ItemRow)
- [ ] Firestore rules tests passing (non-member blocked, creator-only edit, payer/payee settlement)
- [ ] Manual test: auth flow (Google + Phone)
- [ ] Manual test: full expense flow
- [ ] Manual test: settlement flow
- [ ] ~~Manual test: OCR flow~~ (deferred to second cut)
- [ ] Manual test: 3+ Android devices
- [ ] Manual test: poor network conditions
- [ ] Manual test: UPI with GPay/PhonePe/Paytm
- [ ] Manual test: groups of 2, 5, 10+
- [ ] ~~Manual test: free tier limits enforced~~ (deferred to second cut)

### Checklist — Security

- [x] Firestore rules written (deny-all default, group membership enforced on all subcollections)
- [x] Auth tokens in `expo-secure-store` only — implemented in auth.ts
- [x] Mindee API key in Cloud Function env only — scanReceipt.ts uses env var
- [ ] No API keys in git history — verified
- [ ] Firebase App Check enabled (Play Integrity)
- [ ] Invite tokens expire after 7 days
- [ ] UPI ID visibility scoped to group members only
- [ ] Storage rules deployed (group-scoped bill photos)
- [ ] Rate limiting on Cloud Functions
- [ ] `signOut()` clears all local state — verified
- [x] No sensitive data in console.log — verified (3 statements wrapped in **DEV**)
- [x] Privacy policy written (docs/PRIVACY_POLICY.md) — needs hosting

### Mistakes & Lessons

_None yet._

---

## Phase 9: Deployment

**Status:** Not Started

### Checklist — Pre-Launch

- [ ] Firebase switched to production project
- [ ] Firestore rules deployed to production
- [ ] Storage rules deployed to production
- [ ] Cloud Functions deployed to production
- [ ] All env vars set in EAS Secrets
- [ ] Privacy policy published and URL ready
- [ ] Play Store listing prepared (icon, screenshots, description)
- [ ] Content rating questionnaire completed

### Checklist — Build & Submit

- [ ] EAS production build successful
- [ ] Production build tested on physical device
- [ ] Submitted to Internal testing track
- [ ] Internal testing bugs fixed
- [ ] Promoted to Closed testing (50-100 users)
- [ ] Closed testing feedback addressed
- [ ] Promoted to Production

### Checklist — Post-Launch

- [ ] `expo-updates` configured for OTA patches
- [ ] Crashlytics monitoring active
- [ ] Analytics monitoring active
- [ ] Firebase budget alerts set (₹500, ₹1000, ₹2000)
- [ ] In-app feedback mechanism live

### Mistakes & Lessons

_None yet._

---

## Global Mistakes Log

> Recurring patterns across phases. Check this section before starting ANY new work.

- **Pattern:** Missing npm dependencies from scaffold or subagent code
- **Seen in:** Phase 0 (babel-preset-expo), Phase 2 (@expo/vector-icons)
- **Prevention:** After any scaffold or agent-generated code, run `npx tsc --noEmit` immediately and install any missing deps

- **Pattern:** Cloud Functions dir included in main tsconfig
- **Seen in:** Phase 3
- **Prevention:** Always exclude `functions/` in the main tsconfig.json `exclude` array

- **Pattern:** Expo SDK type changes between versions
- **Seen in:** Phase 6 (NotificationBehavior type)
- **Prevention:** Check Expo SDK changelog when upgrading; type errors in Expo APIs may need new required fields
