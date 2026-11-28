#!/usr/bin/env bash
# Blocks the patterns DESIGN.md bans from creeping back in.
# Run from the repository root: bash scripts/design-lint.sh
set -uo pipefail

WEB="apps/web/src"
TARGETS=("$WEB/pages" "$WEB/components" "$WEB/layouts")
fail=0

report() {
  echo "  $1"
  echo "$2" | head -6 | sed 's/^/      /'
  fail=1
}

scan() {
  local label="$1" pattern="$2" allow="${3:-}"
  local hits
  if [ -n "$allow" ]; then
    hits=$(grep -rnE "$pattern" "${TARGETS[@]}" | grep -vE "$allow" || true)
  else
    hits=$(grep -rnE "$pattern" "${TARGETS[@]}" || true)
  fi
  if [ -n "$hits" ]; then
    report "$label" "$hits"
  fi
}

echo "design-lint: checking $WEB"

# Blur is allowed only in the navigation, which floats over photography.
scan "backdrop-blur outside the nav" "backdrop-blur" "SiteNav\.astro"

scan "heavy shadows" "shadow-(2xl|xl|lg)"

scan "oversized radii on panels" "rounded-(xl|2xl|3xl|full)"

scan "raw hex colour" "#[0-9A-Fa-f]{6}"

scan "font-mono as a class" "font-mono"

# Only text that renders to the customer counts: markup between > and <,
# or a string literal containing the word. Code comments are excluded.
scan "internal vocabulary in copy" "(>[^<]*(Strapi|\bCMS\b|telemetry)[^<]*<|<(h[1-6]|p|span|li|dd|dt)[^>]*>[^<]*(Strapi|telemetry))" "lib/strapi|actions/index|api/|<!--"

scan "remote image host" "images\.unsplash\.com|images\.pexels\.com"

if [ "$fail" -eq 0 ]; then
  echo "design-lint: clean"
else
  echo ""
  echo "design-lint: FAILED. See DESIGN.md for the rules."
  exit 1
fi
