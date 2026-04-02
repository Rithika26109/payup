#!/bin/bash
# post-compact-context.sh — Re-inject critical context after compaction
# Used by SessionStart hook (matcher: compact)

echo "=== POST-COMPACTION CONTEXT ==="
echo ""
echo "CRITICAL RULES (from CLAUDE.md):"
echo "- NEVER store auth tokens in AsyncStorage — use expo-secure-store"
echo "- NEVER put API keys in client code — use Cloud Functions"
echo "- NEVER ship Firestore rules with allow read, write: if true"
echo "- All financial math goes through src/utils/splitCalculator.ts — no inline math"
echo "- Rounding remainders always go to the bill payer"
echo "- Use integer paisa internally to avoid floating point issues"
echo ""
echo "VERIFICATION COMMANDS:"
echo "- npm run lint        — ESLint check"
echo "- npm run typecheck   — TypeScript check"
echo "- npm test            — Jest tests"
echo "- npm run validate    — all three in sequence"
echo ""
echo "Read PROGRESS.md for current phase status before making changes."
echo "=== END POST-COMPACTION CONTEXT ==="
