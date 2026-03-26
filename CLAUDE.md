# SplitSmart — Claude Code Project Guide

## MANDATORY: Before ANY Change
**Read `PROGRESS.md` first.** Check:
1. Which phase is currently active
2. The checklist for that phase — what's done, what's next
3. The "Mistakes & Lessons" section — do NOT repeat logged mistakes
4. The "Global Mistakes Log" at the bottom — check for recurring patterns

After completing a task, update `PROGRESS.md`: check off the item and log any mistakes encountered.

## Project Overview
SplitSmart is a smart bill-splitting mobile app for Indian users and global groups. React Native + Expo (TypeScript) with Firebase backend. Android-first, solo developer.

## Tech Stack
- **Mobile:** React Native + Expo (managed workflow with dev client)
- **Language:** TypeScript (strict mode)
- **Navigation:** React Navigation v6
- **State:** Zustand (small focused stores, no Redux)
- **UI:** NativeWind (Tailwind for RN) + React Native Paper
- **Backend:** Firebase (Auth, Firestore, Storage, Cloud Functions, Analytics, Crashlytics)
- **OCR:** Mindee API via Cloud Function (never client-side)
- **Payments:** UPI deep links via expo-linking
- **Notifications:** Expo + FCM

## Project Structure
```
src/
├── navigation/          # RootNavigator, AuthStack, MainTabs, GroupStack
├── screens/             # Organized by feature: auth/, home/, group/, expense/, scan/, settlement/, activity/, profile/
├── components/
│   ├── ui/              # Generic reusable: Button, Input, Avatar, Card, etc.
│   ├── expense/         # ItemRow, SplitModePill, AvatarPicker, SplitSummary
│   ├── group/           # GroupCard, MemberList, BalanceCard
│   └── settlement/      # DebtCard, UpiButton
├── stores/              # Zustand: authStore, groupStore, expenseStore, settlementStore, subscriptionStore
├── services/
│   ├── firebase/        # config, auth, firestore, storage, functions
│   ├── ocr/             # mindee (cloud function call), mlkit (on-device fallback)
│   ├── notifications/   # push registration + handlers
│   └── upi/             # deeplink builder
├── hooks/               # useAuth, useGroup, useExpenses, useBalances, etc.
├── utils/               # splitCalculator, debtSimplifier, gstCalculator, formatCurrency, validators, shareUtils
├── types/               # User, Group, Expense, ExpenseItem, Settlement, ActivityItem
└── theme/               # colors, typography, spacing
functions/               # Firebase Cloud Functions (separate package.json)
```

## Code Conventions
- Path aliases: `@/` maps to `src/`
- Components: functional components with TypeScript interfaces for props
- Stores: one Zustand store per domain (auth, group, expense, settlement, subscription) — keep stores small and focused
- Services: thin wrappers around Firebase SDK calls, typed inputs/outputs
- Utils: pure functions, no side effects — these handle financial calculations and must be unit tested
- Naming: PascalCase for components/screens, camelCase for hooks/utils/stores, UPPER_SNAKE for constants

## Critical Rules
- **NEVER** store auth tokens in AsyncStorage — always use `expo-secure-store`
- **NEVER** put API keys (Mindee, etc.) in client code — route through Firebase Cloud Functions
- **NEVER** ship Firestore rules with `allow read, write: if true`
- **NEVER** commit `.env`, `google-services.json`, or `GoogleService-Info.plist` to git
- All financial calculations (splits, GST, rounding) go through `src/utils/splitCalculator.ts` — no inline math
- Rounding remainders always go to the bill payer
- Use integer paisa internally where possible to avoid floating point issues

## Testing
- Unit tests for `utils/` are mandatory — especially splitCalculator, debtSimplifier, gstCalculator
- Firestore rules must be tested with `@firebase/rules-unit-testing` before deploy
- Run: `npm test` (Jest)

## Implementation Plan
See `IMPLEMENTATION_PLAN.md` for the full phase-by-phase build plan.

## Key References
- PRD: `SplitSmart_PRD_v4.md`
- Firestore data model: See Phase 3 of implementation plan
- Security checklist: PRD Section 7.7
