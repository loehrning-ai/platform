#!/bin/sh
# Prüft eine Reihenfolge der Schritte gegen die Regeln in expected.json (Schlüssel order.precedence).
# Checks an order of the steps against the rules in expected.json (key order.precedence).
#
#   sh answers/check-order.sh DATEI     eine Kennung pro Zeile, zum Beispiel S06 / one id per line
#
# Je Zeile zählt die erste Kennung (S und zwei Ziffern); Zeilen ohne Kennung zählen nicht.
# Per line the first id counts (S and two digits); lines without an id do not count.
# Ausgabe: OK, oder die erste Regel, die die Reihenfolge bricht. Exit 0 OK, 1 gebrochen, 2 Aufruf falsch.
# Output: OK, or the first rule the order breaks. Exit 0 OK, 1 broken, 2 wrong call.
set -u

if [ "$#" -ne 1 ] || [ ! -r "$1" ]; then
  echo "Aufruf / usage: sh answers/check-order.sh DATEI" >&2
  exit 2
fi
key="$(dirname "$0")/expected.json"
if [ ! -r "$key" ]; then
  echo "expected.json fehlt neben dem Skript / expected.json is missing next to the script" >&2
  exit 2
fi

awk -v keyfile="$key" '
BEGIN {
  bad = 0
  rules = ""
  example = ""
  while ((getline line < keyfile) > 0) {
    if (line ~ /"order\.precedence":/) rules = line
    if (line ~ /"order\.example":/) example = line
  }
  close(keyfile)
  total = 0
  s = example
  while (match(s, /S[0-9][0-9]/)) {
    total++
    ids[total] = substr(s, RSTART, 3)
    known[ids[total]] = 1
    s = substr(s, RSTART + 3)
  }
  r = 0
  s = rules
  while (match(s, /S[0-9][0-9]<S[0-9][0-9]/)) {
    r++
    before[r] = substr(s, RSTART, 3)
    after[r] = substr(s, RSTART + 4, 3)
    s = substr(s, RSTART + 7)
  }
  if (total == 0 || r == 0) {
    print "expected.json hält keine Regeln / expected.json holds no rules"
    bad = 2
    exit
  }
  n = 0
}
{
  sub(/\r$/, "")
  if (match($0, /S[0-9][0-9]/)) {
    id = substr($0, RSTART, 3)
    if (!(id in known)) {
      printf "FAIL: %s ist keine Kennung. / %s is not an id.\n", id, id
      bad = 1
      exit
    }
    if (id in pos) {
      printf "FAIL: %s steht zweimal. / %s appears twice.\n", id, id
      bad = 1
      exit
    }
    n++
    pos[id] = n
  }
}
END {
  if (bad) exit bad
  for (i = 1; i <= total; i++) {
    if (!(ids[i] in pos)) {
      printf "FAIL: %s fehlt. / %s is missing.\n", ids[i], ids[i]
      exit 1
    }
  }
  for (i = 1; i <= r; i++) {
    if (pos[before[i]] > pos[after[i]]) {
      printf "FAIL: %s muss vor %s stehen. / %s must come before %s.\n", before[i], after[i], before[i], after[i]
      exit 1
    }
  }
  printf "OK: %d Schritte, %d Regeln erfüllt. / %d steps, %d rules met.\n", n, r, n, r
  exit 0
}' "$1"
