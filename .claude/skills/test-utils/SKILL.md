---
name: test-utils
description: Write and run unit tests for utility functions. Use when creating or updating tests in __tests__/utils/.
argument-hint: <util-file-name>
---

Write unit tests for `src/utils/$ARGUMENTS.ts`.

## Steps

1. **Read the source file** at `src/utils/$ARGUMENTS.ts` to understand all exported functions.

2. **Check for existing tests** at `__tests__/utils/$ARGUMENTS.test.ts`.

3. **Follow the existing test pattern** — look at these files for reference:
   - `__tests__/utils/splitCalculator.test.ts` — 22 tests
   - `__tests__/utils/debtSimplifier.test.ts` — 9 tests
   - `__tests__/utils/gstCalculator.test.ts` — 7 tests

4. **Write tests** following these conventions:
   - Import from `@/utils/$ARGUMENTS`
   - Use `describe` blocks grouped by function
   - Descriptive test names: "should X when Y"
   - AAA pattern: Arrange, Act, Assert
   - Cover edge cases: zero values, empty arrays, single elements, max values
   - For financial functions: verify rounding, sum totals, remainder assignment
   - One assertion concept per test

5. **Create/update** `__tests__/utils/$ARGUMENTS.test.ts`.

6. **Run tests**:
   ```bash
   npm test -- --testPathPattern=$ARGUMENTS
   ```

7. **Run full suite** to check for regressions:
   ```bash
   npm test
   ```
