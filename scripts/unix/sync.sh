#!/usr/bin/env bash
set -euo pipefail

usage() {
    printf '%s\n' 'Usage: bash scripts/unix/sync.sh [--repo <directory>] [--check]'
}

repo=''
check=0
while [[ $# -gt 0 ]]; do
    case "$1" in
        --repo)
            if [[ -z ${2:-} || $2 == --* ]]; then
                usage >&2
                exit 2
            fi
            repo=$2
            shift 2
            ;;
        --check)
            check=1
            shift
            ;;
        -h|--help)
            usage
            exit 0
            ;;
        *)
            printf 'Unknown option: %s\n' "$1" >&2
            usage >&2
            exit 2
            ;;
    esac
done

source_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.." && pwd -P)
source_rules="$source_root/rules"
if [[ ! -f "$source_root/AGENTS.md" || ! -d "$source_rules" ]]; then
    printf 'Keep the sync script in the zkit source checkout.\n' >&2
    exit 1
fi

if [[ -n $repo ]]; then
    if [[ ! -d $repo ]]; then
        printf 'Repo not found: %s\n' "$repo" >&2
        exit 2
    fi
    destination="$(cd -- "$repo" && pwd -P)/.claude"
else
    destination="${CLAUDE_CONFIG_DIR:-${HOME:?HOME must be set}/.claude}"
fi
target_rules="$destination/rules"

sync_file() {
    local source=$1 target=$2 label=$3 status
    if [[ -f "$target" && ! -L "$target" ]] && cmp -s -- "$source" "$target"; then
        status=current
    elif (( check )); then
        status=MISSING
        if [[ -e "$target" || -L "$target" ]]; then
            status=STALE
        fi
        drift=$((drift + 1))
    else
        if [[ -d "$target" && ! -L "$target" ]]; then
            printf 'Expected a file, found a directory: %s\n' "$target" >&2
            return 1
        fi
        mkdir -p -- "${target%/*}"
        if [[ -L "$target" ]]; then
            rm -- "$target"
        fi
        cp -- "$source" "$target"
        status=wrote
    fi
    printf '%-8s %s\n' "$status" "$label"
}

printf 'source: %s\ntarget: %s\n\n' "$source_root" "$destination"
find "$source_rules" -type f -name '*.md' -print0 | {
    drift=0
    sync_file "$source_root/AGENTS.md" "$destination/CLAUDE.md" 'CLAUDE.md'
    while IFS= read -r -d '' rule; do
        relative=${rule#"$source_rules/"}
        sync_file "$rule" "$target_rules/$relative" "rules/$relative"
    done

    if [[ -d "$target_rules" ]]; then
        find "$target_rules" \( -type f -o -type l \) -name '*.md' -print0 |
            while IFS= read -r -d '' rule; do
                relative=${rule#"$target_rules/"}
                if [[ ! -f "$source_rules/$relative" ]]; then
                    printf 'Warning: orphan rule still loading: %s\n' "$rule" >&2
                fi
            done
    fi

    if (( drift )); then
        printf '\n%s file(s) out of date. Run without --check to sync.\n' "$drift"
        exit 1
    fi
    if (( check )); then
        printf '\nUp to date.\n'
    fi
}
