# SplitSmart — Product Requirements Document
**Smart Bill Splitter** | Version 1.0 | March 2025 | Confidential

---

## Table of Contents
1. [Cost for Developer (Solo Build)](#1-cost-for-developer-solo-build)
2. [Tech Stack](#2-tech-stack)
3. [Features](#3-features)
4. [User Flow](#4-user-flow)
5. [Monetization Strategy](#5-monetization-strategy)
6. [Competitor Analysis](#6-competitor-analysis)
7. [Security & Vulnerabilities](#7-security--vulnerabilities)
- [Appendix: Key Decisions](#appendix-key-decisions)

---

## 1. Cost for Developer (Solo Build)

As the sole developer building this app, your actual out-of-pocket cost is minimal.

### 1.1 One-Time Setup Costs

| Item | Cost (₹) | Notes |
|------|-----------|-------|
| Google Play Store Registration | ₹2,100 | One-time lifetime fee |
| Domain Name (.com) | ₹900 – ₹1,200 | Annual renewal ~₹900/year after |
| Apple App Store (optional, skip for MVP) | ₹8,400/year | Skip until app is validated |

**Minimum launch cost (Android only): ₹3,000 – ₹3,300**

### 1.2 Monthly Running Costs

| Service | Free Tier | Paid (at scale) | Notes |
|---------|-----------|-----------------|-------|
| Firebase Auth | Free | Free | Google Sign-In, phone OTP |
| Firestore Database | Free up to 1GB | ~₹1,500–₹4,000 | Scales with users |
| Firebase Storage | 5GB free | ~₹500–₹2,000 | Bill photos / receipts |
| Expo (React Native) | Free | Free | Build & OTA updates |
| Vercel / Netlify (website) | Free | Free–₹800 | Marketing website |
| Mindee OCR API (bill scan) | 250 pages/month free | ₹1.25–₹2/page | Receipt scanning |
| Expo Push Notifications | Free | Free | Group activity alerts |
| Razorpay (if future payments) | Free setup | 2% per txn | Not needed for MVP |

**Monthly cost to start: ₹0/month** (until you cross Firebase free tier — roughly 500–1,000 active users)

### 1.3 Total Cost Summary

| Phase | Total Cost | Timeline |
|-------|-----------|----------|
| MVP Launch (Android) | ₹3,000 – ₹5,000 one-time | Month 1–2 |
| Running cost (0–1K users) | ₹0/month | Ongoing |
| Running cost (1K–10K users) | ₹1,000–₹3,000/month | After growth |
| Add iOS (Apple Dev Account) | +₹8,400/year | After validation |
| Scale (10K+ users) | ₹3,000–₹15,000/month | Based on usage |

---

## 2. Tech Stack

Chosen for maximum efficiency as a solo developer using existing JavaScript / TypeScript and Java / Kotlin knowledge.

### 2.1 Core Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| Mobile App | React Native + Expo | You know JS/TS — no new language, ships Android + iOS |
| Language | TypeScript | Type safety, less bugs, reusable across app + website |
| Navigation | React Navigation v6 | Industry standard, well documented |
| State Management | Zustand | Lightweight, no boilerplate vs Redux |
| UI Components | NativeWind + React Native Paper | Tailwind for RN + pre-built components |
| Website | Next.js + Vercel | Free hosting, same TS codebase logic reuse |

### 2.2 Backend & Services

| Service | Technology | Purpose |
|---------|-----------|---------|
| Authentication | Firebase Auth | Google Sign-In, phone number OTP |
| Database | Firestore (Firebase) | Real-time sync across group members |
| File Storage | Firebase Storage | Bill images / receipt photos |
| Push Notifications | Expo + FCM | Group activity, payment reminders |
| Bill OCR Scanning | Mindee API (primary) | Receipt-specific OCR, returns structured JSON |
| Bill OCR Fallback | Google ML Kit | On-device, free, less accurate |
| Payments | UPI Deep Link (expo-linking) | Opens GPay/PhonePe with amount pre-filled |
| Analytics | Firebase Analytics | User behaviour tracking, free |
| Crash Reporting | Firebase Crashlytics | Real-time crash logs, free |

### 2.3 Development Tools

| Tool | Purpose |
|------|---------|
| Expo CLI | Project scaffolding, builds, OTA updates |
| EAS Build (Expo) | Cloud build for APK / AAB — no Mac needed for iOS build |
| VS Code | Primary IDE |
| Postman | API testing (Mindee, Firebase) |
| Figma (free) | UI mockups before building |
| GitHub | Version control |
| Firebase Emulator | Local testing without touching production DB |

---

## 3. Features

### 3.1 MVP Features (Launch)

These features must be built before the first Play Store release.

#### 3.1.1 Authentication
- Google Sign-In via Firebase Auth
- Phone number OTP login (for users without Google)
- User profile: name, photo, UPI ID
- Edit / update UPI ID anytime

#### 3.1.2 Groups
- Create a group with name and cover photo
- Add members via phone number or Google contacts
- View all members and their current balances inside the group
- Multiple groups simultaneously (friends, family, trip, flat)
- Leave or archive a group

#### 3.1.3 Adding Expenses
- Add expense with: title, total amount, date, paid by (who paid)
- Multiple payers on a single expense (e.g. Raj paid ₹300, Priya paid ₹200)
- Attach a photo of the bill / receipt
- Add notes or description
- Manual item entry: list items with individual prices
- Assign items to specific people (I had biryani, you had pizza)
- GST slab selection per item: 0% / 5% / 12% / 18%
- Tax calculated and split proportionally based on each person's items

#### 3.1.4 Split Options
- Split equally among all or selected members
- Split unequally: by exact amount, percentage, or shares
- Item-level split: auto-calculated from item assignments
- Split only among selected group members (not entire group)

#### 3.1.5 Mixed Item-Level Split (Per Item Control)

The most realistic restaurant scenario — a single bill where different items are consumed differently. Each item on the bill can independently have one of three split modes:

| Split Mode | When to Use | How It Works | Example |
|-----------|-------------|--------------|---------|
| Just me (solo) | Item ordered and consumed by one person only | Full item price attributed to that person — nobody else pays anything | Raj orders a Farmhouse Pizza — ₹349 goes entirely to Raj |
| Split all | Item shared equally among every member in the group | Price divided equally across all group members | Garlic bread shared by all 4 — ₹149 ÷ 4 = ₹37.25 each |
| Choose people (custom) | Item shared only between a specific subset of the group | Price divided equally among selected members only — others pay nothing | Chicken wings eaten by Raj + Sam only — ₹299 ÷ 2 = ₹149.50 each |

**Key behaviours for mixed split:**
- Every item on the bill defaults to *Split all* on load — user only changes what needs changing
- Custom split shows avatar picker — tap to add or remove people per item
- Minimum 1 person must remain selected in custom mode — cannot deselect everyone
- Solo mode pre-selects the person who paid for the overall bill as default
- Summary panel updates in real-time as user changes split modes
- GST per item is attributed proportionally to the people assigned to that item
- Rounding remainders (e.g. ₹100 ÷ 3 = ₹33.33...) are absorbed by the first assigned person

**Data model for each item in Firestore:**

| Field | Type | Values | Description |
|-------|------|--------|-------------|
| name | string | any | Item name from bill or manual entry |
| price | number | positive float | Item price before GST |
| splitType | string | solo / all / custom | Which split mode is active for this item |
| assignedTo | array of uid | 1 to N member uids | Always stored as array — even solo has one uid |
| gstRate | number | 0 / 5 / 12 / 18 | GST percentage applied to this item |
| gstAmount | number | computed | price × gstRate ÷ 100 |

**Pre-computed splits map (stored on expense document for fast reads):**

| Field | Type | Description |
|-------|------|-------------|
| splits | map of uid → amount | Final amount each person owes — pre-calculated at save time — never recalculated on read |
| totalAmount | number | Sum of all item prices including GST |
| paidBy | uid or map | Single uid if one person paid, or map of uid → amount if multiple payers |

#### 3.1.6 Edge Cases — Mixed Split

| Scenario | Behaviour |
|----------|-----------|
| Item price edited after assignment | All splits for that item recalculated automatically — summary updates in real-time |
| Person removed from group after expense saved | Their name and amount preserved — shown as 'former member' in history |
| All people deselected in custom mode | Not allowed — app prevents deselecting the last person |
| Total after rounding does not match bill total | Remainder added to the person who paid the bill |
| Tax on a solo item | Full GST attributed to that person only |
| Tax on a split all item | GST divided equally among all group members |
| Tax on a custom item | GST divided among the selected people for that item only |
| Item scanned via OCR but split mode wrong | User can tap any item and change its split mode before confirming |

#### 3.1.7 Balance & Settlement
- View who owes whom across all expenses in a group
- Debt simplification: app reduces multiple transactions to minimum payments needed
- Settle via UPI deep link — opens GPay / PhonePe / Paytm with amount pre-filled
- Mark as paid manually (for cash payments)
- Partial settlement support
- Record cash payments

#### 3.1.8 Bill Scanning (OCR)
- Take photo of bill using device camera
- Mindee API extracts items and prices automatically
- User can edit / correct any misread items
- Falls back to Google ML Kit (on-device) if API unavailable
- Manual item entry always available as fallback

#### 3.1.9 Activity & Notifications
- Activity feed inside each group: who added what, who settled
- Push notification when someone adds an expense to your group
- Push notification when someone settles with you
- Comment on an individual expense

#### 3.1.10 WhatsApp Share
- Share settlement summary via WhatsApp
- Summary includes: who owes whom, amounts, UPI IDs
- One tap to share after every outing

---

### 3.2 V2 Features (Post-Launch)

Grouped by theme for phased development after MVP validation.

#### 3.2.1 Bill Import and Auto-Fetch

| Feature | Description | Method | Priority |
|---------|-------------|--------|----------|
| Gmail Bill Import | Auto-fetch Swiggy/Zomato/Blinkit orders from email confirmations | Official Google OAuth + Gmail API | High |
| Share Extension | Import bill from any app's native share button — works on Android + iOS | React Native Share Intent | High |
| SMS Auto-detect | Read UPI/bank/delivery SMS to pre-fill expense entries (Android only) | Android SMS permission | Medium |

#### 3.2.2 Multi-Currency and International Payments

| Feature | Description | Notes | Priority |
|---------|-------------|-------|----------|
| Multi-currency Groups | Set group currency (INR, USD, GBP, AED, SGD) — members see amounts in preferred currency | Frankfurter API — free | High |
| Live Exchange Rates | Auto-fetch rates daily — show conversion at time of expense | ExchangeRate API free tier | High |
| Currency per Expense | Each expense can be in a different currency — auto-converts to group base currency | Useful for multi-country trips | Medium |
| Venmo Deep Link (USA) | Settle via Venmo for US-based users — pre-fill amount and note | venmo://paycharge deep link | High |
| PayPal Deep Link (Global) | Global fallback for international groups — opens PayPal with amount pre-filled | Official PayPal deep link | High |
| Revolut Link (Europe/UK) | Settle via Revolut for European users | Revolut deep link | Medium |
| PayNow Link (Singapore) | Singapore UPI equivalent — deep link to PayNow | PayNow URL scheme | Medium |

#### 3.2.3 Analytics and Insights

| Feature | Description | Priority |
|---------|-------------|----------|
| Spending Analytics | Charts: spend by category, per person, over time — monthly summaries | High |
| Spending Limits | Set a budget for a trip or group — alert when 80% and 100% exceeded | Medium |
| Most Expensive Outings | Leaderboard of highest-spend events in a group | Low |

#### 3.2.4 Data and History

| Feature | Description | Priority |
|---------|-------------|----------|
| Edit History | See all changes made to an expense with author and timestamp | Medium |
| Restore Deleted | Recover deleted expense or group within 30 days | Medium |
| CSV / PDF Export | Export all group expenses for record keeping or tax purposes | Medium |
| Recurring Expenses | Monthly rent, subscriptions, utilities — auto-add on schedule | High |

#### 3.2.5 Platform and Infrastructure

| Feature | Description | Priority |
|---------|-------------|----------|
| iOS App | Publish to Apple App Store after Android validation — EAS Build handles this | High |
| Offline Mode | Add expenses without internet — sync to Firestore when back online | High |
| Apple Sign-In | Required by Apple App Store rules if Google Sign-In is offered on iOS | High for iOS launch |
| Home Screen Widget | Android widget showing current group balance at a glance | Low |

---

## 4. User Flow

### 4.1 Onboarding Flow

| Step | Screen | Action | Next |
|------|--------|--------|------|
| 1 | Splash Screen | App loads, check auth state | → If logged in: Home. If not: Login |
| 2 | Login Screen | Google Sign-In or Phone OTP | → Profile Setup (first time) or Home |
| 3 | Profile Setup | Enter name, add UPI ID | → Home Screen |

### 4.2 Group Creation Flow

| Step | Screen | Action |
|------|--------|--------|
| 1 | Home Screen | Tap 'Create Group' button |
| 2 | Create Group | Enter group name, add cover photo (optional) |
| 3 | Add Members | Search by phone / contacts, send invite |
| 4 | Group Dashboard | Group created — shows empty balance screen |

### 4.3 Add Expense Flow (Manual)

| Step | Screen | Action |
|------|--------|--------|
| 1 | Group Dashboard | Tap 'Add Expense' |
| 2 | Add Expense Screen | Enter title, total amount, date, who paid |
| 3 | Add Items Screen | Add items manually with prices, assign to people |
| 4 | GST Screen | Select GST slab per item (auto-totals) |
| 5 | Split Preview | Review each person's share before saving |
| 6 | Confirm | Save expense — group balances update in real-time |

### 4.4 Add Expense Flow (Bill Scan)

| Step | Screen | Action |
|------|--------|--------|
| 1 | Add Expense Screen | Tap 'Scan Bill' camera icon |
| 2 | Camera Screen | Take photo of bill |
| 3 | Processing Screen | Mindee API processes image (2–4 seconds) |
| 4 | Review Items Screen | Items and prices loaded — user edits if needed |
| 5 | Assign Items Screen | Each person selects what they consumed |
| 6 | GST Screen | GST slabs auto-applied or user selects per item |
| 7 | Split Preview | Review final amounts per person |
| 8 | Confirm | Save — balances update across all group members |

### 4.5 Mixed Item Split Flow (Most Common Real-World Scenario)

A single restaurant bill where different items were consumed in different combinations.

| Step | Screen | What User Does | What App Does |
|------|--------|----------------|---------------|
| 1 | Item List Screen | Bill items loaded (via OCR or manual entry) | All items default to *Split all* mode — summary shown at bottom |
| 2 | Item List Screen | Sees Farmhouse Pizza — taps 'Just me' | Item attributed entirely to that person — summary updates instantly |
| 3 | Item List Screen | Sees Chicken Wings — taps 'Choose people' | Avatar picker appears below that item — all avatars shown |
| 4 | Avatar Picker | Taps Raj + Sam — deselects Priya + Maya | Chicken Wings ÷ 2 — ₹149.50 each to Raj and Sam — others pay ₹0 |
| 5 | Item List Screen | Sees Garlic Bread — leaves it as *Split all* | ₹149 ÷ 4 — ₹37.25 to each person — no action needed |
| 6 | Item List Screen | Reviews all items and their split modes | Real-time summary at bottom shows each person's running total |
| 7 | GST Screen | Selects GST slab per item or applies bulk | GST added to each item — attributed only to people on that item |
| 8 | Split Preview | Sees final breakdown: Raj ₹612, Priya ₹286... | Rounding remainder auto-assigned to payer |
| 9 | Confirm | Taps Save | Splits map written to Firestore — all members notified |

**Split mode reference — visible on every item row:**

| Pill Label | Color | Meaning | Avatar Picker Shown? |
|-----------|-------|---------|----------------------|
| Just me | Green | Solo — full item to one person only | No |
| Split all | Blue | Equal share among all group members | No |
| Choose people | Amber | Equal share among selected members only | Yes — tap to select / deselect |

### 4.6 Settlement Flow

| Step | Screen | Action |
|------|--------|--------|
| 1 | Group Dashboard | Tap 'Settle Up' |
| 2 | Balances Screen | See simplified list: who owes whom and how much |
| 3 | Settle Screen | Select a debt to settle — shows payee name, UPI ID, amount |
| 4 | UPI Screen | Tap 'Pay via UPI' — opens GPay/PhonePe with pre-filled details |
| 5 | Confirm Screen | User returns to app, taps 'Mark as Paid' |
| 6 | Done | Balance clears — activity feed updated — notification sent to payee |

### 4.7 Full Outing Flow (End-to-End)

This is the primary use case — a group goes out, multiple expenses are added, everyone settles at the end.

| Phase | Who Does It | What Happens |
|-------|-------------|-------------|
| Before Outing | Group admin | Create group, add all friends |
| During Outing — Expense 1 | Person who paid | Scan restaurant bill → items loaded → mixed split screen → some solo, some split all, wings split between 2 → save |
| During Outing — Expense 2 | Another person | Add petrol cost manually → split equally → save |
| During Outing — Expense 3 | Another person | Add movie tickets → unequal split (some didn't go) → save |
| After Outing | Everyone | Open group → see balances → app suggests minimum payments |
| Settlement | Each person who owes | Tap settle → UPI opens → pay → mark as paid |
| Done | Admin | All balances zero — share WhatsApp summary — archive group |

---

## 5. Monetization Strategy

| Tier | Price | Features |
|------|-------|----------|
| Free | ₹0 | Up to 3 groups, 5 bill scans/month, ads shown |
| Premium | ₹99/month or ₹699/year | Unlimited groups, unlimited scans, no ads, analytics, export |
| Per Scan | ₹2/scan | For free users who need extra bill scans |

---

## 6. Competitor Analysis

### 6.1 Market Overview

| App | Users | Pricing | Strength | Weakness |
|-----|-------|---------|----------|----------|
| Splitwise | 50M+ | Free / ₹149/month | Most polished, widely known | Free tier now limited to 3-4 expenses/day — users actively switching |
| Splitkaro | 500K+ (India) | Free | Zomato/Swiggy auto-fetch, UPI settle | Scraping-based (fragile), no camera OCR, UI complaints, no iOS |
| Tricount | Large | Free | Offline, multi-currency, no sign-up needed | No UPI integration, not India-first |
| Google Pay | Billions | Free | Real in-app UPI transfers | Basic split only — no groups, no item tracking, no history |
| Paytm | 350M+ | Free | Huge Indian user base | Split is one-off only, not a group expense tracker |

### 6.2 Feature Comparison vs Competitors

| Feature | SplitSmart | Splitkaro | Splitwise | Tricount |
|---------|-----------|---------|---------|--------|
| Equal / Unequal split | ✅ | ✅ | ✅ | ✅ |
| Item-level split | ✅ | ✅ | ✅ Pro only | ❌ |
| Camera OCR bill scan | ✅ MVP | ❌ | ✅ Pro only | ❌ |
| Gmail / email bill import | ✅ V2 | ❌ | ❌ | ❌ |
| Zomato / Swiggy auto-fetch | ✅ V2 (Gmail) | ✅ (scraping) | ❌ | ❌ |
| GST-aware splitting | ✅ MVP | ❌ | ❌ | ❌ |
| UPI deep link settle | ✅ MVP | ✅ | ❌ | ❌ |
| Multi-currency | ✅ V2 | ❌ | ✅ Pro | ✅ |
| International payments | ✅ V2 (Venmo/PayPal) | ❌ | ❌ | ❌ |
| WhatsApp share | ✅ MVP | ❌ | ❌ | ❌ |
| QR code add friends | ✅ MVP | ❌ | ❌ | ❌ |
| Offline mode | ✅ V2 | ✅ Premium | ❌ | ✅ |
| iOS support | ✅ V2 | ❌ | ✅ | ✅ |
| Free tier (unlimited use) | ✅ | ✅ | ❌ | ✅ |

### 6.3 Your Unique Advantages
- **Camera OCR** for physical restaurant bills — nobody else does this well in India
- **GST-aware item splitting** — unique to SplitSmart, every Indian bill has GST
- **International payments** via Venmo / PayPal / Revolut — covers NRI and global groups
- **Gmail import** covers ALL food apps (Swiggy, Zomato, Blinkit, Amazon) — more stable than Splitkaro's scraping
- **WhatsApp invite deep link** — viral growth mechanic built in from day one
- **QR code friend adding** — best for in-person group creation

---

## 7. Security & Vulnerabilities

Since SplitSmart handles UPI IDs, phone numbers, financial data, and bill photos, security must be treated as a first-class concern — not an afterthought.

### 7.1 App-Specific Vulnerabilities

| Vulnerability | Attack Scenario | Severity | Fix |
|--------------|----------------|----------|-----|
| Unauthorised expense edit | User sends direct Firestore write to modify another person's expense amount | 🔴 Critical | Firestore rule: only expense creator can update |
| Cross-group data read | Attacker guesses a group ID and reads all expenses, UPI IDs, phone numbers | 🔴 Critical | Firestore rule: only group members can read group data |
| UPI ID harvesting | Misconfigured rules expose all UPI IDs publicly — identity theft risk | 🔴 Critical | UPI ID visible only to self and shared group members |
| Fake mark as paid | Payer taps Mark as Paid without actually sending money via UPI | 🟠 High | Optional: ask payer to paste GPay transaction ID as proof |
| Invite link abuse | Attacker spams group join requests via WhatsApp invite link | 🟠 High | Invite tokens expire in 7 days, max 50 members, rate limit joins |
| API key exposure | Mindee or other API keys hardcoded in app bundle — readable by anyone who decompiles APK | 🔴 Critical | All third-party API calls go through Firebase Cloud Functions only |
| Firestore open rules | Developer leaves `allow read, write: if true` during testing and ships to production | 🔴 Critical | Write rules before writing app code, test with Firebase Emulator |
| Token in AsyncStorage | Auth token stored in AsyncStorage (unencrypted) — readable on rooted devices | 🟠 High | Use expo-secure-store for all sensitive tokens |
| Bill photo leakage | User's receipt photos readable by anyone who knows the Storage path | 🟠 High | Firebase Storage rules: only uploader and group members can access |
| Session hijack | Long-lived tokens stolen and reused after logout | 🟡 Medium | Firebase handles token rotation automatically — always call signOut() |

### 7.2 Firestore Security Rules (Most Critical)

The single most important security layer in the entire app. These rules must be written and tested before the first production release.

**The #1 Mistake — Never Ship With:**

| Rule | Why It Is Dangerous |
|------|---------------------|
| `allow read, write: if true` | Entire database readable and writable by anyone on the internet — no authentication required |
| `allow read, write: if request.auth != null` | Any logged-in user — including strangers — can read and modify all data in your database |

**Correct Rules for SplitSmart:**

| Collection | Read Rule | Write Rule | Notes |
|-----------|-----------|-----------|-------|
| users/{userId} | Self only OR shared group member | Self only | UPI ID and phone only visible to self + group members |
| groups/{groupId} | Group members only | Admin only for settings, any member to add expenses | memberIds array checked on every read |
| groups/{groupId}/expenses | Group members only | Create: any member. Edit/Delete: creator only | createdBy field checked on update |
| groups/{groupId}/settlements | Group members only | Payer or payee only | Cannot mark someone else's debt as paid |
| invites/{token} | Public read (to join) | Creator only | Always set expiry timestamp, validate server-side |

### 7.3 Authentication Security

| Layer | Implementation | Priority |
|-------|---------------|----------|
| Token storage | expo-secure-store — never AsyncStorage for auth tokens | 🔴 Critical |
| Google Sign-In | Firebase Auth Google provider — battle-tested, no custom implementation | 🔴 Critical |
| Phone OTP | Firebase Auth phone provider — 10,000 free SMS/month | 🔴 Critical |
| Session management | Firebase handles token refresh automatically — always call auth.signOut() on logout | 🟠 High |
| Biometric login | expo-local-authentication — fingerprint / FaceID as optional convenience layer | 🟡 Medium |
| Account linking | Link Google + Phone accounts to prevent duplicates — Firebase linkWithCredential() | 🟠 High |
| MFA (V2) | Firebase Multi-Factor Auth — add as optional extra security for power users | 🟡 Medium |

### 7.4 API & Backend Security

| Risk | Fix | How |
|------|-----|-----|
| Mindee API key in app bundle | Move to Firebase Cloud Function | App calls your Cloud Function → Function calls Mindee → returns items. Key never leaves server. |
| Frankfurter currency API | Safe to call from app directly | No API key required — public data only |
| Firebase config in app | Safe to expose — by design | Firebase API keys are public identifiers — Firestore rules are your real protection |
| Gmail OAuth token | Store in Firebase Auth — never in Firestore | Use Firebase Auth credential linking for Gmail access |
| Environment variables | Use .env file + add to .gitignore | Never commit API keys to GitHub — use Expo EAS Secrets for build-time keys |

### 7.5 Data Privacy

SplitSmart collects highly sensitive personal and financial data. Every data point must have a clear purpose and protection.

| Data | Why Collected | Who Can See It | Protection |
|------|--------------|----------------|-----------|
| Phone number | Primary identity, friend discovery | Self only — hashed version for contact matching | Store SHA-256 hash for lookup, raw number in user's own doc only |
| UPI ID | Settlement via deep link | Self + shared group members only | Never public, scoped to group membership |
| Bill photos | OCR scanning, expense record | Uploader + group members only | Firebase Storage rules, signed URLs with expiry |
| Expense amounts | Core feature | Group members only | Firestore group-scoped rules |
| Contact list | Friend discovery | Never stored on server | Hashed client-side before sending — server cannot reconstruct contacts |
| Gmail data (V2) | Bill import | User only — never shared | Read-only Gmail OAuth scope, process and discard — never store raw emails |
| Device info | Crash reporting, analytics | Developer only via Firebase dashboard | Firebase Crashlytics + Analytics — no PII in events |

### 7.6 Firebase App Check

Firebase App Check with Play Integrity ensures only your genuine app can access your backend — blocking bots, scrapers, and competitors.

| What It Prevents | Without App Check | With App Check |
|-----------------|-------------------|----------------|
| Bot signups | Anyone can create thousands of fake accounts via API | Only verified app installs can authenticate |
| Data scraping | Competitor writes a script to dump your user data | Script is blocked — no valid App Check token |
| Firebase quota abuse | Attacker hammers your Firestore — burns your free tier | Requests without valid token are rejected |
| Fake group joins | Spam your groups via direct API calls | Only real app users can join groups |

> Setup time: approximately 30 minutes. Available free in Firebase Console under App Check. Enable for Authentication, Firestore, and Storage simultaneously.

### 7.7 Security Launch Checklist

| # | Item | Layer | Status at Launch |
|---|------|-------|-----------------|
| 1 | Firestore rules written — deny all by default | Database | 🔴 Must have |
| 2 | Firestore rules — group membership enforced on every collection | Database | 🔴 Must have |
| 3 | Firestore rules tested with Firebase Emulator | Database | 🔴 Must have |
| 4 | Auth tokens stored in expo-secure-store only | Auth | 🔴 Must have |
| 5 | Mindee API key behind Cloud Function — not in app | API | 🔴 Must have |
| 6 | No API keys committed to GitHub — .env + .gitignore | Code | 🔴 Must have |
| 7 | Firebase App Check enabled (Play Integrity) | Backend | 🟠 High |
| 8 | Invite tokens expire after 7 days | Groups | 🟠 High |
| 9 | UPI ID visibility scoped to group members only | Privacy | 🟠 High |
| 10 | Firebase Storage rules — bill photos group-scoped | Storage | 🟠 High |
| 11 | Rate limiting on group joins and expense creation | Backend | 🟠 High |
| 12 | No sensitive data (UPI ID, phone) in console logs | App | 🟠 High |
| 13 | signOut() clears all local state and tokens | Auth | 🟡 Medium |
| 14 | Optional: transaction ID field for payment proof | UX/Trust | 🟡 Medium |
| 15 | Privacy Policy published before Play Store submission | Legal | 🔴 Must have |

### 7.8 Privacy Policy Requirements

Google Play Store requires a Privacy Policy before publishing — especially since SplitSmart collects phone numbers, contacts, and financial data.

| Required Disclosure | What to Say |
|--------------------|-------------|
| Phone number collection | Collected for authentication and friend discovery — never sold or shared with advertisers |
| Contacts access | Read locally to find friends — phone numbers hashed before any server communication — raw contacts never stored |
| UPI ID storage | Stored securely in Firebase — visible only to the user and shared group members |
| Bill photos | Processed by Mindee OCR API for item extraction — stored in Firebase Storage — accessible only by group members |
| Gmail access (V2) | Read-only access to order confirmation emails — processed to extract bill items — raw email content never stored |
| Analytics | Anonymous usage data collected via Firebase Analytics — no personally identifiable information in events |
| Data deletion | Users can delete their account and all associated data from Settings at any time |

---

## Appendix: Key Decisions

| Decision | Choice | Reason |
|----------|--------|--------|
| Framework | React Native + Expo | Existing JS/TS skills, single codebase for Android + iOS |
| Backend | Firebase | Real-time sync, generous free tier, fast setup for solo dev |
| OCR | Mindee API | Receipt-specific, returns structured JSON, 250 free pages/month |
| Indian Payments | UPI Deep Link | No RBI approval needed, works with all UPI apps instantly |
| International Payments V2 | Venmo + PayPal + Revolut deep links | Covers USA, global, Europe — no payment processing license needed |
| Currency Rates | Frankfurter API | Free, no API key needed, reliable ECB data |
| Bill Import V2 | Gmail OAuth + Share Extension | Stable official APIs vs Splitkaro's fragile scraping approach |
| Launch Platform | Android first | Skip Apple fee until app is validated in market |
| Monetization | Freemium | Free tier drives adoption, premium drives revenue |
| Friend Discovery | Contacts sync + QR + WhatsApp + Phone | Covers all scenarios — in-person, remote, new users |
| Token Storage | expo-secure-store | Encrypted storage — never AsyncStorage for sensitive tokens |
| API Key Protection | Firebase Cloud Functions for Mindee | API keys never exposed in app bundle |
| App Integrity | Firebase App Check + Play Integrity | Blocks bots, scrapers, and API abuse on free tier |
| Privacy | SHA-256 hashed phone numbers for contact matching | Server can match contacts without storing raw numbers |

---

*© 2025 SplitSmart. Internal Use Only.*
