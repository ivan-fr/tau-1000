import Tau1000.Residue

namespace Tau1000

-- One base-1000 digit has exactly three decimal places, including zeros.
abbrev Triplet := Fin 10 × Fin 10 × Fin 10

def unpack (n : Digit) : Triplet :=
  (⟨n.val / 100, by omega⟩, ⟨n.val / 10 % 10, by omega⟩, ⟨n.val % 10, by omega⟩)

def pack (t : Triplet) : Digit :=
  ⟨100 * t.1.val + 10 * t.2.1.val + t.2.2.val, by omega⟩

theorem pack_unpack (n : Digit) : pack (unpack n) = n := by
  apply Fin.ext
  simp only [pack, unpack]
  omega

theorem unpack_pack (t : Triplet) : unpack (pack t) = t := by
  rcases t with ⟨a,b,c⟩
  apply Prod.ext
  · apply Fin.ext
    simp only [unpack, pack]
    omega
  · apply Prod.ext <;> apply Fin.ext <;> simp only [unpack, pack] <;> omega

example : unpack 8 = (0,0,8) := by decide
example : unpack 12 = (0,1,2) := by decide
end Tau1000
