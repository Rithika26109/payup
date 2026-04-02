# SplitSmart

A smart bill-splitting mobile app for Indian users and global groups. Scan receipts, split items individually, settle via UPI — all in one app.

## Features

- **Item-level bill splitting** — assign each item to specific people (solo, split all, or choose people)
- **Receipt OCR scanning** — snap a photo, auto-extract items via Mindee API
- **GST-aware** — per-item GST slab selection (0% / 5% / 12% / 18%), tax split proportionally
- **UPI payments** — one-tap settle via GPay, PhonePe, Paytm deep links
- **Quick Split** — standalone splitter, no login required (equal, percentage, custom, shares)
- **Real-time sync** — Firestore-powered, all group members see updates instantly
- **Smart debt simplification** — minimizes total transactions across the group
- **Activity feed** — chronological log of expenses and settlements
- **WhatsApp sharing** — share expense summaries and settlement reminders

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo (managed workflow) |
| Language | TypeScript (strict mode) |
| Navigation | React Navigation v6 |
| State | Zustand |
| UI | NativeWind (Tailwind for RN) + React Native Paper |
| Backend | Firebase (Auth, Firestore, Storage, Cloud Functions) |
| OCR | Mindee API via Cloud Function |
| Payments | UPI deep links via expo-linking |
| Notifications | Expo + FCM |

## Getting Started

### Prerequisites

- Node.js 20+
- npm
- Android Studio (for Android emulator) or a physical Android device
- Firebase project with Auth, Firestore, and Storage enabled

### Setup

```bash
# Clone the repo
git clone <repo-url>
cd payup

# Install dependencies
npm install

# Copy environment template and fill in your Firebase config
cp .env.example .env

# Start the Expo dev server
npm start

# Run on Android
npm run android
```

### Environment Variables

Copy `.env.example` and fill in your Firebase project credentials:

```
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### Cloud Functions

```bash
cd functions
npm install
npm run build

# Deploy (requires Firebase CLI)
firebase deploy --only functions
```

## Scripts

```bash
npm start             # Start Expo dev server
npm run android       # Run on Android
npm run ios           # Run on iOS
npm test              # Run Jest unit tests
npm run typecheck     # TypeScript strict check
npm run lint          # ESLint check
npm run lint:fix      # ESLint auto-fix
npm run format        # Prettier format
npm run format:check  # Prettier check
npm run validate      # lint + typecheck + test
```

## Project Structure

```
src/
├── navigation/       # RootNavigator, AuthStack, MainTabs, GroupStack
├── screens/          # Feature screens: auth, home, group, expense, scan, settlement, activity, profile
├── components/       # Reusable UI (ui/, expense/, group/, settlement/)
├── stores/           # Zustand stores (auth, group, expense, settlement, subscription)
├── services/         # Firebase, OCR, notifications, UPI
├── hooks/            # Custom hooks
├── utils/            # Pure functions (split calculator, debt simplifier, GST, validators)
├── types/            # TypeScript type definitions
└── styles/           # Theme (colors, typography, spacing)
functions/            # Firebase Cloud Functions
docs/                 # PRD, implementation plan, UI spec, coding principles
```

## Testing

Unit tests cover all financial calculation utilities:

```bash
npm test
```

- `splitCalculator` — item-level splits with rounding, multi-payer, GST attribution (22 tests)
- `debtSimplifier` — greedy min-transactions algorithm (9 tests)
- `gstCalculator` — all 4 GST slabs with edge cases (7 tests)
- `quickSplitCalculator` — equal, percentage, custom, shares modes (22 tests)

**63 tests total, all passing.**

## Security

- Auth tokens stored with `expo-secure-store` (never AsyncStorage)
- API keys routed through Cloud Functions (never in client code)
- Firestore rules enforce group membership on all reads/writes
- Input validation on UPI IDs, phone numbers, and amounts
- See `docs/SplitSmart_PRD_v4.md` Section 7 for full security analysis

## License

Private — not open source.
