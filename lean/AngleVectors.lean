import Tau1000
open Tau1000.Angle

-- Exercise both sides of each quarter-turn and each decimal carry.
def main : IO Unit := do
  for h in [Axis.E, .N, .W, .S] do
    for i in List.range 17 do
      for ε in ([-21319621503, -1000000001, -1000000000, -999999999,
          -1000001, -1000000, -999999, -1001, -1000, -999, -1, 0,
          1, 999, 1000, 1001, 999999, 1000000, 1000001,
          999999999, 1000000000, 1000000001, 21319621503] : List Int) do
        let d := ((i : Int) - 8) * 90000000000 + ε
        let x := readAt h d
        let s := encode (offset h x)
        let (a,b,c,e) := s.2
        IO.println s!"{origin h / 1000000000} {d} {x} {decode s} {a.val} {b.val} {c.val} {e.val}"
