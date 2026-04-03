---
name: code-review
description: Industry-standard code review comparing current branch to main. Runs 7 deep review passes (security, financial correctness, architecture, TypeScript, performance, error handling, testing) and produces a detailed markdown report.
argument-hint: [file-or-directory]
---

Perform a comprehensive code review. Target: $ARGUMENTS

## Step 1: Determine Review Scope

If `$ARGUMENTS` is provided:

- If it's a file path, review that specific file and its related files (tests, types, services it uses).
- If it's a directory, review all files in that directory.
- If it's "branch" or empty, review all changes on the current branch vs `main`.

If no arguments, detect changes automatically:

```bash
git diff main...HEAD --name-only
```

If no branch diff, fall back to:

```bash
git diff --name-only
```

If still no changes, review the most recently modified `src/` files.

## Step 2: Gather Context

1. Read the diff for all changed files to understand what changed and why.
2. Read surrounding code (imports, callers, tests) to understand the impact.
3. Check `PROGRESS.md` to understand which phase this work belongs to.

## Step 3: Run the Code Review Agent

Use the `code-reviewer` agent to perform the full 7-pass review on the gathered code.

Pass the agent:

- The list of changed files
- The full diff
- Any relevant context about the phase and intent

## Step 4: Run Complementary Checks

After the code-reviewer agent completes, also run these automated checks and append results:

```bash
npm run typecheck 2>&1 | tail -20
```

```bash
npm run lint 2>&1 | tail -20
```

```bash
npm test 2>&1 | tail -20
```

## Step 5: Compile Final Report

Combine the code-reviewer agent's report with the automated check results. Add a section:

```markdown
## Automated Checks

- TypeScript: PASS / FAIL (N errors)
- ESLint: PASS / FAIL (N warnings, M errors)
- Tests: PASS / FAIL (N passed, M failed)
```

Output the full report to the user.

## Relationship to `/simplify`

This review is **complementary** to the built-in `/simplify` skill:

- `/simplify` focuses on code reuse, quality patterns, and efficiency (reactive, runs on diffs)
- `/code-review` focuses on security, architecture, financial correctness, performance, and project conventions (comprehensive, structured passes)

For maximum coverage, run both: `/code-review` for the deep structured review, then `/simplify` to catch reuse and efficiency issues.
