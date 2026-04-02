---
name: add-screen
description: Create a new screen following SplitSmart conventions. Use when adding a new screen to any feature area (auth, home, group, expense, scan, settlement, activity, profile).
argument-hint: <ScreenName> <feature-area>
---

Create a new screen for the SplitSmart app.

## Arguments
- `$ARGUMENTS[0]` — Screen name in PascalCase (e.g., `PaymentHistoryScreen`)
- `$ARGUMENTS[1]` — Feature area folder (e.g., `settlement`, `group`, `expense`)

## Steps

1. **Create the screen file** at `src/screens/$1/$0.tsx`:

```tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

// Props interface — update the param list type as needed
interface Props extends NativeStackScreenProps<GroupStackParamList, '$0'> {}

export default function $0({ navigation, route }: Props) {
  return (
    <View style={styles.container}>
      <Text>$0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
});
```

2. **Add the route** to the appropriate navigator in `src/navigation/`:
   - Auth screens → `AuthStack.tsx`
   - Group/expense/home screens → `GroupStack.tsx`
   - Top-level tabs → `MainTabs.tsx`

3. **Add navigation types** in `src/types/navigation.ts`:
   - Add the screen name and params to the appropriate `ParamList` type

4. **Follow these conventions** (from CODING_PRINCIPLES.md):
   - Max 250 LOC (excluding styles)
   - Import order: React → RN → 3rd party → stores → services → types → utils → local
   - Use `@/` path aliases for all imports
   - Theme colors from `@/theme/colors` — never hardcode hex
   - StyleSheet.create at bottom of file

5. **Run verification**:
   ```bash
   npm run typecheck
   npm run lint
   ```
