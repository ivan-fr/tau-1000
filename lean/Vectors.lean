import Tau1000
open Tau1000

-- Executable interoperability check, outside the trusted proofs.
def main : IO Unit := do
  for i in List.finRange 13 do
    for a in (List.finRange 1000).drop 1 do
      IO.println (one 1003 334 0 i a)
