#!/bin/sh
# apply.sh: the one script for every access change of the invented app Auftrag.
# A person runs it. Claude writes it and may only run it with --dry-run.
#
#   sh apply.sh --dry-run        show what would change, write nothing
#   sh apply.sh --only 2         run only section 2
#   sh apply.sh                  run all three sections, then sh verify.sh
#
# State lives in ./state (plain text files next to this script). Delete that folder to start again.
# Works in sh, dash, bash and busybox sh: no arrays, no [[ ]].

HERE=$(cd "$(dirname "$0")" && pwd)
STATE="$HERE/state"
DRY=0
ONLY=""
CHANGES=0

while [ $# -gt 0 ]; do
  case "$1" in
    --dry-run) DRY=1 ;;
    --only) shift; case "${1:-}" in 1|2|3) ONLY="$1" ;; *) echo "usage: sh apply.sh [--dry-run] [--only 1|2|3]" >&2; exit 2 ;; esac ;;
    *) echo "usage: sh apply.sh [--dry-run] [--only 1|2|3]" >&2; exit 2 ;;
  esac
  shift
done

# True when FILE already holds ROW as a whole line.
have() { [ -f "$1" ] && grep -qxF -- "$2" "$1"; }

# Adds ROW to FILE, or only says so in a dry run. Counts every change.
add() {
  CHANGES=$((CHANGES + 1))
  if [ "$DRY" = 1 ]; then
    echo "  would add: $2"
  else
    mkdir -p "$STATE"
    echo "$2" >> "$1"
    echo "  added: $2"
  fi
}

# Section 1: the two service accounts, one per job.
section_1() {
  for sa in sa-deploy sa-check; do
    have "$STATE/accounts.txt" "$sa" || add "$STATE/accounts.txt" "$sa"
  done
}

# Section 2: one role per account, as small as it gets.
section_2() {
  for row in "sa-deploy roles/deployer" "sa-check roles/viewer"; do
    add "$STATE/roles.txt" "$row"
  done
}

# Section 3: the schedule of the reminder job.
section_3() {
  have "$STATE/schedule.txt" "erinnerungen every_30_min" || add "$STATE/schedule.txt" "erinnerungen every_30_min"
}

run() {
  if [ -n "$ONLY" ] && [ "$ONLY" != "$1" ]; then return 0; fi
  echo "section $1: $2"
  "section_$1"
}

run 1 "service accounts"
run 2 "roles"
run 3 "schedule"

if [ "$DRY" = 1 ]; then echo "dry run, nothing written"; fi
echo "total changes: $CHANGES"
