---
name: add-component
description: Create a new reusable component following SplitSmart conventions. Use when building UI components for the app.
argument-hint: <ComponentName> [ui|expense|group|settlement]
---

Create a new component for the SplitSmart app.

## Arguments
- `$ARGUMENTS[0]` — Component name in PascalCase (e.g., `BalanceBar`)
- `$ARGUMENTS[1]` — Category: `ui` (generic), `expense`, `group`, or `settlement` (default: `ui`)

## Placement Rules
- `src/components/ui/` — fully generic (Button, Input, Avatar, Card) — NO business logic
- `src/components/expense/` — expense-specific reusable (ItemRow, SplitModePill)
- `src/components/group/` — group-specific reusable (GroupCard, MemberList)
- `src/components/settlement/` — settlement-specific (DebtCard, UpiButton)

## Template

Create `src/components/$1/$0.tsx`:

```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface $0Props {
  // Define props here
}

export default function $0({ }: $0Props) {
  return (
    <View style={styles.container}>
      <Text>$0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {},
});
```

## Conventions
- Max 150 LOC — extract hooks if complex
- Props interface always defined (never inline)
- Default export for standalone, named export for multi-export files
- Use NativeWind classes for simple styling, StyleSheet for complex/dynamic
- Theme colors from `@/theme/colors`
- Import order: React → RN → 3rd party → stores → services → types → utils → local

## Verification
```bash
npm run typecheck
npm run lint
```
