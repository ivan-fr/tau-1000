import Std
namespace Tau1000

-- Slot 0 corresponds to k = -6, slot 6 to k = 0, and slot 12 to k = +6.
abbrev Slot := Fin 13
abbrev Digit := Fin 1000

-- u is a multiplicative inverse of 1000 modulo m.
def weight (u : Nat) (i : Slot) : Int :=
  if i.val < 6 then (u : Int)^(6-i.val) else (1000 : Int)^(i.val-6)

def one (m u : Nat) (r : Int) (i : Slot) (a : Digit) : Int :=
  (r + weight u i * a.val) % (m : Int)

def two (m u : Nat) (r : Int) (i j : Slot) (a b : Digit) : Int :=
  (r + weight u i * a.val + weight u j * b.val) % (m : Int)

-- r is the entire unchanged contribution, including any number of zero slots.
def Detects (m u : Nat) : Prop :=
  (∀ (r : Int) (i : Slot) (a b : Digit), a ≠ b → one m u r i a ≠ one m u r i b) ∧
  (∀ (r : Int) (i j : Slot) (a b : Digit), i ≠ j → a ≠ b →
    two m u r i j a b ≠ two m u r i j b a)

def Admissible (m : Nat) : Prop :=
  2 ≤ m ∧ Nat.Coprime m 1000 ∧ ∃ u : Nat, 1000*u % m = 1 ∧ Detects m u

private theorem cancel (w : Int) (unit : Nat.Coprime 1003 w.natAbs)
    (a b : Digit) (ne : a ≠ b) : w*((a.val : Int)-b.val) % 1003 ≠ 0 := by
  intro h
  have hd := Int.natAbs_dvd_natAbs.mpr (Int.dvd_of_emod_eq_zero h)
  rw [Int.natAbs_mul] at hd
  have hdiv := unit.dvd_of_dvd_mul_left hd
  have hne : a.val ≠ b.val := fun e => ne (Fin.ext e)
  have hp : 0 < ((a.val : Int)-b.val).natAbs := by omega
  have := Nat.le_of_dvd hp hdiv
  omega

set_option maxHeartbeats 1500000 in
private theorem units :
    (∀ i : Slot, Nat.Coprime 1003 (weight 334 i).natAbs) ∧
    (∀ i j : Slot, i ≠ j → Nat.Coprime 1003 (weight 334 i-weight 334 j).natAbs) := by
  decide +kernel

theorem detects1003 : Detects 1003 334 := by
  constructor
  · intro r i a b ne e
    unfold one at e
    have h := Int.emod_eq_emod_iff_emod_sub_eq_zero.mp e
    apply cancel _ (units.1 i) a b ne
    rw [Int.mul_sub]
    rw [Int.add_sub_add_left] at h
    exact h
  · intro r i j a b hij hab e
    unfold two at e
    have h := Int.emod_eq_emod_iff_emod_sub_eq_zero.mp e
    apply cancel _ (units.2 i j hij) a b hab
    rw [Int.sub_mul, Int.mul_sub, Int.mul_sub]
    have eq : r + weight 334 i * a.val + weight 334 j * b.val -
        (r + weight 334 i * b.val + weight 334 j * a.val) =
        weight 334 i * a.val - weight 334 i * b.val -
        (weight 334 j * a.val - weight 334 j * b.val) := by omega
    rw [eq] at h
    exact h

theorem admissible1003 : Admissible 1003 :=
  ⟨by decide, by decide, 334, by decide, detects1003⟩

-- Smaller moduli lose a digit at the units slot. For 1001 the slots
-- k = 0 and k = 2 have identical weights regardless of the inverse.
theorem lower_bound (m : Nat) (h : Admissible m) : 1003 ≤ m := by
  obtain ⟨hm,hc,u,_,sub,swap⟩ := h
  by_cases small : m < 1000
  · let d : Digit := ⟨m,small⟩
    have ne : d ≠ 0 := by
      intro e
      have := congrArg Fin.val e
      change m = 0 at this
      omega
    exfalso
    apply sub 0 6 d 0 ne
    change (0 + (1:Int) * (m:Int)) % (m:Int) = (0 + 1 * 0) % (m:Int)
    simp
  by_cases high : 1003 ≤ m
  · exact high
  have casesM : m = 1000 ∨ m = 1001 ∨ m = 1002 := by omega
  rcases casesM with e|e|e <;> subst m
  · exact False.elim ((by decide : ¬ Nat.Coprime 1000 1000) hc)
  · exfalso
    apply swap 0 6 8 1 0 (by decide) (by decide)
    rfl
  · exact False.elim ((by decide : ¬ Nat.Coprime 1002 1000) hc)

theorem optimal1003 : Admissible 1003 ∧ ∀ m : Nat, Admissible m → 1003 ≤ m :=
  ⟨admissible1003, lower_bound⟩
end Tau1000
