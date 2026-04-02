# Bill Splitting App — UI/UX Specification

## Overview
SplitSmart — a mobile bill-splitting app built with React Native + Expo (TypeScript). Clean, modern, light-mode design with a green-and-white color palette, rounded UI elements, card-based layouts, and friendly typography. Android-first, targeting Indian users with UPI, GST, and OCR support.

### Tech Stack
- React Native + Expo (managed workflow with dev client)
- NativeWind (Tailwind for RN) + React Native Paper
- React Navigation v6 (bottom tabs + native stack)
- Zustand state management

### Current Screen Inventory (22 screens)
- **Auth:** LoginScreen, OtpScreen, ProfileSetupScreen
- **Home:** HomeScreen (main landing), QuickSplitScreen (standalone split calculator)
- **Groups:** CreateGroupScreen, GroupDashboardScreen, GroupSettingsScreen, AddMembersScreen
- **Expenses:** AddExpenseScreen, AddItemsScreen, ItemSplitScreen, GstScreen, SplitPreviewScreen, ExpenseDetailScreen
- **Settlement:** BalancesScreen, SettleScreen
- **Scan:** CameraScreen, ScanResultScreen
- **Activity:** ActivityFeedScreen
- **Profile:** ProfileScreen, EditProfileScreen

### Navigation Structure
- RootNavigator: Auth → Main
- MainTabs (3 tabs): HomeTab (GroupStack), ActivityTab, ProfileTab
- GroupStack: Home → QuickSplit / GroupDashboard → Expenses → Settlements

---

## 1. Design System

### 1.1 Color Palette
```
Primary Green:        #1B7A4A (buttons, active tabs, accents, icons)
Primary Green Dark:   #145C38 (pressed/hover states)
Primary Green Light:  #E8F5EE (light green backgrounds, badges, chips)
Background:           #FFFFFF (main screen background)
Surface/Card:         #FFFFFF (cards with subtle shadow)
Surface Secondary:    #F5F5F5 (input field backgrounds, section backgrounds)
Text Primary:         #1A1A1A (headings, body text)
Text Secondary:       #6B7280 (subtitles, placeholders, helper text)
Text Tertiary:        #9CA3AF (disabled text, timestamps)
Border/Divider:       #E5E7EB (input borders, card borders, dividers)
Error/Red:            #DC2626 (validation errors, delete actions)
Success Green:        #16A34A (success states, confirmations)
White:                #FFFFFF (button text on green, card backgrounds)
```

### 1.2 Typography
```
Font Family:
  - iOS: SF Pro Display (headings), SF Pro Text (body)
  - Android: Google Sans / Roboto

Sizes:
  - App Title / Splash:     28sp/pt, Bold
  - Screen Title:           24sp/pt, Bold
  - Section Heading:        18sp/pt, SemiBold
  - Card Title:             16sp/pt, SemiBold
  - Body Text:              14sp/pt, Regular
  - Caption / Helper:       12sp/pt, Regular
  - Button Text:            16sp/pt, SemiBold
  - Tab Label:              12sp/pt, Medium
  - Price / Amount:         20sp/pt, Bold (for totals), 16sp/pt SemiBold (for line items)
```

### 1.3 Spacing & Layout
```
Screen Padding:           horizontal 20dp/pt
Card Padding:             16dp/pt all sides
Card Corner Radius:       16dp/pt
Button Corner Radius:     28dp/pt (fully rounded pill shape)
Input Corner Radius:      12dp/pt
Card Elevation/Shadow:    0dp 2dp 8dp rgba(0,0,0,0.08)
Section Spacing:          24dp/pt vertical gap between sections
Item Spacing (in lists):  12dp/pt vertical gap between cards
Icon Size:                24dp/pt (navigation), 20dp/pt (inline)
Bottom Nav Height:        64dp/pt
Status Bar:               Transparent with dark icons
```

### 1.4 Component Library

#### Primary Button (full width)
- Background: #1B7A4A, height 52dp/pt, corner radius 28dp/pt
- Text: White, 16sp/pt SemiBold, centered
- Pressed: #145C38
- Disabled: opacity 0.5
- Example: "Split Bill", "Register", "Continue"

#### Secondary/Outline Button
- Background: transparent, border 1.5dp #1B7A4A
- Text: #1B7A4A, 16sp/pt SemiBold
- Corner radius: 28dp/pt

#### Small Action Button (e.g., "Order Now" in cards)
- Background: #1B7A4A, height 36dp/pt, corner radius 18dp/pt, horizontal padding 16dp
- Text: White, 12sp/pt SemiBold

