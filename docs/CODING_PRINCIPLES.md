# SplitSmart — Coding Principles & Best Practices

> **Purpose:** This document is the single source of truth for code quality, security, design principles, and file structure standards. Every agent and developer MUST read this before writing any code.
>
> **Scope:** This file covers the *why* and *how* of writing clean, maintainable, scalable code. For project structure, data models, and critical rules, see `CLAUDE.md`.

---

## Table of Contents

1. [File Structure & Readability Standards](#1-file-structure--readability-standards)
2. [Core Design Principles](#2-core-design-principles)
3. [Clean Code Practices](#3-clean-code-practices)
4. [TypeScript Best Practices](#4-typescript-best-practices)
5. [React & React Native Patterns](#5-react--react-native-patterns)
6. [State Management (Zustand)](#6-state-management-zustand)
7. [Firebase & Backend Patterns](#7-firebase--backend-patterns)
8. [Security (OWASP Mobile Top 10)](#8-security-owasp-mobile-top-10)
9. [Financial Calculation Safety](#9-financial-calculation-safety)
10. [Error Handling](#10-error-handling)
11. [Testing Principles](#11-testing-principles)
12. [Performance](#12-performance)
13. [Code Review Checklist](#13-code-review-checklist)

---

## 1. File Structure & Readability Standards

Readable files follow a predictable internal anatomy. Every file in this project MUST follow the ordering and limits below.

### 1A. Internal File Anatomy

Every `.ts`/`.tsx` file follows this exact section order:

```
1. Imports            — grouped and ordered (see 1B)
2. Constants / Config — module-level constants (UPPER_SNAKE_CASE)
3. Types / Interfaces — local to this file only (shared types go in src/types/)
4. Main Export        — the component, store, function, or hook this file exists for
5. Helper Functions   — only if tightly coupled to main export; otherwise extract to utils/
6. Styles             — StyleSheet.create() at bottom, screens only
```

Do NOT scatter type declarations, constants, or helpers between unrelated blocks. Group them.

### 1B. Import Ordering

Imports are grouped in this exact order with a blank line between each group:

```typescript
// 1. React core
import React, { useState, useEffect, useCallback } from 'react';

// 2. React Native
import { View, Text, FlatList, TouchableOpacity } from 'react-native';

// 3. Third-party libraries
import { useNavigation } from '@react-navigation/native';
import { Button, TextInput } from 'react-native-paper';
import Ionicons from 'react-native-vector-icons/Ionicons';

// 4. Stores
import { useAuthStore } from '@/stores/authStore';
import { useGroupStore } from '@/stores/groupStore';

// 5. Services
import { getUserProfile } from '@/services/firebase/firestore';

// 6. Types
import { User, Group, Expense } from '@/types';

// 7. Utils / Styles
import { formatCurrency } from '@/utils/shareUtils';
import { colors } from '@/styles';

// 8. Local / sibling components
import { MemberList } from './MemberList';
```

**Rules:**
- Alphabetical within each group
- Never mix groups on the same line or in the same block
- Always use `@/` path aliases — never relative paths like `../../..`
- The only exception for relative paths: sibling file imports (`./MemberList`)

### 1C. File Size Limits

| File Type | Max LOC | Action When Exceeded |
|-----------|---------|----------------------|
| Screen | 250 (excluding StyleSheet) | Extract sub-components to sibling files or `components/` |
| Component | 150 | Extract hooks; split via composition |
| Store | 120 | Split action groups to `storeNameActions.ts`, re-export |
| Service | 200 per domain section | Split `firestore.ts` → `firestoreUsers.ts`, `firestoreGroups.ts`, `firestoreExpenses.ts` |
| Utility | 100 | One public function-group per file |
| Type file | 50 | One domain per file, always |
| Hook | 80 | If hook is too complex, it's doing too much — split |

**Why these limits exist:** Files over 250 lines are harder to review, harder to test, and generate more merge conflicts. Short files with a single responsibility are easier to find, read, and modify.

### 1D. Export Patterns

| File Type | Export Style | Example |
|-----------|-------------|---------|
| Screens | `export default ScreenName` | React Navigation expects default exports |
| Components | `export default ComponentName` | Default for standalone; named for multi-export files |
| Stores | `export const useXStore = create(...)` | Named export (Zustand convention) |
| Utils | Named exports only | `export function calculateSplit(...)` — tree-shakeable |
| Types | Named exports via barrel `index.ts` | `export * from './user'` in `types/index.ts` |
| Services | Named exports only | `export async function getUserProfile(...)` |
| Styles | Named `const` with `as const` | `export const colors = { ... } as const` |

**Rules:**
- Never mix default and named exports in the same file (except components with sub-components)
- Types barrel: always import from `@/types`, never from `@/types/user` directly
- No barrel files for screens, stores, or services — import directly

### 1E. Folder Structure Rules

```
src/
├── screens/{feature}/       One folder per navigation category
│   ├── FeatureScreen.tsx    Main screen
│   └── SubComponent.tsx     Screen-specific component (sibling file)
├── components/
│   ├── ui/                  Fully generic — no business logic (Button, Input, Avatar)
│   └── {domain}/            Domain-specific reusable (GroupCard, DebtCard)
├── stores/                  One Zustand store per domain — never merge
├── services/firebase/       Thin SDK wrappers, may split by collection at 200 LOC
├── hooks/                   Custom hooks combining store + service logic
├── utils/                   Pure functions ONLY — no imports from stores/services/navigation
├── types/                   Barrel-exported via index.ts — one domain per file
└── styles/                  Design tokens: colors, typography, spacing, global.css
```

**When to move a component:**
- Used by **1 screen** → keep as sibling file in `screens/{feature}/`
- Used by **2+ screens** → move to `components/{domain}/` or `components/ui/`
- **Generic** (no business logic, no domain types) → `components/ui/`
- **Domain-specific** (uses Group, Expense, etc.) → `components/{domain}/`

### 1F. Naming Conventions

| Item | Convention | Example |
|------|-----------|---------|
| Screen file | `PascalCase` + `Screen.tsx` | `AddExpenseScreen.tsx` |
| Component file | `PascalCase.tsx` | `SplitModePill.tsx` |
| Hook file | `camelCase.ts` (starts with `use`) | `useBalances.ts` |
| Store file | `camelCase` + `Store.ts` | `expenseStore.ts` |
| Util file | `camelCase.ts` | `splitCalculator.ts` |
| Service file | `camelCase.ts` | `firestore.ts` |
| Type file | `camelCase.ts` (domain noun) | `expense.ts` |
| Test file | `camelCase.test.ts` (mirrors source) | `splitCalculator.test.ts` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_GROUP_SIZE`, `FREE_TIER_SCANS` |
| Interfaces | `PascalCase` (no `I` prefix) | `User`, `ExpenseItem` — not `IUser` |
| Type aliases | `PascalCase` | `SplitType`, `GstRate` |
| Functions | `camelCase`, verb-first | `calculateSplit`, `formatCurrency` |
| Boolean vars | `camelCase`, `is`/`has`/`should` prefix | `isLoading`, `hasProfile` |

### 1G. StyleSheet Conventions

- `StyleSheet.create()` goes at the **bottom** of screen/component files
- When styles exceed **80 lines**, extract to a `ScreenName.styles.ts` sibling file
- Prefer **NativeWind/Tailwind classes** for simple, static styling
- Use **StyleSheet** for complex, dynamic, or computed styles
- Never mix inline `style={{ }}` objects with NativeWind `className` on the same element
- All colors come from `@/styles/colors` — **never hardcode hex values**
- Spacing values from `@/styles/spacing` — no magic pixel numbers

---

## 2. Core Design Principles

### Single Responsibility Principle (SRP)

Every file, function, component, and store has **one reason to change**.

```
✅ splitCalculator.ts   → only changes when split logic changes
✅ authStore.ts          → only changes when auth flow changes
✅ HomeScreen.tsx        → only changes when home UI changes

❌ A screen that calculates splits, formats currency, AND calls Firestore
❌ A store that handles auth AND group management
❌ A util that imports from stores or does side effects
```

**Enforcement:** If you're importing from 3+ domains (auth + expense + settlement) in a single file, you're violating SRP. Extract a hook or decompose.

### Open/Closed Principle (OCP)

Code should be **open for extension, closed for modification**. Use composition and discriminated unions.

```typescript
// ✅ Open for extension: add a new split type without modifying existing logic
type SplitType = 'solo' | 'all' | 'custom';  // Add 'percentage' later

function calculateItemSplit(item: ExpenseItem, allMemberIds: string[]) {
  switch (item.splitType) {
    case 'solo':    return handleSolo(item);
    case 'all':     return handleAll(item, allMemberIds);
    case 'custom':  return handleCustom(item);
    default:        const _exhaustive: never = item.splitType; // Compile error if new type not handled
  }
}
```

### DRY (Don't Repeat Yourself)

- If you write the **same logic twice**, extract it to a util, hook, or component
- If you write the **same UI pattern twice**, extract to `components/ui/`
- Financial math is ALWAYS in `splitCalculator.ts` — never inline
- Currency formatting is ALWAYS `formatCurrency()` — never `₹${amount}`

**But avoid premature abstraction.** Wait until you have 2 concrete instances before extracting. One occurrence is not duplication — it's just code.

### KISS (Keep It Simple, Stupid)

- Prefer readable code over clever code
- If a ternary is hard to read, use an `if` statement
- If a one-liner needs a comment to explain, expand it into named steps
- No premature optimization — profile first, optimize second
- No wrapper classes around simple primitives

### YAGNI (You Aren't Gonna Need It)

- Don't add features, Parameters, or abstractions "just in case"
- Don't create interfaces for classes that will only ever have one implementation
- Don't add error handling for scenarios that literally cannot occur in the current flow
- Delete dead code — don't comment it out "for later"

### Separation of Concerns

The project enforces strict layer boundaries:

```
┌─────────────────────────────────────────┐
│  SCREENS (UI + user interactions)       │  Renders UI, calls store actions
│  └── imports: stores, components, types │  NEVER imports services directly
├─────────────────────────────────────────┤
│  STORES (state + orchestration)         │  Holds state, calls services + utils
│  └── imports: services, utils, types    │  NEVER imports screens or components
├─────────────────────────────────────────┤
│  SERVICES (external I/O)               │  Thin wrappers around Firebase SDK
│  └── imports: firebase SDK, types       │  NEVER imports stores or utils
├─────────────────────────────────────────┤
│  UTILS (pure logic)                     │  Pure functions, no side effects
│  └── imports: types only                │  NEVER imports stores, services, or RN
├─────────────────────────────────────────┤
│  TYPES (data shapes)                    │  Interfaces and type aliases
│  └── imports: firebase Timestamp only   │  NEVER imports anything else
└─────────────────────────────────────────┘
```

Violating these layers creates circular dependencies and untestable code.

### Composition Over Inheritance

React's model is compositional. Never use class inheritance for code reuse.

```typescript
// ✅ Composition: combine behaviors via hooks and props
function ExpenseCard({ expense, onPress }: ExpenseCardProps) {
  const { formatAmount } = useCurrency();
  return <Card onPress={onPress}>{formatAmount(expense.totalAmount)}</Card>;
}

// ❌ Never: class inheritance
class ExpenseCard extends BaseCard { ... }
```

---

## 3. Clean Code Practices

### Functions

- **Small:** Target 10–30 lines. If a function exceeds 30 lines, it's doing too much.
- **Single purpose:** One function = one action. `calculateSplit` should not also format the result.
- **Verb-first naming:** `calculateSplit`, `formatCurrency`, `validateUpiId`, `subscribeTo___`
- **Pure where possible:** Given same inputs, always return same outputs. No side effects in utils.
- **Early returns:** Reduce nesting by returning early for guard conditions.

```typescript
// ✅ Early returns
function getBalance(group: Group, userId: string): number {
  if (!group.simplifiedDebts) return 0;
  if (!group.simplifiedDebts[userId]) return 0;
  return Object.values(group.simplifiedDebts[userId]).reduce((sum, v) => sum + v, 0);
}

// ❌ Deep nesting
function getBalance(group: Group, userId: string): number {
  if (group.simplifiedDebts) {
    if (group.simplifiedDebts[userId]) {
      return Object.values(group.simplifiedDebts[userId]).reduce((sum, v) => sum + v, 0);
    } else {
      return 0;
    }
  } else {
    return 0;
  }
}
```

### No Magic Numbers

```typescript
// ✅ Named constants
const MAX_GROUP_SIZE = 50;
const FREE_TIER_SCANS = 5;
const FREE_TIER_GROUPS = 10;
const DEBT_THRESHOLD_PAISA = 0.005;

if (group.memberIds.length >= MAX_GROUP_SIZE) { ... }

// ❌ Magic numbers
if (group.memberIds.length >= 50) { ... }
```

### Avoid Boolean Parameters

Boolean parameters make call sites unreadable.

```typescript
// ❌ What does `true` mean here?
fetchExpenses(groupId, true, false);

// ✅ Use options object or named parameters
fetchExpenses(groupId, { includeArchived: true, realtime: false });
```

### Dead Code

- **Delete** unused functions, imports, commented-out blocks, and unreachable code
- Never commit commented-out code "for reference" — that's what git history is for
- If a function is unused, remove it. If it's needed later, git has it.

### Consistent Formatting

- Use the project's Prettier/ESLint configuration
- 2-space indentation (TypeScript/JSX standard)
- Semicolons: consistent with project style
- Trailing commas in multiline structures (safer diffs)
- Max line length: ~100 characters (soft limit, readability over strictness)

---

## 4. TypeScript Best Practices

### Never Use `any`

`any` defeats the purpose of TypeScript. It silently accepts everything and catches nothing.

```typescript
// ❌ FORBIDDEN
function processData(data: any) { ... }
const result: any = fetchSomething();

// ✅ Use unknown for truly unknown types, then narrow
function processData(data: unknown) {
  if (typeof data === 'string') { /* now TS knows it's string */ }
  if (isExpenseItem(data)) { /* type guard narrows */ }
}

// ✅ Use specific types
function processExpense(expense: Expense) { ... }
```

### Interface vs Type

```typescript
// ✅ interface — for object shapes (extendable, mergeable)
interface User {
  uid: string;
  displayName: string;
}

// ✅ type — for unions, intersections, computed types
type SplitType = 'solo' | 'all' | 'custom';
type GstRate = 0 | 5 | 12 | 18;
type UserOrNull = User | null;
```

### Literal Unions Over Enums

Enums add runtime code and have quirks. Use literal union types.

```typescript
// ✅ Literal union — zero runtime cost, better DX
type SplitType = 'solo' | 'all' | 'custom';
type SettlementMethod = 'upi' | 'cash' | 'other';

// ❌ Enum — adds JS code, has weird reverse mapping
enum SplitType { Solo, All, Custom }
```

### Exhaustive Switch with `never`

When switching on a union type, use `never` to guarantee all cases are handled. Adding a new variant to the union produces a compile error at every unhandled switch.

```typescript
function getSplitLabel(type: SplitType): string {
  switch (type) {
    case 'solo':   return 'Just me';
    case 'all':    return 'Split all';
    case 'custom': return 'Choose people';
    default: {
      const _exhaustive: never = type;
      throw new Error(`Unhandled split type: ${_exhaustive}`);
    }
  }
}
```

### Readonly for Immutable Data

Mark data that should not be mutated after creation.

```typescript
// ✅ Prevents accidental mutation
interface ExpenseItem {
  readonly name: string;
  readonly price: number;
  readonly splitType: SplitType;
  readonly assignedTo: readonly string[];
  readonly gstRate: GstRate;
  readonly gstAmount: number;
}
```

### Discriminated Unions for State Machines

Model loading/success/error states as discriminated unions, not three separate booleans.

```typescript
// ✅ Discriminated union — impossible invalid states
type AsyncState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };

// ❌ Three booleans — 8 possible combinations, most invalid
interface BadState {
  isLoading: boolean;
  isError: boolean;
  data: T | null;
}
```

### No Type Assertions

Avoid `as` — it silences the compiler without actually verifying the type.

```typescript
// ❌ Danger: no runtime check
const user = data as User;

// ✅ Type guard — actually validates
function isUser(data: unknown): data is User {
  return typeof data === 'object' && data !== null && 'uid' in data && 'displayName' in data;
}
if (isUser(data)) { /* TS knows data is User */ }
```

### Path Aliases

Always use `@/` for imports. Never use deep relative paths.

```typescript
// ✅ Clean, refactor-safe
import { calculateSplit } from '@/utils/splitCalculator';
import { User } from '@/types';

// ❌ Fragile, hard to read
import { calculateSplit } from '../../../utils/splitCalculator';
```

---

## 5. React & React Native Patterns

### Functional Components Only

No class components. Ever. This is a hooks-based codebase.

```typescript
// ✅ Functional component with typed props
interface GroupCardProps {
  group: Group;
  balance: number;
  onPress: () => void;
}

function GroupCard({ group, balance, onPress }: GroupCardProps) {
  return ( ... );
}

export default GroupCard;
```

### Custom Hooks

Extract reusable logic into custom hooks when used by 2+ components.

```typescript
// ✅ Custom hook — combines store + derived logic
function useGroupBalance(groupId: string, userId: string) {
  const group = useGroupStore((s) => s.currentGroup);

  const balance = useMemo(() => {
    if (!group?.simplifiedDebts?.[userId]) return 0;
    return Object.values(group.simplifiedDebts[userId]).reduce((a, b) => a + b, 0);
  }, [group?.simplifiedDebts, userId]);

  return balance;
}
```

**Rules:**
- Hooks go in `src/hooks/` when shared, or in the screen file when local
- Prefix with `use` — always
- Return the minimal interface consumers need

### Memoization Strategy

Memoize intentionally, not defensively.

| Tool | When to Use | When NOT to Use |
|------|-------------|-----------------|
| `useMemo` | Expensive computation (debt simplification, filtering large lists) | Simple lookups, string concatenation |
| `useCallback` | Callback passed to `React.memo`'d child or `FlatList` `renderItem` | Callbacks used only in parent |
| `React.memo` | Component receives complex props and parent re-renders often | Components that render cheaply |

**Rule of thumb:** Don't memoize until you see a performance problem. Profile first.

### Subscription Cleanup

Always return cleanup functions from `useEffect` when subscribing.

```typescript
// ✅ Cleanup prevents memory leaks and stale listeners
useEffect(() => {
  if (!firebaseUid) return;
  const unsubscribe = subscribeToGroups(firebaseUid);
  return () => unsubscribe();
}, [firebaseUid]);

// ❌ Leak: no cleanup
useEffect(() => {
  subscribeToGroups(firebaseUid);
}, [firebaseUid]);
```

### Lists

- **FlatList** for any list that could exceed ~20 items (virtualizes rendering)
- **ScrollView** only for fixed, small content (settings pages, forms)
- Always provide `keyExtractor` — use document IDs, not array indices
- Provide `getItemLayout` when item heights are fixed (skips measurement)

### Forms

- Wrap with `KeyboardAvoidingView` (behavior: `'padding'` on iOS, `'height'` on Android)
- Use `ScrollView` inside `KeyboardAvoidingView` for long forms
- Disable submit button while `isLoading`
- Show inline validation errors under the specific field, not as alerts

### Component Size

- **Max 200 lines** (excluding styles). If exceeded, extract:
  - Repeated UI patterns → reusable component
  - Complex logic → custom hook
  - Render sections → sub-components in sibling files

---

## 6. State Management (Zustand)

### One Store Per Domain

```
authStore.ts         — auth state, user profile, initialization
groupStore.ts        — groups list, current group, CRUD
expenseStore.ts      — expenses list, draft expense, save flow
settlementStore.ts   — settlements, payment recording
subscriptionStore.ts — premium status, limits
```

Never merge stores. Never create a "god store." If a new feature doesn't fit existing stores, create a new one.

### Keep State Flat

```typescript
// ✅ Flat state — easy to update, easy to select
interface GroupState {
  groups: Group[];
  currentGroup: Group | null;
  isLoading: boolean;
  error: string | null;
}

// ❌ Deeply nested — painful to update immutably
interface BadState {
  data: {
    groups: {
      list: Group[];
      current: { group: Group | null; loading: boolean };
    };
  };
}
```

### Derived Values in Selectors

Don't store computed values in state. Derive them on read.

```typescript
// ✅ Derive in selector or component
const totalOwed = useMemo(() =>
  expenses.reduce((sum, e) => sum + (e.splits[userId] ?? 0), 0),
  [expenses, userId]
);

// ❌ Don't duplicate derived data in state
set({ totalOwed: calculateTotal() }); // stale when expenses change
```

### Async Actions in Stores

Components should call store actions, not services directly.

```typescript
// ✅ Store handles async + state updates
// In expenseStore.ts:
saveExpense: async (groupId, draft) => {
  set({ isLoading: true });
  try {
    const splits = calculateExpenseSplits(draft.items, draft.paidBy, memberIds);
    await createExpense(groupId, { ...draft, splits });
    set({ isLoading: false, error: null });
  } catch (e) {
    set({ isLoading: false, error: (e as Error).message });
  }
}

// In AddExpenseScreen.tsx:
const { saveExpense } = useExpenseStore();
await saveExpense(groupId, draft); // Screen doesn't know about Firestore
```

### Minimal Subscriptions

Subscribe to the smallest slice of state you need.

```typescript
// ✅ Only re-renders when isLoading changes
const isLoading = useGroupStore((s) => s.isLoading);

// ❌ Re-renders on ANY state change in the store
const store = useGroupStore();
```

### Navigation State

Never put navigation state in Zustand. React Navigation owns the navigation stack. Stores can trigger navigation side effects, but the source of truth is the navigator.

---

## 7. Firebase & Backend Patterns

### Service Layer Philosophy

Services are **thin wrappers** around the Firebase SDK. They handle:
- Document references and collection paths
- Serialization/deserialization (Firestore ↔ TypeScript types)
- Snapshot subscriptions

They do NOT handle:
- Business logic (goes in `utils/`)
- State management (goes in `stores/`)
- Error presentation (goes in `screens/`)

### Typed Firestore Operations

Every Firestore read/write must be typed.

```typescript
// ✅ Typed document reference
const userRef = doc(db, 'users', userId) as DocumentReference<User>;
const snap = await getDoc(userRef);
const user: User | undefined = snap.data();

// ❌ Untyped — data() returns DocumentData (any-like)
const snap = await getDoc(doc(db, 'users', userId));
const user = snap.data(); // type: DocumentData
```

### Timestamps

Always use `serverTimestamp()` for write operations. Never use `new Date()` or `Date.now()`.

```typescript
// ✅ Server timestamp — consistent across devices, no clock skew
await setDoc(ref, {
  ...data,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

// ❌ Client timestamp — unreliable, can be spoofed
await setDoc(ref, {
  ...data,
  createdAt: new Date(),
});
```

### Batch Writes

Use batch writes or transactions for multi-document updates that must be atomic.

```typescript
// ✅ Atomic: either all succeed or none
const batch = writeBatch(db);
batch.set(expenseRef, expenseData);
batch.update(groupRef, { totalExpenses: increment(amount), simplifiedDebts: newDebts });
batch.set(activityRef, activityEntry);
await batch.commit();

// ❌ Non-atomic: partial failure leaves data inconsistent
await setDoc(expenseRef, expenseData);
await updateDoc(groupRef, { totalExpenses: increment(amount) }); // What if this fails?
await setDoc(activityRef, activityEntry);
```

### Real-time vs One-time Reads

| Method | When to Use |
|--------|-------------|
| `onSnapshot` | Data that other users change (groups, expenses, settlements, activity) |
| `getDoc` / `getDocs` | Data you only need once (user lookup during invite, one-time calculation) |

### Pagination

For collections that can grow large (activity feed, expenses list):

```typescript
const q = query(
  collection(db, `groups/${groupId}/expenses`),
  orderBy('createdAt', 'desc'),
  limit(20),
  startAfter(lastVisible)  // cursor-based pagination
);
```

Never load entire collections without a limit.

### Cloud Functions

Every Cloud Function MUST:
1. **Validate auth:** `if (!context.auth) throw new HttpsError('unauthenticated', ...)`
2. **Validate inputs:** Check required fields, types, and bounds
3. **Use environment variables:** `process.env.MINDEE_API_KEY` — never hardcode
4. **Return typed responses:** Define input/output interfaces
5. **Handle errors:** Catch and re-throw as `HttpsError` with appropriate codes

---

## 8. Security (OWASP Mobile Top 10)

### M1 — Improper Credential Usage

| Rule | Implementation |
|------|---------------|
| Auth tokens | Store in `expo-secure-store` — NEVER `AsyncStorage` |
| API keys | Cloud Functions only — NEVER in client code |
| Firebase config | `EXPO_PUBLIC_FIREBASE_*` env vars — NEVER commit `.env` |
| UPI IDs | Visible to self + group members only — Firestore rules enforce |

### M2 — Inadequate Supply Chain Security

- Pin dependency versions in `package.json` (no `^` or `~` for critical deps)
- Run `npm audit` before releases
- Review new dependencies for bundle size, maintenance status, and known CVEs
- Prefer well-maintained packages with >1K weekly downloads from known publishers

### M3 — Insecure Authentication

- Firebase Auth manages session tokens — never implement custom token management
- Always verify auth state on the server side (Firestore rules, Cloud Function `context.auth`)
- Sign-out clears secure store AND resets all Zustand stores
- No "remember me" with plaintext passwords — Firebase handles token refresh

### M4 — Insufficient Input Validation

Validate at every system boundary:

```typescript
// ✅ Validate before Firestore write
function validateExpenseInput(draft: DraftExpense): string[] {
  const errors: string[] = [];
  if (!draft.title.trim()) errors.push('Title is required');
  if (draft.totalAmount <= 0) errors.push('Amount must be positive');
  if (draft.items.length === 0) errors.push('At least one item required');
  for (const item of draft.items) {
    if (item.assignedTo.length === 0) errors.push(`${item.name}: must assign to someone`);
    if (![0, 5, 12, 18].includes(item.gstRate)) errors.push(`${item.name}: invalid GST rate`);
  }
  return errors;
}

// ✅ Validate UPI ID format
const UPI_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
function isValidUpiId(id: string): boolean {
  return UPI_REGEX.test(id) && id.length <= 50;
}

// ✅ Validate phone number (India)
function isValidIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return /^[6-9]\d{9}$/.test(cleaned);
}
```

### M5 — Insecure Communication

- All Firebase communication is HTTPS by default — do not disable SSL
- Cloud Functions only accept HTTPS calls
- Never send sensitive data as URL parameters (use POST body)
- No custom HTTP clients without TLS verification

### M6 — Inadequate Privacy Controls

- Hash phone numbers (SHA-256) before storing for contact matching
- Minimize PII in Firestore documents — store only what's needed for the feature
- Never log PII (phone numbers, UPI IDs, email addresses)
- Never include PII in analytics events
- User deletion must cascade: delete user doc + remove from all groups + clear secure store

### M7 — Insufficient Binary Protection

- Enable ProGuard/R8 in Android release builds (shrinks, obfuscates)
- Strip `__DEV__` blocks in production (Expo handles via `process.env.NODE_ENV`)
- No debug logs in production builds — gate with `if (__DEV__)`
- Enable Hermes bytecode for faster startup and harder reverse engineering (Expo default)

### M8 — Security Misconfiguration

- **Firestore rules:** Test with `@firebase/rules-unit-testing` before EVERY deploy
- **App Check:** Enable with Play Integrity (Android) / App Attest (iOS) before production
- **Storage rules:** Match Firestore membership checks — never `allow read, write: if true`
- **Cloud Functions:** Set appropriate memory/timeout limits, enable rate limiting

### M9 — Insecure Data Storage

```
✅ expo-secure-store → auth tokens, sensitive credentials
✅ Firestore         → app data (protected by security rules)
✅ Memory only       → temporary UI state (Zustand, not persisted)

❌ AsyncStorage      → NEVER for tokens or sensitive data
❌ console.log       → NEVER with PII or credentials
❌ Analytics events  → NEVER with user-identifying data
```

### M10 — Insufficient Cryptography

- Use platform-provided crypto (Web Crypto API, `expo-crypto`)
- SHA-256 for phone number hashing — never MD5 or custom hash
- Never roll your own encryption algorithm
- TLS for all network communication (Firebase enforces this)

### Additional Security Rules

- API keys (Mindee, etc.) exist ONLY in Cloud Function environment variables
- Rate limit Cloud Functions (enforce scan count limits server-side)
- Firebase App Check on all services (Auth, Firestore, Functions, Storage)
- Firestore rules: `request.auth.uid in resource.data.memberIds` for every group-scoped read
- Input sanitization: strip HTML/script tags from user-provided strings before display

---

## 9. Financial Calculation Safety

Financial bugs are the most damaging bugs in a bill-splitting app. These rules are non-negotiable.

### Integer Arithmetic (Paisa)

Floating point numbers cannot represent all decimal values exactly. `0.1 + 0.2 !== 0.3` in JavaScript.

```typescript
// ✅ Convert to paisa (integer) for calculations
const pricePaisa = Math.round(price * 100);
const splitPaisa = Math.floor(pricePaisa / memberCount);
const remainderPaisa = pricePaisa - (splitPaisa * memberCount);
// Remainder goes to first person (payer)

// ❌ Floating point math on rupees
const split = 100.00 / 3;  // 33.333333333...
```

### Single Source of Truth

ALL financial calculations flow through:
- `splitCalculator.ts` — split logic (solo/all/custom)
- `gstCalculator.ts` — tax calculations (0/5/12/18%)
- `debtSimplifier.ts` — minimize transactions (greedy algorithm)
- `quickSplitCalculator.ts` — quick split modes (equal/percentage/custom/shares)

**NEVER** compute splits, taxes, or debts inline in a screen or store. Call the util.

### Rounding Remainder Rule

When dividing amounts that don't split evenly, the **remainder always goes to the first person in `assignedTo`** (typically the payer).

```typescript
// ₹100 split 3 ways:
// Person 1 (payer): ₹33.34  (gets the extra paisa)
// Person 2:         ₹33.33
// Person 3:         ₹33.33
// Total:            ₹100.00 ✓
```

### Mandatory Unit Tests

Every financial function MUST have tests covering:
- Equal division (no remainder)
- Unequal division (remainder handling)
- Zero amounts
- Single person
- Large groups (10+ people)
- All GST rates (0%, 5%, 12%, 18%)
- Mixed split types in single expense
- Multiple payers

### GST Rate Type Safety

```typescript
// ✅ Literal type constrains to valid rates only
type GstRate = 0 | 5 | 12 | 18;

// ✅ Type-safe usage — compiler rejects invalid rates
const item: ExpenseItem = { gstRate: 12, ... }; // OK
const item: ExpenseItem = { gstRate: 7, ... };  // Compile error

// ❌ Number type accepts any value
interface BadItem { gstRate: number; } // Allows gstRate: 99
```

### Pre-Computed Splits

Splits are computed **once at save time** and stored in Firestore as `splits: Record<string, number>`. They are never recalculated on read. This ensures:
- Consistent amounts across all clients
- No rounding drift from repeated calculations
- Fast reads (no computation needed)

---

## 10. Error Handling

### Try-Catch at Boundaries

Catch errors at **async boundaries** (stores, services), not in every function.

```typescript
// ✅ Store catches and manages error state
saveExpense: async (groupId, draft) => {
  set({ isLoading: true, error: null });
  try {
    await createExpense(groupId, expenseData);
    set({ isLoading: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save expense';
    set({ isLoading: false, error: message });
    console.error('[expenseStore.saveExpense]', error); // Context, not PII
  }
}

// ❌ Try-catch in a pure util — utils should throw, callers should catch
export function calculateSplit(...) {
  try { ... } catch (e) { return null; } // Swallowed error — silent bug
}
```

### User-Facing Error Messages

- **Friendly:** "Couldn't save the expense. Please check your connection and try again."
- **Actionable:** Tell the user what to do, not what went wrong internally
- **Never expose internals:** No stack traces, Firestore error codes, or technical jargon in UI

### Error Logging

```typescript
// ✅ Log with context, no PII
console.error('[settlementStore.recordPayment]', {
  groupId,
  errorCode: (error as FirebaseError)?.code,
  message: error.message,
});

// ❌ Logging PII
console.error('Payment failed for user', userEmail, 'UPI:', upiId);
```

### Firebase Error Codes

Handle the common ones explicitly:

```typescript
import { FirebaseError } from 'firebase/app';

catch (error) {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'permission-denied':
        return 'You don\'t have access to this group';
      case 'not-found':
        return 'This item no longer exists';
      case 'unauthenticated':
        // Trigger re-auth flow
        authStore.getState().signOut();
        return 'Session expired. Please sign in again.';
      case 'unavailable':
        return 'You\'re offline. Changes will sync when connected.';
      default:
        return 'Something went wrong. Please try again.';
    }
  }
}
```

### Graceful Degradation

- Network errors: show cached data with "offline" indicator (Firestore handles offline persistence)
- OCR failure: fall back to manual entry — never block the expense flow
- Image upload failure: allow saving expense without photo
- Push notification failure: non-blocking — log error, continue

### Retry Strategy

For idempotent operations (reads, check status), retry with exponential backoff:

```typescript
async function withRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
  throw new Error('Unreachable');
}
```

Never retry non-idempotent mutations (creates, payments) without user confirmation.

---

## 11. Testing Principles

### What to Test

| Category | Requirement | Location |
|----------|-------------|----------|
| Utils (splitCalculator, debtSimplifier, gstCalculator) | **Mandatory** — these are the financial engine | `__tests__/utils/` |
| Validators (UPI, phone, amount) | **Mandatory** — these are security boundaries | `__tests__/utils/` |
| Firestore security rules | **Mandatory before deploy** | `__tests__/rules/` |
| Custom hooks | Recommended when logic is complex | `__tests__/hooks/` |
| Screens/Components | Optional — snapshot or interaction tests for critical flows | `__tests__/screens/` |

### Test Structure (AAA)

```typescript
describe('calculateExpenseSplits', () => {
  test('should assign remainder to payer when dividing odd amount among 3 people', () => {
    // Arrange
    const items = [makeItem('Pizza', 100, 'all', ['A', 'B', 'C'], 0)];
    const paidBy = { A: 100 };
    const memberIds = ['A', 'B', 'C'];

    // Act
    const result = calculateExpenseSplits(items, paidBy, memberIds);

    // Assert
    expect(result.get('A')).toBeCloseTo(-66.67, 2); // Paid 100, owes 33.34 → net -66.66
    expect(result.get('B')).toBeCloseTo(33.33, 2);
    expect(result.get('C')).toBeCloseTo(33.33, 2);
  });
});
```

### Test Naming

Tests should read as specifications:

```typescript
// ✅ Descriptive — reads like a requirement
'should assign full item amount to solo assignee'
'should divide equally among all members when splitType is all'
'should ignore debts below 0.005 threshold'
'should reduce 5-person circular debt to minimum transactions'

// ❌ Vague — doesn't tell you what's being tested
'works correctly'
'test split'
'handles edge case'
```

### Edge Cases to Always Test

For financial functions:
- [ ] Zero amount
- [ ] Single person group
- [ ] Large group (10+ people)
- [ ] Uneven division (remainder handling)
- [ ] Multiple payers
- [ ] Mixed split types (solo + all + custom in one expense)
- [ ] All GST rates (0, 5, 12, 18)
- [ ] Circular debts (A→B→C→A)
- [ ] Amount just below and just above threshold

### Test Independence

- Each test runs independently — no shared mutable state between tests
- Use `beforeEach` for common setup, not shared variables
- Tests must pass in any order
- No network calls in unit tests — mock Firebase services

---

## 12. Performance

### Rendering

- **FlatList** for all dynamic lists — always provide `keyExtractor` using document IDs
- Provide `getItemLayout` when item heights are known (skips measurement pass)
- Extract `renderItem` as a stable reference with `useCallback` to prevent recreation
- Use `React.memo` for list item components that receive complex props
- Avoid creating objects/arrays in JSX (`style={[a, b]}` in render) — pre-compute or memoize

### State Subscriptions

```typescript
// ✅ Granular selector — re-renders only when groups array changes
const groups = useGroupStore((s) => s.groups);

// ❌ Full store — re-renders on ANY state change
const { groups, isLoading, error, currentGroup } = useGroupStore();
```

### Firestore Optimization

- **Denormalize** frequently read data (group member names in group doc, not separate queries)
- **Pre-compute** expensive derived data (simplifiedDebts updated on expense/settlement write)
- **Limit** queries — never fetch unbounded collections
- **Batch** writes — fewer network round-trips
- Use **composite indexes** for queries with multiple `where`/`orderBy` clauses

### Images

- Resize images before upload (max 1024px width for bill photos, 256px for avatars)
- Use `cacheControl` on Firebase Storage URLs
- Show placeholder/skeleton while images load
- Compress JPEG quality to 80% for bill photos

### JS Thread

- Never run heavy computation synchronously on the JS thread (blocks UI)
- For complex debt simplification with 10+ people, consider `requestAnimationFrame` or `InteractionManager.runAfterInteractions`
- Avoid `JSON.parse`/`JSON.stringify` on large objects in render paths

---

## 13. Code Review Checklist

Before submitting or merging any change, verify every item:

### Correctness
- [ ] No `any` types anywhere in changed code
- [ ] No inline financial calculations — all math goes through utils
- [ ] No API keys, secrets, or credentials in client code
- [ ] No `console.log` with PII (phone numbers, UPI IDs, emails)
- [ ] Firestore security rules updated if new collections/fields added
- [ ] Unit tests added or updated for new/changed utils

### Structure
- [ ] File under LOC limit for its type (screen ≤250, component ≤150, store ≤120, util ≤100)
- [ ] Imports ordered per convention (React → RN → 3rd party → stores → services → types → utils → local)
- [ ] `@/` path aliases used — no deep relative imports
- [ ] StyleSheet at bottom of file or extracted if >80 lines
- [ ] Types exported from `src/types/` — not scattered in random files

### Patterns
- [ ] Subscriptions cleaned up in `useEffect` return
- [ ] Async operations in stores, not in screens
- [ ] Error handling at async boundaries with user-friendly messages
- [ ] No dead code, commented-out blocks, or unused imports
- [ ] Component extracted to `components/` if used by 2+ screens

### Security
- [ ] User inputs validated at system boundaries
- [ ] No sensitive data in logs or analytics events
- [ ] `serverTimestamp()` used for all timestamps (not `new Date()`)
- [ ] Batch writes used for multi-document updates

---

> **Maintenance:** This is a living document. When you discover a pattern that improves code quality, add it here. When a rule proves counterproductive, update or remove it. Log the date and reason for changes.
