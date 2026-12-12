import Tau1000.Canonical
namespace Tau1000

private theorem split_step (n : Nat) (k : Int) :
    (n : Rat) * (1000 : Rat)^k =
    ((n%1000 : Nat) : Rat) * 1000^k + ((n/1000 : Nat) : Rat) * 1000^(k+1) := by
  have hn := congrArg (fun t : Nat => (t : Rat)) (Nat.mod_add_div n 1000)
  simp only [Rat.natCast_add, Rat.natCast_mul, Rat.natCast_ofNat] at hn
  rw [← hn, Rat.add_mul, Rat.zpow_add (by decide : (1000 : Rat) ≠ 0), Rat.zpow_one,
    Rat.mul_comm 1000 ((n/1000 : Nat) : Rat), Rat.mul_assoc, Rat.mul_comm 1000]

theorem natural_blocks (n : Nat) (k : Int) :
    ∃ xs : List Block, Ordered xs ∧ Above k xs ∧ mag xs = ↑n * (1000 : Rat)^k := by
  induction n using Nat.strongRecOn generalizing k with
  | ind n ih =>
    by_cases hz : n = 0
    · subst n
      exact ⟨[],trivial,trivial, by simp [mag]⟩
    obtain ⟨xs,o,h,e⟩ := ih (n/1000) (Nat.div_lt_self (by omega) (by decide)) (k+1)
    rw [split_step, ← e]
    by_cases z : n%1000 = 0
    · refine ⟨xs,o,?_,by simp [z, Rat.zero_add]⟩
      cases xs <;> simp only [Above] at * <;> omega
    · let b : Block := ⟨k, n%1000, by omega, by omega⟩
      exact ⟨b::xs,⟨h,o⟩,Int.le_refl k,rfl⟩

private theorem rescale_decimal (p : Nat) :
    (100 : Rat)^p * (1000 : Rat)^(-(p:Int)) = (10 : Rat)^(-(p:Int)) := by
  induction p with
  | zero => simp
  | succ p ih =>
    have step : -((p+1 : Nat):Int) = -(p:Int) + (-1) := by omega
    rw [step, Rat.pow_succ, Rat.zpow_add (by decide : (1000 : Rat) ≠ 0),
        Rat.zpow_add (by decide : (10 : Rat) ≠ 0), ← ih, Rat.mul_assoc,
        ← Rat.mul_assoc 100, Rat.mul_comm 100, Rat.mul_assoc _ 100,
        show (100 : Rat) * (1000 : Rat)^(-1 : Int) = (10 : Rat)^(-1 : Int) by decide +kernel,
        Rat.mul_assoc]

def decimal (neg : Bool) (n p : Nat) : Rat :=
  let v := (n : Rat) * (10 : Rat)^(-(p:Int))
  if neg then -v else v

-- Constructibility and injectivity give the full existence/uniqueness claim.
theorem decimal_unique (neg : Bool) (n p : Nat) :
    ∃ r : Record, value r = decimal neg n p ∧
      ∀ s : Record, value s = decimal neg n p → s = r := by
  obtain ⟨xs,o,_,e⟩ := natural_blocks (n*100^p) (-(p:Int))
  rw [Rat.natCast_mul, Rat.natCast_pow, Rat.natCast_ofNat,
      Rat.mul_assoc, rescale_decimal] at e
  let r : Record := ⟨if xs.isEmpty then false else neg, xs, o, by
    intro h; simp [h]⟩
  have goal : value r = decimal neg n p := by
    unfold decimal
    rw [← e]
    cases xs <;> cases neg <;> simp [value, r, mag]
  exact ⟨r,goal,fun s h => canonical_unique s r (h.trans goal.symm)⟩
end Tau1000