#### Text Input Field
- Background: #F5F5F5, height 50dp/pt, corner radius 12dp/pt
- No visible border in default state; 1.5dp #1B7A4A border on focus
- Label above field: 12sp/pt Medium #6B7280
- Placeholder: 14sp/pt Regular #9CA3AF
- Input text: 14sp/pt Regular #1A1A1A
- Right-side icon for password toggle (eye icon)

#### Card Component
- Background: #FFFFFF
- Corner radius: 16dp/pt
- Shadow: 0 2dp 8dp rgba(0,0,0,0.08)
- Padding: 16dp/pt
- Used for: bill items, friend cards, split summaries

#### Horizontal Category Tabs (scrollable)
- Container: horizontal scroll row
- Active tab: text #1B7A4A, underline 2dp #1B7A4A (or green pill background)
- Inactive tab: text #6B7280, no underline
- Tab text: 14sp/pt Medium
- Tab spacing: 24dp/pt horizontal gap
- Examples: "All", "Featured", "Top of Week", "Recent", "Settled"

#### Bottom Navigation Bar
- Background: #FFFFFF, top border 1dp #E5E7EB
- 4-5 items evenly spaced
- Active: icon + label in #1B7A4A
- Inactive: icon + label in #9CA3AF
- Icon: 24dp/pt, label: 10sp/pt Medium
- Tabs for bill-split app: Home, Bills, Groups, Activity, Profile

