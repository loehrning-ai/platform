#!/bin/sh
# apply.sh: das eine Skript für jede Zugriffsänderung der erfundenen App Auftrag.
# Eine Person führt es aus. Claude schreibt es und darf es nur mit --dry-run starten.
#
#   sh apply.sh --dry-run        zeigt, was sich ändern würde, schreibt nichts
#   sh apply.sh --only 2         führt nur Abschnitt 2 aus
#   sh apply.sh                  führt alle drei Abschnitte aus, danach sh verify.sh
#
# Der Stand liegt in ./state (Textdateien neben diesem Skript). Lösche den Ordner, um neu zu beginnen.
# Läuft in sh, dash, bash und busybox sh: keine Arrays, kein [[ ]].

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

# Wahr, wenn DATEI die ZEILE schon als ganze Zeile enthält.
have() { [ -f "$1" ] && grep -qxF -- "$2" "$1"; }

# Fügt ZEILE zur DATEI hinzu, im Trockenlauf sagt es das nur. Zählt jede Änderung.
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

# Abschnitt 1: die zwei Dienstkonten, eines pro Job.
section_1() {
  for sa in sa-deploy sa-check; do
    have "$STATE/accounts.txt" "$sa" || add "$STATE/accounts.txt" "$sa"
  done
}

# Abschnitt 2: eine Rolle pro Konto, so klein wie möglich.
section_2() {
  for row in "sa-deploy roles/deployer" "sa-check roles/viewer"; do
    add "$STATE/roles.txt" "$row"
  done
}

# Abschnitt 3: der Zeitplan des Erinnerungsjobs.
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
