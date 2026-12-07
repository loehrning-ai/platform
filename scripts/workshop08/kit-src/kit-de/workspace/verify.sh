#!/bin/sh
# verify.sh: die Statusliste nach apply.sh. Eine Zeile pro Abschnitt: OK, OPEN oder FAIL.
#   OK    jede erwartete Zeile steht genau einmal da, und sonst nichts
#   OPEN  etwas fehlt noch (nicht angewendet)
#   FAIL  eine Zeile doppelt oder eine Zeile, die niemand erwartet hat
# Exit-Code 1, sobald ein Abschnitt fehlschlägt. Liest nur; führe es so oft aus, wie du willst.

HERE=$(cd "$(dirname "$0")" && pwd)
STATE="$HERE/state"
OK=0
OPEN=0
FAIL=0

# check N NAME FILE ROW...
check() {
  n="$1"; name="$2"; file="$3"; shift 3
  expected=$#
  total=0
  [ -f "$file" ] && total=$(wc -l < "$file" | tr -d ' ')
  missing=0
  twice=0
  for row in "$@"; do
    c=0
    [ -f "$file" ] && c=$(grep -cxF -- "$row" "$file")
    [ "$c" = 0 ] && missing=$((missing + 1))
    [ "$c" -gt 1 ] && twice=$((twice + 1))
  done
  if [ "$twice" -gt 0 ] || [ "$total" -gt "$expected" ]; then
    echo "section $n $name: FAIL"; FAIL=$((FAIL + 1))
  elif [ "$missing" -gt 0 ]; then
    echo "section $n $name: OPEN"; OPEN=$((OPEN + 1))
  else
    echo "section $n $name: OK"; OK=$((OK + 1))
  fi
}

check 1 "service accounts" "$STATE/accounts.txt" "sa-deploy" "sa-check"
check 2 "roles" "$STATE/roles.txt" "sa-deploy roles/deployer" "sa-check roles/viewer"
check 3 "schedule" "$STATE/schedule.txt" "erinnerungen every_30_min"

echo "OK $OK OPEN $OPEN FAIL $FAIL"
[ "$FAIL" = 0 ]
