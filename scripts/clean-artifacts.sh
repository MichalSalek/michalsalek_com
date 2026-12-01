#!/usr/bin/env bash
# Delete scratch folders in .artifacts/ that nobody touched for a while.
# Release archives (*.tar.gz) are pruned by scripts/deploy/prune-release-archives.sh instead.
# Usage: scripts/clean-artifacts.sh [--dry-run] [--keep-ci-download]
# Environment: ARTIFACTS_DIR (default .artifacts), ARTIFACT_RETENTION_DAYS (default 14).
set -euo pipefail
cd "$(dirname "$0")/.."
dry_run=0
keep_ci=0
for arg in "$@"; do
    case "$arg" in
        --dry-run) dry_run=1 ;;
        --keep-ci-download) keep_ci=1 ;;
        *) echo 'Usage: scripts/clean-artifacts.sh [--dry-run] [--keep-ci-download]' >&2; exit 2 ;;
    esac
done
dir="${ARTIFACTS_DIR:-.artifacts}"
days="${ARTIFACT_RETENTION_DAYS:-14}"
[[ "$days" =~ ^[0-9]+$ ]] || { echo 'ARTIFACT_RETENTION_DAYS must be a whole number.' >&2; exit 2; }
[[ -n "$dir" && "$dir" != / && "$dir" != . && "$dir" != .. ]] || { echo 'Refusing unsafe artifacts directory.' >&2; exit 2; }
[[ -d "$dir" ]] || exit 0
count=0
while IFS= read -r -d '' entry; do
    name="${entry##*/}"
    [[ "$name" == *.tar.gz ]] && continue
    if [[ "$name" == ci-download && "$keep_ci" == 1 ]]; then continue; fi
    count=$((count + 1))
    if [[ "$dry_run" == 1 ]]; then
        echo "Would remove $entry"
    else
        rm -rf -- "$entry"
        echo "Removed $entry"
    fi
done < <(find "$dir" -mindepth 1 -maxdepth 1 -mmin "+$((days * 1440))" -print0)
if [[ "$dry_run" == 1 ]]; then
    echo "Dry run: $count entries older than $days days."
else
    echo "Removed $count entries older than $days days."
fi
