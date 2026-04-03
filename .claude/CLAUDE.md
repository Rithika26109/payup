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
└── styles/              # colors, typography, spacing, global.css
functions/               # Firebase Cloud Functions (separate package.json)
```

## Code Conventions

- Path aliases: `@/` maps to `src/`
- Components: functional components with TypeScript interfaces for props
- Stores: one Zustand store per domain — keep stores small and focused
- Utils: pure functions, no side effects — must be unit tested
- Naming: PascalCase for components/screens, camelCase for hooks/utils/stores, UPPER_SNAKE for constants
- For detailed principles, see `docs/CODING_PRINCIPLES.md`

## Critical Rules

- **NEVER** store auth tokens in AsyncStorage — always use `expo-secure-store`
- **NEVER** put API keys (Mindee, etc.) in client code — route through Firebase Cloud Functions
- **NEVER** ship Firestore rules with `allow read, write: if true`
- **NEVER** commit `.env`, `google-services.json`, or `GoogleService-Info.plist` to git
- All financial calculations go through `src/utils/splitCalculator.ts` — no inline math
- Rounding remainders always go to the bill payer
- Use integer paisa internally to avoid floating point issues

## Commands

```bash
npm run lint          # ESLint check on src/
npm run lint:fix      # ESLint auto-fix
npm run format        # Prettier format src/
npm run format:check  # Prettier check (CI-safe)
npm run typecheck     # TypeScript strict check
npm test              # Jest unit tests
npm run validate      # lint + typecheck + test (run after any set of changes)
```

## Testing

- Unit tests for `utils/` are mandatory — especially splitCalculator, debtSimplifier, gstCalculator
- Firestore rules must be tested with `@firebase/rules-unit-testing` before deploy
- Always run `npm run validate` after completing a set of changes

## Available Skills

- `/add-screen <Name> <area>` — create a new screen following project patterns
- `/add-component <Name> [category]` — create a new component
- `/fix-issue <number>` — fix a GitHub issue end-to-end
- `/test-utils <filename>` — write and run utility tests
- `/security-audit [focus]` — security review (runs in isolated subagent)
- `/firebase-deploy` — deploy Firebase resources with safety checks
- `/code-review [file-or-dir]` — deep 7-pass code review (security, architecture, financial correctness, performance, TypeScript, error handling, testing). Complements `/simplify` which handles reuse/quality/efficiency.

## Available Subagents

- `code-reviewer` — principal-engineer-level 7-pass code review (security, financial correctness, architecture, TypeScript, RN performance, error handling, testing)
- `security-reviewer` — reviews code for vulnerabilities (OWASP Mobile Top 10)
- `test-writer` — writes unit tests following project conventions

## Hooks (Automatic)

- **Edit/Write protection:** `.env`, `google-services.json`, `package-lock.json` are blocked from agent edits
- **Auto-format:** Prettier runs automatically after every file edit
- **Post-compaction:** Critical rules and commands are re-injected after context compaction
- **Notifications:** Desktop notification when Claude needs input

## Compaction Instructions

When compacting, always preserve:

- Current phase from PROGRESS.md
- List of all modified files in this session
- Active verification commands (npm run validate)
- The Critical Rules section above
- Any in-progress task context

## Known Pitfalls — DO NOT REPEAT

> Distilled from all mistakes across Phases 0–7. Check before every change.

1. **Missing deps after scaffold/agent code** — Always run `npm run typecheck` immediately after generating code. Install any missing packages before moving on.
2. **`functions/` in main tsconfig** — The `functions/` dir MUST be in `tsconfig.json` `exclude` array. Never remove it.
3. **Expo SDK type changes** — When upgrading Expo SDK, check changelog for type changes (e.g., NotificationBehavior added `shouldShowBanner`/`shouldShowList` in SDK 55).
4. **Gradle version** — Use Gradle 8.13 exactly. Gradle 9.0 breaks React Native (IBM_SEMERU removed). AGP requires minimum 8.13.
5. **Lockfile copying** — Never copy `package-lock.json` from another directory. Always do clean `rm -rf node_modules package-lock.json && npm install`.
6. **Navigation initial routes** — Screens requiring params (like `groupId`) cannot be initial routes. Add a paramless screen (e.g., `Home`) as the initial route.
7. **`any` type usage** — ESLint enforces `no-explicit-any`. Use proper types: `unknown` for truly unknown, `Record<string, unknown>` for objects, or specific interfaces.
8. **Husky directory** — After `npx husky init`, verify `.husky/pre-commit` exists. Re-run if lost between sessions.

## Key References

- PRD: `docs/SplitSmart_PRD_v4.md`
- UI Spec: `docs/bill-split-ui-spec.md`
- Coding Principles: `docs/CODING_PRINCIPLES.md`
- Implementation Plan: `docs/IMPLEMENTATION_PLAN.md`
- Security checklist: PRD Section 7.7
