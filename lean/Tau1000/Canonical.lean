import Std

/-! Exact semantics of finite sparse records. Internally the lowest
    exponent comes first. The wire order is its reverse. -/
namespace Tau1000

structure Block where
  k : Int
  c : Nat
  pos : 0 < c
  small : c < 1000

def Above (t : Int) : List Block → Prop
  | [] => True
  | x :: _ => t ≤ x.k

def Ordered : List Block → Prop
  | [] => True
  | x :: xs => Above (x.k + 1) xs ∧ Ordered xs

def mag : List Block → Rat
  | [] => 0
  | x :: xs => (x.c : Rat) * (1000 : Rat)^x.k + mag xs

private theorem scale_block (x : Block) (t : Int) (h : t ≤ x.k) :
    (1000 : Rat)^(-t) * (↑x.c * (1000 : Rat)^x.k) =
      ((x.c * 1000^(x.k-t).toNat : Nat) : Rat) := by
  rw [Rat.natCast_mul, Rat.natCast_pow, ← Rat.mul_assoc, Rat.mul_comm _ (↑x.c),
      Rat.mul_assoc, ← Rat.zpow_add (by decide : (1000 : Rat) ≠ 0)]
  have he : -t + x.k = ((x.k-t).toNat : Int) := by omega
  rw [he, Rat.zpow_natCast]
  rfl

-- Clearing a lower bound on the indices produces a natural number.
theorem scaled_nat (xs : List Block) (o : Ordered xs) (t : Int) (h : Above t xs) :
    ∃ n : Nat, (1000 : Rat)^(-t) * mag xs = ↑n := by
  induction xs with
  | nil => exact ⟨0, by simp [mag]⟩
  | cons x xs ih =>
    obtain ⟨hx,ho⟩ := o
    change t ≤ x.k at h
    have ht : Above t xs := by
      cases xs <;> simp [Above] at * <;> omega
    obtain ⟨n,hn⟩ := ih ho ht
    exact ⟨x.c * 1000^(x.k-t).toNat+n,
      by rw [mag, Rat.mul_add, scale_block x t h, hn, Rat.natCast_add]⟩

private theorem multiple (xs : List Block) (o : Ordered xs) (t : Int)
    (h : Above (t+1) xs) :
    ∃ n : Nat, (1000 : Rat)^(-t) * mag xs = ((1000*n : Nat) : Rat) := by
  obtain ⟨n,hn⟩ := scaled_nat xs o (t+1) h
  have hp : (1000 : Rat)^(-t) = 1000 * (1000 : Rat)^(-(t+1)) := by
    conv => lhs; arg 2; rw [show -t = 1 + -(t+1) by omega]
    rw [Rat.zpow_add (by decide : (1000 : Rat) ≠ 0), Rat.zpow_one]
  refine ⟨n, ?_⟩
  rw [hp, Rat.mul_assoc, hn, Rat.natCast_mul]
  rfl

private theorem head_digit (x : Block) (xs : List Block) (o : Ordered (x::xs)) :
    ∃ n : Nat, (1000 : Rat)^(-x.k) * mag (x::xs) = ((x.c+1000*n : Nat) : Rat) := by
  obtain ⟨n,hn⟩ := multiple xs o.2 x.k o.1
  refine ⟨n, ?_⟩
  rw [mag, Rat.mul_add, scale_block x x.k (by omega), hn]
  simp

private theorem head_forced (x : Block) (xs ys : List Block) (o : Ordered (x::xs))
    (p : Ordered ys) (e : mag (x::xs) = mag ys) : ¬ Above (x.k+1) ys := by
  intro h
  obtain ⟨n,hn⟩ := head_digit x xs o
  obtain ⟨m,hm⟩ := multiple ys p x.k h
  rw [e, hm] at hn
  have := Rat.natCast_inj.mp hn
  have := x.pos
  have := x.small
  omega

theorem magnitude_unique {xs ys : List Block} (o : Ordered xs) (p : Ordered ys)
    (e : mag xs = mag ys) : xs = ys := by
  induction xs generalizing ys with
  | nil =>
    cases ys with
    | nil => rfl
    | cons y ys => exact False.elim (head_forced y ys [] p o e.symm trivial)
  | cons x xs ih =>
    cases ys with
    | nil => exact False.elim (head_forced x xs [] o p e trivial)
    | cons y ys =>
      have h := head_forced x xs (y::ys) o p e
      have g := head_forced y ys (x::xs) p o e.symm
      simp only [Above] at h g
      have hk : x.k = y.k := by omega
      obtain ⟨n,hn⟩ := head_digit x xs o
      obtain ⟨m,hm⟩ := head_digit y ys p
      rw [e, hk, hm] at hn
      have he := Rat.natCast_inj.mp hn
      have hx := x.small
      have hy := y.small
      have hc : x.c = y.c := by omega
      have heq : x = y := by cases x; cases y; simp_all
      subst y
      simp only [mag] at e
      rw [ih o.2 p.2 (Rat.add_left_cancel _ e)]

structure Record where
  negative : Bool
  digits : List Block
  ordered : Ordered digits
  noNegativeZero : digits = [] → negative = false

def value (x : Record) : Rat :=
  if x.negative then -mag x.digits else mag x.digits

private theorem nonnegative (xs : List Block) : 0 ≤ mag xs := by
  induction xs with
  | nil => exact Rat.le_refl
  | cons x xs ih =>
    exact Rat.add_nonneg (Rat.mul_nonneg Rat.natCast_nonneg
      (Rat.le_of_lt (Rat.zpow_pos (by decide : (0 : Rat) < 1000)))) ih

private theorem neg_impossible (xs ys : List Block) (o : Ordered xs)
    (nz : xs = [] → true = false) (e : -mag xs = mag ys) : False := by
  have h := Rat.neg_le_neg (nonnegative ys)
  rw [← e, Rat.neg_neg, Rat.neg_zero] at h
  exact Bool.noConfusion (nz (magnitude_unique (ys := []) o trivial
    (Rat.le_antisymm h (nonnegative xs))))

theorem canonical_unique (a b : Record) (e : value a = value b) : a = b := by
  obtain ⟨s,x,h,u⟩ := a
  obtain ⟨t,y,g,v⟩ := b
  cases s <;> cases t <;> simp only [value, Bool.false_eq_true, ite_false, ite_true] at e
  · have := magnitude_unique h g e
    subst y; rfl
  · exact False.elim (neg_impossible y x g v e.symm)
  · exact False.elim (neg_impossible x y h u e)
  · have he := congrArg (fun z : Rat => -z) e
    simp only [Rat.neg_neg] at he
    have := magnitude_unique h g he
    subst y; rfl
end Tau1000
