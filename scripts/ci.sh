#!/usr/bin/env bash
# One entrypoint for CI. GitHub Actions (.github/workflows/ci.yml) and local runs
# call the same sections, so a green local run means the same checks pass in CI.
#
# Usage:
#   scripts/ci.sh              run every check, in order, stopping at the first failure
#   scripts/ci.sh <section>... run only the named sections, in the order given
#   scripts/ci.sh --list       list the sections
#
# Sections (in the order of the full run):
#   lint          ESLint on src/ with the existing-debt baseline (eslint-suppressions.json)
#   typecheck     next typegen + tsc --noEmit
#   architecture  module-boundary rules (scripts/architecture/check.mjs)
#   arch-tests    tests for the architecture checker and the scripts/ci helpers
#   migrations    Supabase migration file names (scripts/ci/check-migrations.mjs)
#   test          Vitest suite (same as `npm test`)
#   build         next build
#   install       `npm ci` — used by CI before the checks; not part of the full run
#                 (locally your existing node_modules is used)
#
# Requirements: Node 24 (see .nvmrc) and installed dependencies (`npm ci`).
#
# Environment: only `build` needs env vars, and never real ones. CI sets these
# placeholders in the workflow; locally the script uses the same placeholders when
# they are unset, so the local build matches CI (they override .env.local):
#   NEXT_PUBLIC_SUPABASE_URL=https://ci-placeholder.supabase.co
#   NEXT_PUBLIC_SUPABASE_ANON_KEY=ci-placeholder-anon-key
#   NEXT_TELEMETRY_DISABLED=1
#
# Each section ends with a machine-readable line, e.g. "==> end lint status=0 duration=14s".
#
# Works with the bash 3.2 that ships on macOS and with bash on ubuntu-latest.

set -euo pipefail

cd "$(dirname "$0")/.."

ALL_SECTIONS="lint typecheck architecture arch-tests migrations test build"
IN_GITHUB="${GITHUB_ACTIONS:-false}"

export NEXT_TELEMETRY_DISABLED="${NEXT_TELEMETRY_DISABLED:-1}"

header() {
  printf '\n==> %s\n' "$1"
}

run_install() {
  npm ci --no-audit --no-fund
}

run_lint() {
  local log
  log="$(mktemp)"
  if ! npm run lint 2>&1 | tee "$log"; then
    if grep -q "suppressions left that do not occur anymore" "$log"; then
      local msg="eslint-suppressions.json lists problems that no longer exist (good news: something was fixed). Run 'npx eslint src --prune-suppressions' and commit eslint-suppressions.json."
      if [ "$IN_GITHUB" = "true" ]; then
        echo "::error title=Stale lint suppressions::$msg"
      else
        echo "Stale lint suppressions: $msg" >&2
      fi
    fi
    rm -f "$log"
    return 1
  fi
  rm -f "$log"
}

run_typecheck() {
  npm run typecheck
}

run_architecture() {
  npm run check:architecture
}

run_arch_tests() {
  npm run test:architecture
  node --test "scripts/ci/*.test.mjs"
}

run_migrations() {
  node scripts/ci/check-migrations.mjs
}

run_test() {
  if [ "$IN_GITHUB" = "true" ]; then
    # Inline annotations on failing tests in the pull request.
    npx vitest run --reporter=default --reporter=github-actions
  else
    npx vitest run
  fi
}

run_build() {
  # Build-only placeholders; CI never receives real credentials.
  NEXT_PUBLIC_SUPABASE_URL="${NEXT_PUBLIC_SUPABASE_URL:-https://ci-placeholder.supabase.co}" \
  NEXT_PUBLIC_SUPABASE_ANON_KEY="${NEXT_PUBLIC_SUPABASE_ANON_KEY:-ci-placeholder-anon-key}" \
    npm run build
}

section_fn() {
  case "$1" in
    install)      echo run_install ;;
    lint)         echo run_lint ;;
    typecheck)    echo run_typecheck ;;
    architecture) echo run_architecture ;;
    arch-tests)   echo run_arch_tests ;;
    migrations)   echo run_migrations ;;
    test)         echo run_test ;;
    build)        echo run_build ;;
    *)            return 1 ;;
  esac
}

# Prints "==> <name>" before and "==> end <name> status=<code> duration=<s>s" after each
# section, then stops at the first failure with that section's exit code.
run_section() {
  local fn start status
  if ! fn="$(section_fn "$1")"; then
    echo "Unknown section: $1 (sections: $ALL_SECTIONS install)" >&2
    exit 2
  fi
  header "$1"
  start=$SECONDS
  # Re-enable `set -e` inside the subshell (outside any `||`/`if`, where bash would ignore it) so a
  # multi-command section stops at its first failing command.
  set +e
  ( set -e; "$fn" )
  status=$?
  set -e
  printf '==> end %s status=%d duration=%ds\n' "$1" "$status" "$((SECONDS - start))"
  if [ "$status" -ne 0 ]; then
    exit "$status"
  fi
}

if [ "${1:-}" = "--list" ]; then
  for s in $ALL_SECTIONS install; do echo "$s"; done
  exit 0
fi

if [ "$#" -eq 0 ]; then
  # shellcheck disable=SC2086 # intentional word splitting of the section list
  set -- $ALL_SECTIONS
fi

echo "node $(node --version), npm $(npm --version)"
for section in "$@"; do
  run_section "$section"
done
printf '\n==> all requested checks passed (%s)\n' "$*"
