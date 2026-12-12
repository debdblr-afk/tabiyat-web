#!/usr/bin/env bash
set -euo pipefail

# Acceptance 6: no core URL or API key in the client bundle.
# Run after `npm run build`.

TARGET=".next/static"
if [ ! -d "$TARGET" ]; then
  echo "Missing $TARGET — run npm run build first." >&2
  exit 1
fi

if grep -R -n -E "dev_key|INTERNAL_API_KEY|localhost:8080|CORE_API_URL" "$TARGET"; then
  echo "FAIL: core credentials or URL found in client bundle." >&2
  exit 1
fi

echo "PASS: no INTERNAL_API_KEY, CORE_API_URL or localhost:8080 in .next/static."
