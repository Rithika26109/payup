# SplitSmart — Implementation Plan

> **Status:** Planning
> **Developer:** Solo
> **Platform:** Android-first (React Native + Expo)
> **PRD:** `SplitSmart_PRD_v4.md`

---

## Table of Contents

1. [Phase 0: Project Foundation](#phase-0-project-foundation)
2. [Phase 1: Authentication](#phase-1-authentication)
3. [Phase 2: Groups](#phase-2-groups)
4. [Phase 3: Expenses + Item-Level Split (Core Feature)](#phase-3-expenses--item-level-split-core-feature)
5. [Phase 4: Settlement + UPI](#phase-4-settlement--upi)
6. [Phase 5: Bill OCR Scanning](#phase-5-bill-ocr-scanning)
7. [Phase 6: Activity Feed + Notifications](#phase-6-activity-feed--notifications)
8. [Phase 7: Monetization + Polish](#phase-7-monetization--polish)
9. [Phase 8: Testing + Security Hardening](#phase-8-testing--security-hardening)
10. [Phase 9: Deployment](#phase-9-deployment)
11. [Firestore Data Model](#firestore-data-model)
12. [UI Design Guidelines](#ui-design-guidelines)
13. [Risk Mitigation](#risk-mitigation)

---

## Phase 0: Project Foundation

**Goal:** Running Expo app with navigation skeleton and Firebase connected.

### Tasks

- [ ] Scaffold Expo project: `npx create-expo-app@latest --template blank-typescript`
- [ ] Configure `app.config.ts`
  - App name: "SplitSmart"
  - Slug: "splitsmart"
  - Bundle ID: `com.splitsmart.app`
  - Android adaptive icon, splash screen config
- [ ] Set up `tsconfig.json` with path aliases (`@/` → `src/`)
- [ ] Install core dependencies:
  ```
  # Navigation
  expo install react-native-screens react-native-safe-area-context
  npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs

  # State
  npm install zustand

  # UI
  npm install nativewind tailwindcss react-native-paper react-native-vector-icons

  # Firebase (JS SDK for Expo managed workflow)
  npm install firebase

  # Expo modules
  expo install expo-dev-client expo-secure-store expo-camera expo-image-picker
  expo install expo-contacts expo-linking expo-notifications expo-font
  expo install expo-splash-screen expo-status-bar

  # Google Sign-In (requires dev client build)
  npm install @react-native-google-signin/google-signin
  ```
- [ ] Configure NativeWind:
  - `tailwind.config.js` with content paths
  - `babel.config.js` with NativeWind plugin
  - `nativewind-env.d.ts` for TypeScript support
- [ ] Create `.env.example` with placeholder Firebase config keys
- [ ] Create `.gitignore` — ensure `.env`, `google-services.json`, `node_modules/` are excluded
- [ ] Set up `eas.json` with development/preview/production profiles
- [ ] Create initial `firestore.rules` (deny-all default)
- [ ] Create initial `storage.rules` (deny-all default)
- [ ] Define TypeScript types in `src/types/`:
  - `user.ts` — User, UserProfile
  - `group.ts` — Group, GroupMember
  - `expense.ts` — Expense, ExpenseItem, SplitType, GstRate
  - `settlement.ts` — Settlement, SettlementMethod, SettlementStatus
  - `activity.ts` — ActivityItem, ActivityType
  - `navigation.ts` — All navigator param lists
- [ ] Create navigation skeleton:
  - `src/navigation/RootNavigator.tsx` — auth check → AuthStack or MainTabs
  - `src/navigation/AuthStack.tsx` — Login → OTP → ProfileSetup
  - `src/navigation/MainTabs.tsx` — Home, Activity, Profile (bottom tabs)
  - `src/navigation/GroupStack.tsx` — GroupDashboard → AddExpense → etc.
- [ ] Create placeholder screens (just screen name + back button)
- [ ] Create styles files: `src/styles/colors.ts`, `typography.ts`, `spacing.ts`, `global.css`
- [ ] Initialize Firebase in `src/services/firebase/config.ts`
- [ ] Create empty Zustand store skeletons (typed interfaces, no logic yet)
- [ ] Verify: app runs on Android emulator with navigation working

### Deliverable
App launches, you can navigate between all placeholder screens, Firebase is connected.

---

## Phase 1: Authentication

**Goal:** Users can sign in with Google or Phone OTP and set up their profile.

### Tasks

- [ ] **Firebase Auth service** (`src/services/firebase/auth.ts`):
  - `signInWithGoogle()` — uses `@react-native-google-signin/google-signin` + Firebase credential
  - `sendOtp(phoneNumber: string)` — Firebase phone auth, returns confirmation result
  - `verifyOtp(confirmationResult, code: string)` — verify and sign in
  - `signOut()` — sign out + clear secure store
  - `onAuthStateChanged(callback)` — listener wrapper
- [ ] **Auth store** (`src/stores/authStore.ts`):
  - State: `user`, `isAuthenticated`, `isLoading`, `hasProfile`
  - Actions: `initialize()`, `setUser()`, `clearUser()`
  - Subscribe to `onAuthStateChanged` on init
- [ ] **LoginScreen** (`src/screens/auth/LoginScreen.tsx`):
  - App logo / branding at top
  - "Sign in with Google" button (Material Design style)
  - Divider: "or sign in with phone"
  - Phone number input with +91 country code prefix
  - "Send OTP" button
  - Clean, minimal layout — see UI guidelines below
- [ ] **OtpScreen** (`src/screens/auth/OtpScreen.tsx`):
  - Header: "Enter verification code"
  - 6-digit OTP input (individual boxes, auto-advance)
  - Resend timer (60 seconds countdown)
  - Auto-submit when 6 digits entered
  - Error handling for wrong OTP
- [ ] **ProfileSetupScreen** (`src/screens/auth/ProfileSetupScreen.tsx`):
  - Profile photo picker (camera or gallery) — pre-filled from Google if available
  - Display name input — pre-filled from Google
  - UPI ID input with format validation (`name@bank`)
  - "UPI ID helps friends pay you directly" helper text
  - "Get Started" button → saves to Firestore `users/{uid}`
- [ ] **RootNavigator auth logic**:
  - Not authenticated → `AuthStack`
  - Authenticated, no Firestore profile → `ProfileSetupScreen`
  - Authenticated with profile → `MainTabs`
- [ ] **Secure token storage**: use `expo-secure-store` for Firebase refresh token
- [ ] **Firestore rules** for `users` collection:
  - Read: self only OR shared group member
  - Write: self only
  - Test with Firebase Emulator

### Screens to Build
| Screen | Key Elements |
|--------|-------------|
| LoginScreen | Logo, Google button, phone input, OTP button |
| OtpScreen | 6-digit input boxes, resend timer |
| ProfileSetupScreen | Photo, name, UPI ID, save button |

### Deliverable
Complete auth flow: Google Sign-In and Phone OTP both lead to profile creation and home screen.

---

## Phase 2: Groups

**Goal:** Users can create groups, add members, and see the group dashboard.

### Tasks

- [ ] **Firestore group service** (`src/services/firebase/firestore.ts` — group operations):
  - `createGroup(name, coverPhotoUrl?)` — creates group doc, adds creator as member
  - `subscribeToUserGroups(userId)` — real-time listener on groups where user is member
  - `subscribeToGroup(groupId)` — real-time listener on single group
  - `addMemberByPhone(groupId, phoneHash)` — find user by phone hash, add to group
  - `addMemberById(groupId, userId)` — direct add
  - `removeMember(groupId, userId)`
  - `leaveGroup(groupId)` / `archiveGroup(groupId)`
- [ ] **Storage service** (`src/services/firebase/storage.ts`):
  - `uploadImage(path, uri)` — upload to Firebase Storage, return download URL
  - Used for: group cover photos, profile photos, bill photos
- [ ] **Group store** (`src/stores/groupStore.ts`):
  - State: `groups[]`, `currentGroup`, `isLoading`
  - Actions: `subscribeToGroups(userId)`, `selectGroup(groupId)`, `createGroup()`, `addMember()`
  - Real-time sync via Firestore `onSnapshot`
- [ ] **HomeScreen** (`src/screens/home/HomeScreen.tsx`):
  - App bar: "SplitSmart" title, profile avatar
  - Group list — each group as a card:
    - Cover photo (or gradient placeholder)
    - Group name
    - Member count + avatar stack
    - Your net balance (green if owed, red if you owe)
  - FAB (floating action button): "+" to create group
  - Empty state: illustration + "Create your first group" prompt
- [ ] **CreateGroupScreen** (`src/screens/group/CreateGroupScreen.tsx`):
  - Group name input
  - Cover photo picker (camera/gallery, optional)
  - "Create" button → creates group, navigates to AddMembers
- [ ] **AddMembersScreen** (`src/screens/group/AddMembersScreen.tsx`):
  - Search bar: type phone number or name
  - "Import from Contacts" button (uses `expo-contacts`)
  - Search results / contact matches shown as list
  - Selected members shown as chips at top
  - "Done" button → navigates to GroupDashboard
- [ ] **GroupDashboardScreen** (`src/screens/group/GroupDashboardScreen.tsx`):
  - Group header: cover photo, name, member avatars
  - Balance summary section: simplified debts
  - Recent expenses list (placeholder for now)
  - Bottom action buttons: "Add Expense" and "Settle Up"
  - Kebab menu: group settings, invite link, leave/archive
- [ ] **WhatsApp invite** (`src/utils/shareUtils.ts`):
  - Generate invite token (random, 7-day expiry, stored in Firestore `invites/`)
  - Build share URL
  - Open WhatsApp via `Linking.openURL('whatsapp://send?text=...')`
- [ ] **Firestore rules** for `groups` collection:
  - Read: only if `request.auth.uid in resource.data.memberIds`
  - Create: any authenticated user (must include self in memberIds)
  - Update: only members
  - Test with Emulator

### Screens to Build
| Screen | Key Elements |
|--------|-------------|
| HomeScreen | Group card list, FAB, empty state |
| CreateGroupScreen | Name input, cover photo, create button |
| AddMembersScreen | Phone search, contacts import, member chips |
| GroupDashboardScreen | Balance summary, expense list, action buttons |

### Deliverable
Groups can be created, members added via phone/contacts, dashboard shows members and placeholder balances.

---

## Phase 3: Expenses + Item-Level Split (Core Feature)

**Goal:** Full expense entry with the mixed item-level splitting system — this is SplitSmart's main differentiator.

### Phase 3a: Core Split Logic (pure functions, fully tested)

- [ ] **`src/utils/gstCalculator.ts`**:
  - `calculateGst(price: number, rate: 0 | 5 | 12 | 18): number`
  - `applyGstToItems(items: ExpenseItem[]): ExpenseItem[]`
  - Returns items with `gstAmount` populated
- [ ] **`src/utils/splitCalculator.ts`** — THE most critical file:
  ```typescript
  // Core algorithm:
  // For each item:
  //   itemTotal = price + gstAmount
  //   if splitType === 'solo':  entire itemTotal → assignedTo[0]
  //   if splitType === 'all':   itemTotal ÷ allMemberIds.length → each member
  //   if splitType === 'custom': itemTotal ÷ assignedTo.length → each in assignedTo
  //   Rounding remainder → first person in assignedTo (or payer)
  //
  // Sum per-person amounts across all items → owedByPerson map
  // Subtract what each person paid (paidBy map) → net balance
  // Positive = owes money, Negative = is owed money

  calculateItemSplit(item: ExpenseItem, allMemberIds: string[]): Map<string, number>
  calculateExpenseSplits(items: ExpenseItem[], paidBy: Map<string, number>, allMemberIds: string[]): Map<string, number>
  ```
- [ ] **`src/utils/debtSimplifier.ts`**:
  ```typescript
  // Algorithm:
  // 1. Compute net balance for each person (sum all expenses + settlements)
  // 2. Separate into creditors (positive) and debtors (negative)
  // 3. Sort both by absolute amount descending
  // 4. Greedily match: largest debtor pays largest creditor min(both amounts)
  // 5. Repeat until all balanced
  // Result: minimum number of transactions

  simplifyDebts(balances: Map<string, number>): Transaction[]
  // where Transaction = { from: string, to: string, amount: number }
  ```
- [ ] **Unit tests** (20+ test cases for splitCalculator):
  - All items "split all" — equal division
  - All items "solo" — each person gets their own
  - Mixed modes in one expense
  - GST attribution per split mode
  - Multiple payers
  - Rounding: ₹100 ÷ 3 = ₹33.34 + ₹33.33 + ₹33.33
  - Single item, single person
  - Large group (10+ people)
  - Edge: zero-price item
  - Edge: all items assigned to one person
  - Debt simplification: 2-person, 3-person, 5+ person groups

### Phase 3b: Expense UI

- [ ] **AddExpenseScreen** (`src/screens/expense/AddExpenseScreen.tsx`):
  - Title input
  - Amount input (₹ prefix, numeric keyboard)
  - Date picker (defaults to today)
  - "Paid by" selector:
    - Tap → bottom sheet with member list
    - Select one or multiple payers
    - If multiple: enter amount per payer
  - "Add items" button → navigates to AddItemsScreen
  - "Attach photo" → camera/gallery picker, uploads to Storage
  - Optional description/notes
- [ ] **AddItemsScreen** (`src/screens/expense/AddItemsScreen.tsx`):
  - Dynamic list of item rows:
    - Item name input (text)
    - Item price input (₹, numeric)
    - Delete item button (trash icon)
  - "Add item" button at bottom
  - Running total displayed at bottom
  - "Next: Split Items" button → navigates to ItemSplitScreen
- [ ] **ItemSplitScreen** (`src/screens/expense/ItemSplitScreen.tsx`) — **KEY SCREEN**:
  - Header: "Split items"
  - List of items, each row showing:
    - Item name + price
    - Three split mode pills: `Just me` (green) | `Split all` (blue) | `Choose people` (amber)
    - Active pill is filled, others are outlined
    - When "Choose people" is active: `AvatarPicker` slides open below that item
  - **Component: `SplitModePill`**
    - Three tappable pills in a row
    - Colors: green (solo), blue (all), amber (custom)
    - All items default to "Split all" on load
  - **Component: `AvatarPicker`**
    - Horizontal row of circular member avatars
    - Tap to toggle selected/deselected (checkmark overlay)
    - Cannot deselect the last person
    - Shows name labels below avatars
  - **Component: `SplitSummary`** (fixed bottom panel):
    - Each group member's name + avatar
    - Their running total (updates in real-time as splits change)
    - Highlights who's paying vs who owes
  - "Next: GST" button
- [ ] **GstScreen** (`src/screens/expense/GstScreen.tsx`):
  - List of items with GST slab selector per item
  - Slab options: 0% | 5% | 12% | 18% (chip selector)
  - "Apply 18% to all" quick action button (most restaurants are 18%)
  - Shows updated per-item total with GST
  - "Review Split" button → SplitPreviewScreen
- [ ] **SplitPreviewScreen** (`src/screens/expense/SplitPreviewScreen.tsx`):
  - Final breakdown card per person:
    - Avatar + name
    - Items they're paying for (collapsed list)
    - Their total amount
    - Amount they paid (if payer)
    - Net: "Owes ₹X" or "Is owed ₹X"
  - Grand total matching original amount
  - "Confirm & Save" button → saves to Firestore

### Phase 3c: Firestore Integration

- [ ] **Expense Firestore operations** (add to `src/services/firebase/firestore.ts`):
  - `createExpense(groupId, expense)` — write expense doc + update group `simplifiedDebts`
  - `subscribeToExpenses(groupId)` — real-time listener
  - `updateExpense(groupId, expenseId, updates)` — only by creator
  - `deleteExpense(groupId, expenseId)` — only by creator, recalculates debts
- [ ] **Expense store** (`src/stores/expenseStore.ts`):
  - State: `expenses[]`, `draftExpense` (in-progress), `isLoading`
  - Actions: `subscribeToExpenses(groupId)`, `setDraft()`, `saveDraft()`, `clearDraft()`
  - Draft persists the in-progress expense as user moves between screens
- [ ] **Activity log**: create activity entry on expense create/edit/delete
- [ ] **Update GroupDashboardScreen**: show real balances from `simplifiedDebts` + expense list
- [ ] **Firestore rules** for `expenses` subcollection:
  - Read: group members only
  - Create: group members only
  - Update/Delete: expense creator only

### Screens to Build
| Screen | Key Elements |
|--------|-------------|
| AddExpenseScreen | Title, amount, date, paid by, items/photo buttons |
| AddItemsScreen | Dynamic item rows (name + price), running total |
| ItemSplitScreen | Per-item split pills + avatar picker + live summary |
| GstScreen | Per-item GST slab chips, apply-all, updated totals |
| SplitPreviewScreen | Per-person breakdown, confirm button |

### Deliverable
Complete expense flow: add items → assign splits per item → apply GST → preview → save. Balances update in real-time for all group members.

---

## Phase 4: Settlement + UPI

**Goal:** Users can view simplified debts, settle via UPI deep link, and share summaries.

### Tasks

- [ ] **UPI deep link service** (`src/services/upi/deeplink.ts`):
  ```typescript
  buildUpiLink(params: {
    upiId: string;    // payee UPI ID
    name: string;     // payee name
    amount: number;   // in INR
    note: string;     // e.g. "SplitSmart: Dinner at Bombay Canteen"
  }): string
  // Returns: upi://pay?pa={upiId}&pn={name}&am={amount}&cu=INR&tn={note}
  ```
  - Open via `Linking.openURL(url)` — launches GPay/PhonePe/Paytm
- [ ] **BalancesScreen** (`src/screens/settlement/BalancesScreen.tsx`):
  - Header: "Balances"
  - List of simplified debts from group's `simplifiedDebts` map
  - Each debt card:
    - "You owe Raj ₹450" (red) or "Priya owes you ₹200" (green)
    - Avatar of the other person
    - "Settle" button on each card
  - If all balanced: celebration state ("All settled up!")
- [ ] **SettleScreen** (`src/screens/settlement/SettleScreen.tsx`):
  - Payee info: avatar, name, UPI ID
  - Amount (editable for partial settlement)
  - "Pay via UPI" primary button → opens UPI deep link
  - "Pay in Cash" secondary button
  - Optional: transaction ID input field for proof
  - "Confirm Payment" → creates settlement doc in Firestore
- [ ] **Settlement Firestore operations**:
  - `createSettlement(groupId, settlement)` — write settlement doc
  - `recalculateGroupDebts(groupId)` — recompute `simplifiedDebts` after settlement
  - Activity log entry on settlement
- [ ] **Settlement store** (`src/stores/settlementStore.ts`):
  - State: `settlements[]`, `isLoading`
  - Actions: `subscribeToSettlements(groupId)`, `createSettlement()`
- [ ] **WhatsApp share** (`src/utils/shareUtils.ts`):
  ```
  buildSettlementSummary(groupName, debts): string
  // Example output:
  // 🍽️ SplitSmart — Dinner at Bombay Canteen
  //
  // Raj owes Priya: ₹450 (UPI: priya@okaxis)
  // Sam owes Priya: ₹200 (UPI: priya@okaxis)
  // Sam owes Raj: ₹150 (UPI: raj@oksbi)
  //
  // Settle via SplitSmart 👉 [app link]
  ```
  - Share via WhatsApp deep link
- [ ] **Firestore rules** for `settlements` subcollection:
  - Read: group members
  - Create: only payer (`fromUid`) or payee (`toUid`)
  - Update: only payer or payee (for confirming)

### Screens to Build
| Screen | Key Elements |
|--------|-------------|
| BalancesScreen | Debt cards (who owes whom), settle buttons |
| SettleScreen | Payee info, amount, UPI button, cash button, confirm |

### Deliverable
View debts, pay via UPI (opens payment app), mark as paid, share summary on WhatsApp.

---

## Phase 5: Bill OCR Scanning

**Goal:** Scan a physical bill with camera, extract items automatically, edit and split.

### Tasks

- [ ] **Firebase Cloud Function** (`functions/src/ocr/scanReceipt.ts`):
  - Receives: image URL from Firebase Storage
  - Calls Mindee Receipt API v5 with API key (stored as env var)
  - Parses response: extracts `items[{name, price}]`, `total`, `tax`
  - Returns structured JSON to client
  - Error handling: return meaningful errors for bad images
  - Rate limiting: check user's scan count before processing
- [ ] **Cloud Functions setup** (`functions/`):
  - `package.json`, `tsconfig.json` for Cloud Functions
  - `functions/src/index.ts` — export all functions
  - Deploy with `firebase deploy --only functions`
- [ ] **OCR service — Mindee** (`src/services/ocr/mindee.ts`):
  - `scanReceipt(imageUri: string): Promise<ScannedItem[]>`
  - Upload image to Firebase Storage
  - Call Cloud Function with image URL
  - Parse and return items
- [ ] **OCR service — ML Kit fallback** (`src/services/ocr/mlkit.ts`):
  - On-device text recognition
  - Basic regex parsing for prices (₹ or decimal numbers)
  - Less accurate but works offline
- [ ] **CameraScreen** (`src/screens/scan/CameraScreen.tsx`):
  - Full-screen camera (`expo-camera`)
  - Guide overlay: receipt alignment box
  - Capture button (large, centered)
  - Flash toggle
  - After capture: preview with "Use Photo" / "Retake" buttons
- [ ] **ScanResultScreen** (`src/screens/scan/ScanResultScreen.tsx`):
  - Loading state: "Scanning your bill..." with spinner (2-4 seconds)
  - On success: editable list of extracted items (name + price per row)
  - Each item editable inline (fix OCR errors)
  - "Add missing item" button
  - "Remove" swipe action per item
  - Scanned total vs sum of items comparison
  - "Use these items" button → navigates to ItemSplitScreen (items pre-populated)
  - On error: "Couldn't read this bill" + "Try again" / "Enter manually" buttons
- [ ] **Scan counter enforcement**:
  - Check `user.scanCount` before scanning (free: 5/month, premium: unlimited)
  - Show upgrade prompt when limit reached
  - Reset counter monthly via `scanCountResetAt` timestamp
- [ ] **Integration with expense flow**:
  - "Scan Bill" button on AddExpenseScreen → CameraScreen
  - After scan → ScanResultScreen → items feed into ItemSplitScreen
  - From there, normal flow: split → GST → preview → save

### Screens to Build
| Screen | Key Elements |
|--------|-------------|
| CameraScreen | Full-screen camera, guide overlay, capture button |
| ScanResultScreen | Editable item list from OCR, add/remove, use items button |

### Deliverable
Scan a restaurant bill, items auto-extracted, editable, then flows into the normal split process.

---

## Phase 6: Activity Feed + Notifications

**Goal:** Group activity feed showing all actions, push notifications for key events.

### Tasks

- [ ] **ActivityFeedScreen** (`src/screens/activity/ActivityFeedScreen.tsx`):
  - Chronological list of activity items per group
  - Each activity row:
    - Icon per type (receipt icon for expense, checkmark for settlement, person for member join)
    - Actor avatar + description: "Raj added Dinner — ₹1,200"
    - Relative timestamp: "2 hours ago"
  - Tap → navigate to related expense or settlement
  - Pull-to-refresh
- [ ] **Bottom tab: Activity**:
  - Shows activity across ALL groups (aggregated)
  - Group name badge on each item
  - Or: filter by group
- [ ] **Push notification setup**:
  - `src/services/notifications/push.ts`:
    - `registerForPushNotifications()` — request permissions, get Expo push token
    - Store FCM token in user's Firestore doc
    - `handleNotificationTap(notification)` — deep link to group/expense
- [ ] **Cloud Function triggers**:
  - `onExpenseCreated` (Firestore trigger on `groups/{groupId}/expenses/{expenseId}`):
    - Send push to all group members except the creator
    - Notification: "{name} added {title} — ₹{amount}"
  - `onSettlementCreated`:
    - Send push to the payee
    - Notification: "{name} settled ₹{amount} with you"
  - Use Expo Push API to send notifications
- [ ] **Expense comments** (simple V1):
  - Subcollection: `groups/{groupId}/expenses/{expenseId}/comments`
  - Simple text comment with author + timestamp
  - Comment input at bottom of ExpenseDetailScreen
  - Comment count badge on expense in list

### Screens to Build
| Screen | Key Elements |
|--------|-------------|
| ActivityFeedScreen | Activity list with icons, timestamps, navigation |
| ExpenseDetailScreen | Full expense details + comment section |

### Deliverable
Activity feed shows all group actions, push notifications work for new expenses and settlements.

---

## Phase 7: Monetization + Polish

**Goal:** Free tier limits enforced, premium upgrade available, UI polished.

### Tasks

#### Monetization
- [ ] **Subscription store** (`src/stores/subscriptionStore.ts`):
  - Track: `isPremium`, `groupCount`, `monthlyScanCount`
  - Check limits on group creation (free: 3 max) and OCR scan (free: 5/month)
- [ ] **Upgrade prompts**:
  - Trigger when hitting 3-group limit on group creation
  - Trigger when hitting 5-scan limit on bill scan
  - Premium benefits screen with pricing: ₹99/month or ₹699/year
- [ ] **Payment integration**:
  - Option A: RevenueCat (recommended for solo dev — handles receipts, restores, cross-platform)
  - Option B: Google Play Billing directly via `expo-in-app-purchases`
  - Update `isPremium` + `premiumExpiresAt` in Firestore on purchase
  - Handle restore purchases

#### UI Polish
- [ ] **Loading states**: skeleton loaders for group list, expense list
- [ ] **Error states**: retry buttons, helpful error messages
- [ ] **Empty states**: illustrations + CTAs for empty groups, empty expenses
- [ ] **Haptic feedback**: on split mode pill tap, on save confirm
- [ ] **Animations**:
  - Bottom sheet slide for paid-by selector and avatar picker
  - Split mode pill transition (color fill animation)
  - Balance card number count-up
- [ ] **Dark mode**: NativeWind dark variant classes
- [ ] **Toast notifications**: success/error feedback (e.g. "Expense saved", "Network error")
- [ ] **Pull-to-refresh** on group list, expense list, activity feed
- [ ] **Swipe actions**: swipe-to-delete on expenses (with confirmation)

#### Error Handling
- [ ] Global error boundary component
- [ ] Network status detection + offline banner
- [ ] Firebase offline persistence configuration (Firestore has built-in offline support)
- [ ] Graceful handling of Firebase quota limits

#### Accessibility
- [ ] `accessibilityLabel` on all interactive elements
- [ ] Sufficient color contrast (especially split mode pill colors)
- [ ] Screen reader support for split summary amounts

### Deliverable
App enforces free tier limits, premium purchase works, UI is polished with smooth interactions and proper states.

---

## Phase 8: Testing + Security Hardening

**Goal:** All critical paths tested, security verified, ready for production.

### Unit Tests (Jest)
- [ ] `splitCalculator.test.ts` — 20+ cases (see Phase 3a for case list)
- [ ] `debtSimplifier.test.ts` — 2/3/5+ person groups, minimum transactions verified
- [ ] `gstCalculator.test.ts` — all 4 GST slabs, edge cases
- [ ] `validators.test.ts` — UPI ID format, phone number format, amount bounds
- [ ] `formatCurrency.test.ts` — INR formatting, rounding display

### Component Tests (React Native Testing Library)
- [ ] `SplitModePill` — mode selection changes state
- [ ] `AvatarPicker` — select/deselect, min 1 enforced
- [ ] `SplitSummary` — correct totals displayed after split changes
- [ ] `ItemRow` — item edit triggers recalculation

### Firestore Rules Tests (`@firebase/rules-unit-testing`)
- [ ] Non-member cannot read group data
- [ ] Non-member cannot read expenses
- [ ] Only expense creator can edit/delete
- [ ] Only payer/payee can create settlement
- [ ] User can only write to own user document
- [ ] UPI ID not visible to non-group-members

### Integration / Manual Tests
- [ ] Auth flow: Login → ProfileSetup → Home (Google + Phone)
- [ ] Full expense flow: AddExpense → Items → Split → GST → Preview → Save → Verify Firestore
- [ ] Settlement flow: Balances → Settle → UPI opens → Mark paid → Verify balance update
- [ ] OCR flow: Camera → Scan → Edit items → Split → Save
- [ ] Test on 3+ Android devices (different screen sizes / OS versions)
- [ ] Test with poor network (airplane mode toggle)
- [ ] Test OCR with 10+ real Indian restaurant bills
- [ ] Test UPI deep links with GPay, PhonePe, Paytm
- [ ] Test with groups of 2, 5, and 10+ members
- [ ] Test free tier limits (3 groups, 5 scans)

### Security Hardening
- [ ] Deploy final Firestore rules (deny-all default, group membership on every path)
- [ ] Verify: auth tokens in `expo-secure-store` only
- [ ] Verify: Mindee API key only in Cloud Function env vars
- [ ] Verify: no API keys in git history (`git log --all -p | grep -i "api_key"`)
- [ ] Enable Firebase App Check with Play Integrity
- [ ] Enable Firestore audit logging
- [ ] Invite token expiry: 7 days max
- [ ] Rate limiting on Cloud Functions (group joins, expense creation)
- [ ] `signOut()` clears all local state and tokens
- [ ] No sensitive data in console.log (UPI IDs, phone numbers)

### Deliverable
All tests pass, security checklist complete, app is hardened for production.

---

## Phase 9: Deployment

**Goal:** App live on Google Play Store.

### Pre-Launch
- [ ] Switch Firebase from emulator to production project
- [ ] Deploy Firestore rules: `firebase deploy --only firestore:rules`
- [ ] Deploy Storage rules: `firebase deploy --only storage`
- [ ] Deploy Cloud Functions: `firebase deploy --only functions`
- [ ] Set all env vars in EAS Secrets (never in code)
- [ ] Write Privacy Policy (host on Vercel/GitHub Pages) — required for Play Store
- [ ] App content rating questionnaire on Play Console
- [ ] Prepare Play Store listing:
  - App icon (512x512)
  - Feature graphic (1024x500)
  - 5+ screenshots (phone)
  - Short description (80 chars)
  - Full description
  - Category: Finance
  - Privacy policy URL

### Build & Submit
- [ ] EAS production build: `eas build --platform android --profile production`
- [ ] Test the production APK/AAB on a physical device
- [ ] Submit to Play Console → Internal testing track (5-10 testers)
- [ ] Fix critical bugs from internal testing
- [ ] Promote to Closed testing (50-100 users, 1-2 weeks)
- [ ] Gather feedback, fix issues
- [ ] Promote to Production (public)

### Post-Launch
- [ ] Set up `expo-updates` for OTA JavaScript patches
- [ ] Monitor Firebase Crashlytics daily
- [ ] Monitor Firebase Analytics: DAU, retention, feature usage
- [ ] Set Firebase budget alerts (₹500, ₹1000, ₹2000)
- [ ] In-app feedback button → Google Form
- [ ] Plan V2 features based on user feedback

### Deliverable
App live on Google Play Store, monitoring in place, OTA update pipeline ready.

---

## Firestore Data Model

### `users/{userId}`
```typescript
{
  uid: string;
  displayName: string;
  email: string | null;
  phoneNumber: string | null;       // Raw, only in own doc
  phoneHash: string;                 // SHA-256 for contact matching
  photoURL: string | null;
  upiId: string | null;
  fcmToken: string | null;
  isPremium: boolean;
  premiumExpiresAt: Timestamp | null;
  scanCount: number;                 // Monthly scan counter
  scanCountResetAt: Timestamp;
  groupIds: string[];                // Denormalized for fast home query
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `groups/{groupId}`
```typescript
{
  id: string;
  name: string;
  coverPhotoURL: string | null;
  createdBy: string;                 // uid (admin)
  memberIds: string[];               // Used in security rules
  members: {                         // Denormalized for display
    [uid: string]: {
      displayName: string;
      photoURL: string | null;
      upiId: string | null;
    };
  };
  simplifiedDebts: {                 // Pre-computed, updated on expense/settlement
    [debtorUid: string]: {
      [creditorUid: string]: number;
    };
  };
  totalExpenses: number;
  isArchived: boolean;
  inviteToken: string | null;
  inviteExpiresAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
```

### `groups/{groupId}/expenses/{expenseId}`
```typescript
{
  id: string;
  title: string;
  description: string | null;
  totalAmount: number;               // Including GST
  date: Timestamp;
  paidBy: { [uid: string]: number }; // Multiple payers supported
  items: ExpenseItem[];
  splits: { [uid: string]: number }; // Pre-computed final amounts
  billPhotoURL: string | null;
  ocrUsed: boolean;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// ExpenseItem (embedded in items array)
{
  name: string;
  price: number;                     // Before GST
  splitType: 'solo' | 'all' | 'custom';
  assignedTo: string[];              // Array of uids
  gstRate: 0 | 5 | 12 | 18;
  gstAmount: number;                 // Computed: price × gstRate / 100
}
```

### `groups/{groupId}/settlements/{settlementId}`
```typescript
{
  id: string;
  fromUid: string;                   // Payer
  toUid: string;                     // Payee
  amount: number;
  method: 'upi' | 'cash' | 'other';
  transactionId: string | null;      // Optional UPI proof
  status: 'pending' | 'confirmed';
  createdAt: Timestamp;
  confirmedAt: Timestamp | null;
}
```

### `groups/{groupId}/activity/{activityId}`
```typescript
{
  id: string;
  type: 'expense_added' | 'expense_edited' | 'expense_deleted' | 'settlement' | 'member_joined' | 'member_left';
  actorUid: string;
  actorName: string;
  description: string;               // "Raj added Dinner — ₹1,200"
  relatedId: string | null;
  createdAt: Timestamp;
}
```

---

## UI Design Guidelines

### Design Principles
- **Clean & minimal** — no visual clutter, generous whitespace
- **India-first** — ₹ symbol, +91 phone format, GST awareness, UPI branding
- **Speed-first** — the most common action (split all) requires zero taps per item
- **Trust** — financial app needs to feel reliable: consistent numbers, clear confirmations

### Color Palette
| Color | Usage | Hex (suggestion) |
|-------|-------|-------------------|
| Primary | Buttons, active tabs, links | `#6366F1` (Indigo 500) |
| Success/Green | Money owed to you, "Just me" pill | `#22C55E` (Green 500) |
| Danger/Red | Money you owe, errors | `#EF4444` (Red 500) |
| Warning/Amber | "Choose people" pill | `#F59E0B` (Amber 500) |
| Info/Blue | "Split all" pill | `#3B82F6` (Blue 500) |
| Background | Screen background | `#F8FAFC` (Slate 50) |
| Surface | Cards, bottom sheets | `#FFFFFF` |
| Text Primary | Headings, amounts | `#0F172A` (Slate 900) |
| Text Secondary | Labels, descriptions | `#64748B` (Slate 500) |

### Typography
- **Headings:** Bold, 20-24px
- **Body:** Regular, 14-16px
- **Amounts:** Bold/Semibold, 16-20px (always formatted with ₹ and 2 decimal places)
- **Labels:** Medium, 12-13px, uppercase for section headers

### Component Patterns
- **Cards:** Rounded corners (12px), subtle shadow, white surface
- **Buttons:** Full-width primary, rounded (8px), 48px height minimum
- **Bottom sheets:** For selectors (paid-by, avatar picker, GST)
- **Pills/Chips:** Rounded full (999px), 32px height, used for split modes + GST slabs
- **Avatars:** Circular, 40px standard, 32px in compact views, initials fallback
- **FAB:** Bottom-right, primary color, "+" icon for create actions
- **Toasts:** Top of screen, auto-dismiss, success (green) / error (red)

### Key Screen Layouts

**ItemSplitScreen (most important screen):**
```
┌─────────────────────────────┐
│  ← Split Items              │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ Farmhouse Pizza   ₹349  │ │
│ │ [Just me] [Split] [Pick]│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ Chicken Wings     ₹299  │ │
│ │ [Just me] [Split] [Pick]│ │
│ │  ┌──┐ ┌──┐ ┌──┐ ┌──┐   │ │
│ │  │Raj│ │Sam│ │Pri│ │May│ │ │
│ │  │ ✓ │ │ ✓ │ │   │ │   │ │ │
│ │  └──┘ └──┘ └──┘ └──┘   │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ Garlic Bread      ₹149  │ │
│ │ [Just me] [Split] [Pick]│ │
│ └─────────────────────────┘ │
│                             │
├─────────────────────────────┤
│  Raj      ₹523.50          │ <-- SplitSummary (fixed)
│  Sam      ₹187.00          │
│  Priya    ₹ 37.25          │
│  Maya     ₹ 37.25          │
│         [Next: GST →]      │
└─────────────────────────────┘
```

---

## Risk Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Mindee OCR inaccurate on Indian bills | Users frustrated by wrong items | Always allow manual edit after scan; ML Kit fallback; manual entry as ultimate fallback |
| UPI deep link inconsistency across apps | Payment not pre-filled correctly | Test with top 3 UPI apps; provide "Copy UPI ID" as fallback |
| Firestore costs spike | Budget blown | Denormalized `simplifiedDebts` avoids expensive reads; use `select()` projections; set Firebase budget alerts |
| Floating point rounding errors | Users see wrong amounts | Use paisa integers internally; exhaustive unit tests; remainder to payer |
| Expo managed workflow limits | Can't use certain native modules | Use dev client from day 1; eject only as last resort |
| Google Play Store rejection | Launch delayed | Privacy policy ready; no over-requesting permissions; proper content rating |
| Firebase free tier exhausted early | Unexpected costs | Monitor usage; optimize queries; alert at 80% of limits |

---

*Last updated: March 2025*
