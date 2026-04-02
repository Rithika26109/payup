#!/bin/bash
# protect-files.sh — Block edits to sensitive files
# Used by PreToolUse hook to prevent accidental modifications

INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

PROTECTED_PATTERNS=(
  ".env"
  ".env.local"
  "google-services.json"
  "GoogleService-Info.plist"
  "package-lock.json"
  ".git/"
)

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "BLOCKED: $FILE_PATH matches protected pattern '$pattern'. These files should not be modified by agents." >&2
    exit 2
  fi
done

exit 0
