# SplitSmart — Feature List

> Status key: ✅ Implemented · 🚧 In Progress · ⬜ Planned (V2)

---

## Authentication

| Feature | Status |
|---------|--------|
| Google Sign-In via Firebase Auth | ✅ |
| Phone number OTP login | ✅ |
| User profile: name, photo, UPI ID | ✅ |
| Edit / update UPI ID anytime | ✅ |
| Auth tokens stored securely (expo-secure-store) | ✅ |
| Apple Sign-In (required for iOS) | ⬜ |

---

## Groups

| Feature | Status |
|---------|--------|
| Create group with name and cover photo | ✅ |
| Add members via phone number search | ✅ |
| View all members and current balances | ✅ |
| Multiple simultaneous groups (friends, family, trip, flat) | ✅ |
| Leave or archive a group | ✅ |
| Group invite tokens (WhatsApp share) | ✅ |

---

## Quick Split (No Login Required)

| Feature | Status |
|---------|--------|
| Standalone bill splitter — no login, groups, or phone numbers needed | ✅ |
| Add temporary members by name | ✅ |
| Split equally | ✅ |
| Split by percentage | ✅ |
| Split by custom amounts | ✅ |
| Split by shares / ratio (e.g. 2:1:1) | ✅ |
| Real-time per-person breakdown | ✅ |
| WhatsApp share of result | ✅ |

---

## Adding Expenses

| Feature | Status |
|---------|--------|
| Add expense: title, amount, date, paid by | ✅ |
| Multiple payers on a single expense | ✅ |
| Attach bill photo / receipt | ✅ |
| Manual item entry with individual prices | ✅ |
| Assign items to specific people | ✅ |
| GST slab selection per item (0% / 5% / 12% / 18%) | ✅ |
| GST split proportionally to assigned people | ✅ |
| Add notes / description | ✅ |
| Swipe-to-delete expenses | ✅ |
| Recurring expenses (rent, subscriptions) | ⬜ |

---

## Split Modes

| Feature | Status |
|---------|--------|
| Split equally among all or selected members | ✅ |
| Split unequally by exact amount | ✅ |
| Split unequally by percentage | ✅ |
| Split unequally by shares | ✅ |
| Item-level split (auto-calculated from assignments) | ✅ |
| **Just me** — full item to one person only | ✅ |
| **Split all** — equal share among all group members | ✅ |
| **Choose people** — equal share among a custom subset | ✅ |
| Per-item avatar picker (tap to add / remove) | ✅ |
| Real-time summary as split modes change | ✅ |
| Rounding remainders go to the bill payer | ✅ |

---

## Bill Scanning (OCR)

| Feature | Status |
|---------|--------|
| Camera screen with guide overlay | ✅ |
| Mindee API — cloud OCR for receipt items + prices | ✅ |
| Edit / correct any misread items after scan | ✅ |
| OCR result flows directly into ItemSplitScreen | ✅ |
| Google ML Kit on-device fallback | ⬜ |
| Gmail bill import (Swiggy / Zomato / Blinkit) | ⬜ |
| Share extension — import bill from any app | ⬜ |
| SMS auto-detect (Android) | ⬜ |

---

## Balance & Settlement

| Feature | Status |
|---------|--------|
| View who owes whom in a group | ✅ |
| Debt simplification (minimum transactions algorithm) | ✅ |
| Settle via UPI deep link (GPay / PhonePe / Paytm) | ✅ |
| Mark as paid manually (cash payments) | ✅ |
| Partial settlement support | ✅ |
| WhatsApp share of settlement summary | ✅ |
| Venmo deep link (USA) | ⬜ |
| PayPal deep link (global) | ⬜ |
| Revolut link (Europe / UK) | ⬜ |
| PayNow link (Singapore) | ⬜ |

---

## Activity & Notifications

| Feature | Status |
|---------|--------|
| Activity feed: who added what, who settled | ✅ |
| Aggregated feed across all groups | ✅ |
| Push notification when expense added to your group | ✅ |
| Push notification when someone settles with you | 🚧 (Cloud Function not yet added) |
| Comment on individual expenses | ⬜ |

---

## Multi-Currency (V2)

| Feature | Status |
|---------|--------|
| Multi-currency groups (INR, USD, GBP, AED, SGD) | ⬜ |
| Live exchange rates (daily auto-fetch) | ⬜ |
| Currency per expense with auto-conversion | ⬜ |

---

## Analytics & Insights (V2)

| Feature | Status |
|---------|--------|
| Spending analytics: by category, per person, over time | ⬜ |
| Monthly summaries with charts | ⬜ |
| Spending limits with alerts at 80% / 100% | ⬜ |
| Most expensive outings leaderboard | ⬜ |

---

## Data & History (V2)

| Feature | Status |
|---------|--------|
| Edit history per expense (author + timestamp) | ⬜ |
| Restore deleted expense or group (30-day window) | ⬜ |
| CSV / PDF export of group expenses | ⬜ |

---

## UI & Polish

| Feature | Status |
|---------|--------|
| Loading skeleton states on all lists | ✅ |
| Error states with retry buttons | ✅ |
| Empty states with illustrations and CTAs | ✅ |
| Global error boundary | ✅ |
| Network status detection + offline banner | ✅ |
| Firebase offline persistence | ✅ |
| Accessibility labels on all interactive elements | ✅ |
| Haptic feedback on key interactions | ⬜ |
| Animations (bottom sheets, pill transitions, count-up) | ⬜ |
| Dark mode | ⬜ |
| Toast notifications (success / error) | ⬜ |
| Pull-to-refresh on all lists | ⬜ |
| Home screen widget (Android) | ⬜ |

---

## Monetization

| Feature | Status |
|---------|--------|
| Free tier: up to 3 groups, 5 OCR scans/month | ✅ (store logic) |
| Upgrade prompts at group and scan limits | ⬜ |
| Premium plan screen (₹99/month · ₹699/year) | ⬜ |
| Google Play Billing / RevenueCat integration | ⬜ |
| Restore purchases | ⬜ |

---

## Platform

| Feature | Status |
|---------|--------|
| Android (React Native + Expo) | ✅ |
| iOS (EAS Build) | ⬜ |
| Offline mode (add expenses without internet, sync on reconnect) | ⬜ |
