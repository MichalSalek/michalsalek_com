#!/usr/bin/env bash
# Keep only the newest release archives in a directory; the archive just created is never removed.
# Usage: prune-release-archives.sh <directory> <keep-count> <current-archive>
# Release names start with a UTC timestamp, so the name order is the age order.
set -euo pipefail
dir="${1:?directory}"
keep="${2:?keep count}"
current="${3:?current archive}"
[[ "$keep" =~ ^[1-9][0-9]*$ ]] || { echo 'Keep count must be a positive number.' >&2; exit 2; }
[[ -d "$dir" ]] || exit 0
current_name="${current##*/}"
kept=1
while IFS= read -r -d '' archive; do
    name="${archive##*/}"
    [[ "$name" == "$current_name" ]] && continue
    if (( kept < keep )); then
        kept=$((kept + 1))
    else
        rm -f -- "$archive"
        echo "Removed old release archive $archive"
    fi
done < <(find "$dir" -maxdepth 1 -type f -name '*.tar.gz' -print0 | sort -rz)
