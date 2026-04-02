---
name: security-audit
description: Security review of the codebase against OWASP Mobile Top 10 and project security rules. Use when reviewing code for vulnerabilities.
context: fork
agent: Explore
argument-hint: [focus-area]
---

Perform a security audit of the SplitSmart codebase. Focus: $ARGUMENTS

## Checks

### 1. Credential Safety
- No API keys, secrets, or tokens in `src/` files
- Auth tokens stored via `expo-secure-store`, never AsyncStorage
- `.env`, `google-services.json`, `GoogleService-Info.plist` in `.gitignore`
- No hardcoded Firebase config values in source

### 2. Client-Side Security
- Mindee API calls routed through Cloud Functions (`functions/src/`), never client
- No sensitive data in `console.log` statements
- No PII in analytics events
- Input validation on all user inputs (UPI IDs, phone numbers, amounts)

### 3. Firestore Rules
- Check `firestore.rules` — no `allow read, write: if true`
- All collections require authentication
- Group data restricted to `memberIds` only
- Expenses: read by members, write by creator
- Settlements: read by members, create/update by payer or payee

### 4. Storage Rules
- Check `storage.rules` — no public write access
- User photos scoped to user
- Group covers scoped to group members
- Bill photos scoped to group members

### 5. Data Handling
- Financial calculations through `splitCalculator.ts` only
- Integer paisa used where possible
- No floating point in money comparisons

### 6. Dependencies
- Check for known vulnerable packages
- Verify no unnecessary permissions in `app.config.ts`

## Output
Report findings as:
- **CRITICAL**: Must fix before deploy
- **WARNING**: Should fix soon
- **INFO**: Best practice improvement

Include specific file paths and line numbers for each finding.