#### Checkbox / Selection
- Circular checkbox with green (#1B7A4A) fill and white checkmark when selected
- Unselected: gray border circle
- 22dp/pt diameter
- Label to right: 14sp/pt Regular

#### Badge / Chip
- Background: #E8F5EE, corner radius 12dp/pt
- Text: #1B7A4A, 12sp/pt Medium
- Padding: 6dp vertical, 12dp horizontal
- Used for: status indicators ("Paid", "Pending"), tags

#### Avatar
- Circular, 40dp/pt (list), 48dp/pt (detail), 80dp/pt (profile)
- Border: 2dp #E8F5EE
- Fallback: green background with white initials, 16sp/pt Bold

#### Price Display
- Large total: 28sp/pt Bold #1A1A1A
- Currency symbol slightly smaller or same line
- Per-person amount: 16sp/pt SemiBold #1B7A4A
- Strikethrough for discounts: #9CA3AF with line-through

---

## 2. Screen-by-Screen Specification

### 2.1 Splash Screen
- Full green (#1B7A4A) background
- Centered app logo/icon: a bowl or receipt icon, white, ~80dp/pt
- App name below logo: "SplitEasy" (or your name), 28sp/pt Bold White
- Tagline below: "Split bills effortlessly", 14sp/pt Regular White, opacity 0.8
- Auto-navigate to onboarding after 2 seconds

### 2.2 Onboarding (2-3 swipeable screens)
- White background
- Top 50%: circular or rounded-rect image container (corner radius 20dp), showing an illustration
- Dot indicator below image: active dot = #1B7A4A (8dp), inactive = #E5E7EB (8dp)
- Heading: 24sp/pt Bold #1A1A1A, centered
- Subheading: 14sp/pt Regular #6B7280, centered, max 2 lines
- Bottom: Primary button "Continue" / "Get Started"
- Bottom text link: "Sign in" in #1B7A4A, 14sp/pt Medium

**Screens:**
1. "Split any bill instantly" — "Easily divide expenses with friends, family, or roommates."
2. "Track who owes what" — "Keep a clear record of all shared expenses and settlements."
3. "Settle up fast" — "Send payment reminders and mark debts as paid with one tap."

### 2.3 Login Screen
- White background
- Back arrow top-left: 24dp/pt #1A1A1A
- Heading: "Welcome Back 👋", 24sp/pt Bold, left-aligned
- Subtitle: "Sign in to your account", 14sp/pt Regular #6B7280
- 28dp gap
- Label "Email" → Text input field
- Label "Password" → Text input field with eye toggle
- Right-aligned link below password: "Forgot Password?" #1B7A4A 12sp/pt Medium
- 24dp gap
- Primary button: "Login"
- 16dp gap
- Centered text: "Don't have an account? **Sign Up**" (Sign Up in #1B7A4A bold)
- Divider line with centered "Or with" text
- Social buttons: outlined, rounded (28dp radius), height 48dp, full width
  - Google: Google icon left + "Sign in with Google"
  - Apple: Apple icon left + "Sign in with Apple"

### 2.4 Sign Up Screen
- White background, back arrow top-left
- Heading: "Sign Up", 24sp/pt Bold
- Subtitle: "Create account and start splitting bills", 14sp/pt #6B7280
- Fields: Name, Email, Password (each with label above)
- Primary button: "Register"
- Bottom text: "Have an account? **Sign In**"
- Fine print at very bottom: "By clicking Register, you agree to our **Terms and Data Policy**" (links in #1B7A4A), 12sp/pt #9CA3AF

### 2.5 Verification Code Screen
- Back arrow, heading: "Verification Email", 24sp/pt Bold
- Subtitle: "Please enter the code we just sent to email [email]", 14sp/pt #6B7280
- 4-digit code input: 4 individual square boxes, 52dp/pt each, corner radius 12dp, border #E5E7EB, focused border #1B7A4A
- Entered digit: 24sp/pt Bold centered
- Below: "If you didn't receive a code? **Resend**"
- Primary button: "Continue"
- Numeric keypad below (native or custom): grid of 1-9, dot, 0, backspace

### 2.6 Forgot Password Screen
- Back arrow, heading: "Forgot Password", 24sp/pt Bold
- Subtitle: "Select which contact details should we use to reset your password", 14sp/pt #6B7280
- Two selectable option cards (stacked vertically, 12dp gap):
  - Each: white card, 16dp padding, 16dp corner radius, border #E5E7EB
  - Left icon (circle background #E8F5EE, 40dp): email icon or phone icon in #1B7A4A
  - Title: "Email" / "Phone Number", 16sp/pt SemiBold
  - Subtitle: "Send to your email" / "Send to your phone number", 12sp/pt #6B7280
  - Selected card: border #1B7A4A 1.5dp
- Primary button: "Continue"

### 2.7 Success / Congratulations Screen
- Centered layout, white background
- Large illustration or checkmark icon in green circle (80dp/pt)
- Heading: "Congratulations!", 24sp/pt Bold
- Subtitle: "Your account is complete. Start splitting bills with friends!", 14sp/pt #6B7280, centered
- Primary button: "Get Started"

### 2.8 Home Screen
- **Top Bar:** "Home" left-aligned 24sp/pt Bold, right side: notification bell icon (24dp, #1A1A1A) with optional red dot badge
- **Search Bar:** Full width, #F5F5F5 background, 44dp height, 22dp corner radius, search icon left, placeholder "Search bills, friends..."
- **Delivery-style address bar (repurposed as balance banner):**
  - Green light background (#E8F5EE), 12dp corner radius, 12dp padding
  - Left: "Your Balance" label 12sp/pt #6B7280
  - Amount: "$124.50 owed to you" 16sp/pt SemiBold #1B7A4A
  - Right chevron to view details
- **Promo/Feature Card (optional banner):**
  - Rounded card with green gradient or green background
  - Left: text area — title "Quick Split" 18sp/pt Bold White, subtitle "Discount 20%" or "Split a bill now", small action button "Split Now" (white bg, green text)
  - Right: decorative illustration or icon
- **Section: "Recent Bills"**
  - Section heading: "Recent Bills" 18sp/pt SemiBold, right side "See All" link in #1B7A4A 14sp/pt
  - Horizontal scrollable row of cards (width 150dp, height 200dp):
    - Top: square image/icon area (receipt icon or photo), corner radius 12dp
    - Below image: bill name "Dinner at Mario's" 14sp/pt SemiBold, truncated 1 line
    - Price: "$45.00" 14sp/pt #1B7A4A
- **Section: "Top Groups"**
  - Same section heading style
  - Horizontal scrollable row of cards:
    - Top: circular group avatar (40dp) or stacked avatars
    - Name: "Roommates", 14sp/pt SemiBold
    - Subtitle: "$234.00 total" 12sp/pt #6B7280
- **Bottom Navigation Bar:** Home (active), Bills, Groups, Activity, Profile

### 2.9 Bills List Screen (Menu equivalent)
- Top bar: "Bills" 24sp/pt Bold, right: notification bell
- Subtitle: "Your Bills" 14sp/pt #6B7280
- Search bar (same as home)
- **Horizontal filter tabs (scrollable):** "All", "Pending", "Settled", "You Owe", "Owed to You"
  - Active: green text + underline
  - Inactive: gray text
- **Bill cards (vertical list, 12dp gap):**
  - Card layout: horizontal, 16dp padding, 16dp corner radius
  - Left: square thumbnail/icon (60dp, 12dp radius) — receipt icon, restaurant icon, or category color
  - Center: bill name "Grocery Run" 16sp/pt SemiBold, subtitle "3 people · Mar 15" 12sp/pt #6B7280
  - Right: amount "$27.12" 16sp/pt Bold top, status badge below ("Pending" in yellow chip or "Settled" in green chip)

### 2.10 Bill Detail Screen (Item Detail equivalent)
- **Header area:**
  - Back arrow top-left, share icon top-right, heart/bookmark replaced with edit icon
  - Green banner or image area at top (200dp height, full width, rounded bottom corners 24dp)
  - Category icon centered in banner (white, 48dp)
  - Or: photo of receipt if available
- **Below banner (overlapping card style, -20dp margin top):**
  - White card, 20dp padding, 20dp top corner radius
  - Bill name: "Dinner at Sushi Place" 22sp/pt Bold
  - Subtitle: "Japanese food · Mar 22, 2025" 14sp/pt #6B7280
  - Row: people icon + "4 people" | calendar icon + "Mar 22" | amount: "$39.99" 20sp/pt Bold #1B7A4A
- **Section: "Items"**
  - List of line items, each row:
    - Checkbox (green circle) on left
    - Item name "Teriyaki" 14sp/pt Regular
    - Price right-aligned "$0" or "$8.50"
- **Section: "Split Between"**
  - Horizontal row of avatars (40dp circular) with names below
  - Each shows their share amount
- **Section: "Add a Topping?" / "Add Items"**
  - Similar checkbox list for optional additions
- **Bottom sticky bar:**
  - Total amount prominent: "Add to Cart ($41.99)" repurposed as "Confirm Split ($41.99)"
  - Primary button full width, height 52dp

### 2.11 Groups Screen
- Similar layout to Bills list
- Section heading: "Your Groups"
- Cards: group avatar (stacked circular photos), group name, member count, total balance
- FAB (floating action button): "+" green circle bottom-right, 56dp, for creating new group

### 2.12 Location / Address Screen (repurposed as Payment Method)
- Back arrow, heading: "Payment Details" or "Delivery Address" if keeping food theme
- Map placeholder or illustration at top (200dp height, 16dp corner radius)
- **Detail section:**
  - Label: "Detail Address" → "Payment Method"
  - Card with icon + address/method text + "Change" link in #1B7A4A
- **Save As section:**
  - Horizontal chips: "Home", "Office", "Others" → or "Venmo", "Cash", "PayPal"
  - Chip style: pill shape, active = green fill + white text, inactive = gray border + gray text
- Primary button: "Confirmation"

### 2.13 Cart Screen (repurposed as "My Split" / "Settlement Summary")
- Heading: "My Cart" → "My Split"
- **Delivery info banner:** green light background card
  - "Split with Group" or "Settlement to [Name]"
  - Address/detail line, edit icon right
- **Section: "Your Items" → "Your Share (3)"**
  - List of items, each row:
    - Left: small square image/icon (50dp, 8dp radius)
    - Center: item name 14sp/pt SemiBold, quantity/details below 12sp/pt #6B7280
    - Right: quantity stepper (– [count] +) and price
    - Stepper: circular buttons 28dp, #E8F5EE background, green text
- **Bottom sticky section:**
  - Subtotal, tax, tip rows (14sp/pt, between #6B7280 label and #1A1A1A amount)
  - Divider
  - Total: 18sp/pt Bold
  - Primary button: "Place Order" → "Settle Up"

### 2.14 Profile Screen
- Top: large avatar centered (80dp), name 20sp/pt Bold, email 14sp/pt #6B7280
- Settings list: vertically stacked rows
  - Each: left icon (20dp #6B7280), label 16sp/pt Regular, right chevron
  - Rows: "Edit Profile", "Payment Methods", "Notification Settings", "Privacy", "Help & Support", "Log Out" (red text for logout)
- Divider between groups of settings

---

## 3. Animations & Transitions

- **Screen transitions:** slide-in from right (push), slide-out to right (pop)
- **Bottom sheet modals:** slide up with dimmed backdrop
- **Button press:** scale down to 0.96 with 100ms ease, background darken
- **Card press:** slight elevation increase or scale to 1.02
- **Tab switch:** underline slides horizontally with 200ms ease
- **List items:** subtle fade-in stagger on screen load (50ms delay per item)
- **FAB:** scale-in with spring animation on screen appear
- **Success screen:** checkmark draws in with stroke animation

---

## 4. Iconography

Use a consistent outlined icon set (Lucide, Feather, or SF Symbols for iOS / Material Symbols for Android):
- Home: house outline
- Bills: receipt outline
- Groups: users outline
- Activity: bell or clock outline
- Profile: person circle outline
- Search: magnifying glass
- Back: left chevron
- Edit: pencil
- Delete: trash
- Add: plus
- Share: share/export
- Settings: gear
- Payment: credit card
- Checkmark: circle-check (filled green)
- Eye/eye-off: password toggle
- Chevron right: list disclosure

All icons: 1.5dp stroke, rounded caps and joins.

---

## 5. React Native Implementation Notes

### Styling
- Use `StyleSheet.create()` for all styles (not inline objects)
- Colors from `src/styles/colors.ts`, typography from `src/styles/typography.ts`
- Spacing from `src/styles/spacing.ts`
- Use `react-native-safe-area-context` for safe area insets
- Use `@expo/vector-icons` (MaterialCommunityIcons / Ionicons) for icons

### Components
- Buttons: `Pressable` with custom styles (pill shape, 28 border radius)
- Cards: `View` with shadow + borderRadius 16
- Inputs: `TextInput` with `#F5F5F5` background, 12 border radius
- Bottom tabs: React Navigation `createBottomTabNavigator` with custom styling
- FAB: `react-native-paper` FAB component

### Platform Differences
- iOS: `KeyboardAvoidingView` behavior="padding"
- Android: Status bar handled via `expo-status-bar`
- Both: `SafeAreaView` from `react-native-safe-area-context`

---

## 6. Accessibility

- Minimum touch target: 44dp/pt × 44dp/pt
- Color contrast ratio ≥ 4.5:1 for text on backgrounds
- All icons have content descriptions
- Support Dynamic Type (iOS) / font scaling (Android)
- Screen reader labels on all interactive elements
- Semantic headings marked properly

---

## 7. Dark Mode (Future)

When implementing dark mode, swap:
```
Background:        #121212
Surface/Card:      #1E1E1E
Text Primary:      #F5F5F5
Text Secondary:    #A0A0A0
Border:            #2A2A2A
Input Background:  #2A2A2A
Primary Green:     #22C55E (slightly brighter for contrast)
```

---

## 8. File Structure (Current)

```
src/
├── theme/               # colors.ts, typography.ts, spacing.ts
├── components/
│   ├── ui/              # Button, Input, Avatar, Card (reusable)
│   ├── expense/         # ItemRow, SplitModePill, AvatarPicker, SplitSummary
│   ├── group/           # GroupCard, MemberList, BalanceCard
│   └── settlement/      # DebtCard, UpiButton
├── screens/
│   ├── auth/            # LoginScreen, OtpScreen, ProfileSetupScreen
│   ├── home/            # HomeScreen, QuickSplitScreen
│   ├── group/           # CreateGroupScreen, GroupDashboardScreen, GroupSettingsScreen, AddMembersScreen
│   ├── expense/         # AddExpenseScreen, AddItemsScreen, ItemSplitScreen, GstScreen, SplitPreviewScreen, ExpenseDetailScreen
│   ├── settlement/      # BalancesScreen, SettleScreen
│   ├── scan/            # CameraScreen, ScanResultScreen
│   ├── activity/        # ActivityFeedScreen
│   └── profile/         # ProfileScreen, EditProfileScreen
├── navigation/          # RootNavigator, AuthStack, MainTabs, GroupStack
├── stores/              # Zustand: authStore, groupStore, expenseStore, settlementStore
├── services/            # Firebase, OCR, notifications, UPI
├── utils/               # splitCalculator, quickSplitCalculator, debtSimplifier, gstCalculator
└── types/               # User, Group, Expense, Navigation types
```

---

## Summary of Key Design Rules

1. **Green (#1B7A4A) is the only accent color** — used for all buttons, active states, links, and highlights.
2. **All buttons are pill-shaped** (28dp radius) — never square or slightly rounded.
3. **Cards always have 16dp radius and subtle shadow** — no hard borders on cards.
4. **Input fields use gray background (#F5F5F5)** — not bordered in default state.
5. **Spacing is generous** — 20dp screen padding, 24dp between sections, 12dp between list items.
6. **Typography hierarchy is strict** — Bold for headings, SemiBold for card titles, Regular for body.
7. **Bottom nav uses 5 tabs max** with icon + label, active tab in green.
8. **Every screen has a clear heading** — large, bold, top-left aligned.
9. **Status badges use chips** — green for settled, yellow/orange for pending.
10. **Horizontal scrolling** for featured/recent sections, vertical scrolling for full lists.
