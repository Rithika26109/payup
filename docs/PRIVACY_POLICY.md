# SplitSmart Privacy Policy

**Last updated:** April 2026

SplitSmart ("the App") is a bill-splitting mobile application. This privacy policy explains what information we collect, how we use it, and your rights.

## 1. Information We Collect

### Account Information

- **Display name** — chosen by you during profile setup
- **Phone number** — used for OTP authentication; stored as a SHA-256 hash (we do not store your raw phone number)
- **Email address** — optional, collected via Google Sign-In if you choose that method
- **UPI ID** — optional, entered by you to enable direct payments from group members
- **Profile photo** — optional, uploaded by you

### Usage Data

- **Group membership** — which groups you belong to
- **Expense data** — bill items, amounts, split assignments, and settlement records you create
- **Bill photos** — images you upload for OCR scanning
- **Activity logs** — records of expense/settlement actions within your groups
- **Push notification tokens** — device tokens for sending you notifications

## 2. How We Use Your Information

- **Bill splitting** — calculating splits, debts, and settlements within your groups
- **Group membership** — finding and adding members by phone number hash
- **Payments** — generating UPI deep links so group members can pay each other
- **Notifications** — sending push notifications when expenses or settlements are created in your groups
- **OCR scanning** — processing bill photos to extract item names and prices

## 3. Data Storage

All data is stored on **Google Cloud Platform** via Firebase services:

- **Firebase Authentication** — account credentials and session management
- **Cloud Firestore** — user profiles, groups, expenses, settlements, activity logs
- **Firebase Storage** — profile photos, group cover photos, bill photos
- **Firebase Cloud Functions** — server-side processing (OCR, notifications)

Data is stored in Google Cloud data centers. Firebase provides encryption at rest and in transit.

## 4. Data Visibility

- **Your profile** (name, photo) is visible to members of groups you belong to
- **Your UPI ID** is visible only to members of your groups, for payment purposes
- **Your phone number hash** is used for member lookups but your raw phone number is never exposed
- **Expense and settlement data** is visible only to members of the group it belongs to
- **Bill photos** are accessible only to members of the group they were uploaded to

No data is shared with other users outside of your groups. No data is sold to third parties.

## 5. Third-Party Services

The App uses the following third-party services that may process your data:

| Service               | Purpose                                            | Data Shared                                                                |
| --------------------- | -------------------------------------------------- | -------------------------------------------------------------------------- |
| **Firebase (Google)** | Authentication, database, storage, cloud functions | Account info, groups, expenses                                             |
| **Mindee**            | OCR bill scanning                                  | Bill photos only (processed via Cloud Function, not sent from your device) |
| **Expo**              | Push notifications                                 | Device push tokens only                                                    |

## 6. Data Retention

- Your data is retained as long as your account is active
- You can request deletion of your account and all associated data by contacting us
- Group data (expenses, settlements) is retained for all group members even if one member leaves
- Archived groups retain data for historical accuracy

## 7. Security Measures

- Phone numbers stored as SHA-256 hashes — raw numbers are not persisted
- Authentication tokens stored in device secure storage (Keychain/Keystore), never in plain storage
- API keys for external services (Mindee) are stored in Cloud Function environment variables, never in client code
- Firestore security rules enforce group membership — non-members cannot access group data
- All network communication uses HTTPS/TLS encryption

## 8. Your Rights

You have the right to:

- **Access** your personal data stored in the App
- **Correct** inaccurate data via your profile settings
- **Delete** your account and associated data
- **Withdraw** from groups, removing your access to group data

## 9. Children's Privacy

The App is not directed at children under 13. We do not knowingly collect data from children under 13.

## 10. Changes to This Policy

We may update this policy from time to time. Changes will be reflected in the "Last updated" date above. Continued use of the App after changes constitutes acceptance.

## 11. Contact

For questions, data access requests, or account deletion:

- **Email:** [developer-email@example.com]

---

_This privacy policy applies to the SplitSmart mobile application available on Google Play Store._
