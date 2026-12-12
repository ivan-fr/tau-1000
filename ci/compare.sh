#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -f "$work/python" "$work/julia"; rmdir "$work"' EXIT
python3 -B implementation/replay.py > "$work/python"
julia --startup-file=no julia/replay.jl > "$work/julia"
test "$(wc -l < "$work/python")" -eq 13004
cmp "$work/python" "$work/julia"
echo "Julia and Python agree on 12,999 value records and four minimum moduli."
tail -4 "$work/julia"
