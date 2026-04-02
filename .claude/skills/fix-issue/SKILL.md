---
name: fix-issue
description: Fix a GitHub issue end-to-end — read issue, find code, implement, test, commit
disable-model-invocation: true
argument-hint: <issue-number>
---

Fix GitHub issue #$ARGUMENTS.

## Workflow

1. **Read the issue**:
   ```bash
   gh issue view $ARGUMENTS
   ```

2. **Understand the problem**: Read the issue description, comments, and any linked PRs.

3. **Find relevant code**: Search the codebase for files related to the issue.

4. **Check PROGRESS.md**: Read the current phase and mistakes log before making changes.

5. **Implement the fix**:
   - Follow conventions in CLAUDE.md and docs/CODING_PRINCIPLES.md
   - Use `@/` path aliases
   - No `any` types
   - No inline financial math
   - Keep files under LOC limits

6. **Write tests** if the fix touches `src/utils/`:
   - Add tests to `__tests__/utils/`
   - Follow existing test patterns

7. **Verify**:
   ```bash
   npm run validate
   ```

8. **Commit** with a descriptive message:
   ```bash
   git add -A
   git commit -m "fix: <description> (closes #$ARGUMENTS)"
   ```

9. **Update PROGRESS.md** if the fix relates to a phase checklist item.
