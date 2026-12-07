#!/usr/bin/env bash
set -euo pipefail

cd "${MISE_PROJECT_ROOT:-$PWD}"

SHARED="skills/shared"
fail=0

shared_files() { (cd "$SHARED" && find agents references -type f 2>/dev/null); }

while IFS= read -r skillmd; do
  dir="$(dirname "$skillmd")"
  base="$(basename "$dir")"

  while IFS= read -r rel; do
    if ! diff "$SHARED/$rel" "$dir/$rel" >/dev/null 2>&1; then
      echo "ERROR: $dir/$rel is missing or differs from $SHARED/$rel (run 'mise run skills:build' and commit)" >&2
      fail=1
    fi
  done < <(shared_files)

  name="$(awk -F': *' '/^name:/{gsub(/["'"'"' ]/,"",$2); print $2; exit}' "$skillmd")"
  if [ "$name" != "$base" ]; then
    echo "ERROR: $skillmd: name '$name' does not match directory '$base'" >&2
    fail=1
  fi
  if ! grep -q '^description:' "$skillmd"; then
    echo "ERROR: $skillmd: missing 'description' frontmatter" >&2
    fail=1
  fi
done < <(find skills -mindepth 2 -maxdepth 2 -name SKILL.md -not -path "*/shared/*")

if grep -rEn '\]\(\s*\.\./' skills --include='*.md' | grep -v "/shared/"; then
  echo "ERROR: markdown reference escapes the skill root — skills must be self-contained" >&2
  fail=1
fi

if skills-ref --version >/dev/null 2>&1; then
  while IFS= read -r d; do
    skills-ref validate "$d" || fail=1
  done < <(find skills -mindepth 2 -maxdepth 2 -name SKILL.md -not -path "*/shared/*" -exec dirname {} \;)
else
  echo "WARN: skills-ref not on PATH; skipped external spec validation"
fi

if [ "$fail" -ne 0 ]; then
  echo "ERROR: skills:validate FAILED" >&2
  exit 1
fi
echo "skills:validate passed"
