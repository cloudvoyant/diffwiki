#!/usr/bin/env bash
set -euo pipefail

cd "${MISE_PROJECT_ROOT:-$PWD}"

SHARED="skills/shared"
count=0

while IFS= read -r skillmd; do
  dir="$(dirname "$skillmd")"

  if [ -d "$SHARED/agents" ]; then
    rm -rf "$dir/agents"
    cp -R "$SHARED/agents" "$dir/agents"
  fi

  if [ -d "$SHARED/references" ]; then
    mkdir -p "$dir/references"
    cp -R "$SHARED/references/." "$dir/references/"
  fi

  echo "vendored shared/* -> $dir/"
  count=$((count + 1))
done < <(find skills -mindepth 2 -maxdepth 2 -name SKILL.md -not -path "*/shared/*")

echo "skills:build complete ($count skill(s))"
