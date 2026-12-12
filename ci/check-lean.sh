#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../lean"
if grep -nE '\b(sorry|admit|native_decide|axiom|unsafe|partial|opaque)\b' *.lean Tau1000/*.lean; then
  exit 1
fi
work=$(mktemp -d)
trap 'rm -f "$work/audit" "$work/lean" "$work/reference"; rmdir "$work"' EXIT
lake build
lake env lean Audit.lean > "$work/audit"
diff -u expected.txt "$work/audit"
cat "$work/audit"
lake env lean --run Vectors.lean > "$work/lean"
python3 -B ../implementation/replay.py | sed -n '2,12988p' | cut -d, -f3 > "$work/reference"
test "$(wc -l < "$work/lean")" -eq 12987
cmp "$work/reference" "$work/lean"
echo "Lean and Python agree on 12,987 single-block checks."
lake env lean --run AngleVectors.lean | node ../ci/check-angles.mjs
