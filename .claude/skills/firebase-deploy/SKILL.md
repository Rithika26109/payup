---
name: firebase-deploy
description: Deploy Firestore rules, Storage rules, and Cloud Functions to Firebase
disable-model-invocation: true
---

Deploy Firebase resources to the configured project.

## Pre-deploy Checklist

1. **Verify Firestore rules** — no `allow read, write: if true`:
   ```bash
   grep -n "allow read, write: if true" firestore.rules
   ```
   If found, STOP and fix before deploying.

2. **Verify Storage rules** — no public write:
   ```bash
   grep -n "allow write: if true" storage.rules
   ```

3. **Build Cloud Functions**:
   ```bash
   cd functions && npm run build && cd ..
   ```

4. **Check Firebase project**:
   ```bash
   firebase use
   ```

## Deploy

5. **Deploy Firestore rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```

6. **Deploy Storage rules**:
   ```bash
   firebase deploy --only storage
   ```

7. **Deploy Cloud Functions**:
   ```bash
   firebase deploy --only functions
   ```

## Post-deploy

8. **Verify deployment**:
   ```bash
   firebase functions:list
   ```

9. **Update PROGRESS.md** if this relates to Phase 9 deployment checklist.
