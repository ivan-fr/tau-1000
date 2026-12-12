import Tau1000.Triplet

/-! Exact compass arithmetic. All integers count nanodegrees.
    Directions are equal modulo a turn, not as accumulated measurements. -/
namespace Tau1000.Angle

abbrev turn : Int := 360000000000
abbrev half : Int := 180000000000

inductive Axis where
  | E | N | W | S
  deriving Repr, DecidableEq

def origin : Axis → Int
  | .E => 0
  | .N => 90000000000
  | .W => 180000000000
  | .S => 270000000000

def left : Axis → Axis
  | .E => .N
  | .N => .W
  | .W => .S
  | .S => .E

def phase (x : Int) := x % turn

-- The dial retains 360° for a strictly positive exact number of turns.
def display (x : Int) : Int :=
  if phase x = 0 ∧ 0 < x then turn else phase x

def readAt (h : Axis) (d : Int) := display (origin h + d)

-- Euclidean division in Lean vs. truncating remainder in JavaScript.
def short (x : Int) : Int :=
  if phase x > half then phase x - turn else phase x

def offset (h : Axis) (x : Int) := short (x - origin h)

theorem display_spec (x : Int) :
    0 ≤ display x ∧ display x ≤ turn ∧ phase (display x) = phase x ∧
    (display x = turn ↔ phase x = 0 ∧ 0 < x) := by
  unfold display phase turn
  split <;> omega

theorem short_spec (x : Int) :
    -half < short x ∧ short x ≤ half ∧ phase (short x) = phase x := by
  unfold short phase turn half
  split <;> omega

theorem short_unique (x d : Int) (lo : -half < d) (hi : d ≤ half)
    (same : phase d = phase x) : d = short x := by
  obtain ⟨l,u,e⟩ := short_spec x
  unfold phase turn half at *
  omega

theorem shortest (x d : Int) (same : phase d = phase x) :
    (short x).natAbs ≤ d.natAbs := by
  obtain ⟨l,u,e⟩ := short_spec x
  unfold phase turn half at *
  omega

theorem quarter_turn (h : Axis) :
    phase (origin h + 90000000000) = origin (left h) ∧
    phase (origin (left h) - 90000000000) = origin h ∧
    left (left (left (left h))) = h := by
  cases h <;> decide

theorem round_trip (h : Axis) (x : Int) :
    phase (readAt h (offset h x)) = phase x := by
  unfold readAt offset
  rw [(display_spec _).2.2.1]
  have e := (short_spec (x - origin h)).2.2
  unfold phase turn at *
  omega

theorem recover (h : Axis) (d : Int) :
    offset h (readAt h d) = short d := by
  unfold offset readAt
  have e := (display_spec (origin h + d)).2.2.1
  have eq : phase (display (origin h + d) - origin h) = phase d := by
    unfold phase turn at *
    omega
  unfold short
  rw [eq]

theorem change_reference (h k : Axis) (x : Int) :
    offset k (readAt h (offset h x)) = offset k x := by
  have e := round_trip h x
  have eq : phase (readAt h (offset h x) - origin k) = phase (x - origin k) := by
    unfold phase turn at *
    omega
  change short (readAt h (offset h x) - origin k) = short (x - origin k)
  unfold short
  rw [eq]

-- The two successive conditional corrections in the browser's offset().
def jsShort (x : Int) : Int :=
  let r := x.tmod turn
  let s := if r > half then r - turn else r
  if s ≤ -half then s + turn else s

theorem js_agrees (x : Int) : jsShort x = short x := by
  simp only [jsShort, Int.tmod_eq_emod, Int.dvd_iff_emod_eq_zero, short, phase,
    turn, half, show (360000000000 : Int).natAbs = 360000000000 by decide]
  by_cases h : x % 360000000000 > 180000000000 <;>
    simp only [h, ite_true, ite_false] <;> (repeat' first | omega | split)

-- The double remainder in wrap() also handles negative inputs.
theorem js_wrap (x : Int) :
    (x.tmod turn + turn).tmod turn = phase x := by
  rw [Int.tmod_eq_emod_of_nonneg]
  · rw [Int.tmod_eq_emod (a := x)]
    unfold phase turn
    split <;> omega
  · rw [Int.tmod_eq_emod]
    unfold turn
    split <;> omega

-- Normalizing between successive rotations cannot change the final direction.
theorem compose (x a b : Int) :
    phase (display (x + a) + b) = phase (x + (a + b)) := by
  have e := (display_spec (x + a)).2.2.1
  unfold phase turn at *
  omega

-- Four three-digit coefficients in reading order. Omitted blocks denote zero.
abbrev Blocks := Digit × Digit × Digit × Digit

def splitBlocks (m : Nat) : Blocks :=
  (⟨m / 1000000000 % 1000, by omega⟩, ⟨m / 1000000 % 1000, by omega⟩,
   ⟨m / 1000 % 1000, by omega⟩, ⟨m % 1000, by omega⟩)

def join (b : Blocks) : Nat :=
  b.1.val * 1000000000 + b.2.1.val * 1000000 + b.2.2.1.val * 1000 + b.2.2.2.val

theorem join_split (m : Nat) (bound : m < 1000000000000) :
    join (splitBlocks m) = m := by
  simp only [join, splitBlocks]
  omega

theorem split_join (b : Blocks) : splitBlocks (join b) = b := by
  rcases b with ⟨a,b,c,d⟩
  apply Prod.ext
  · apply Fin.ext; simp only [splitBlocks, join]; omega
  apply Prod.ext
  · apply Fin.ext; simp only [splitBlocks, join]; omega
  apply Prod.ext <;> apply Fin.ext <;> simp only [splitBlocks, join] <;> omega

abbrev Signed := Bool × Blocks

def encode (d : Int) : Signed := (decide (d < 0), splitBlocks d.natAbs)

def decode (s : Signed) : Int :=
  if s.1 then -(join s.2 : Int) else (join s.2 : Int)

def canonical (s : Signed) : Prop :=
  (s.1 = true → 0 < join s.2) ∧ -half < decode s ∧ decode s ≤ half

theorem decode_encode (d : Int) (lo : -half < d) (hi : d ≤ half) :
    decode (encode d) = d := by
  unfold half at *
  simp only [decode, encode, join_split d.natAbs (by omega), decide_eq_true_eq]
  split <;> omega

theorem encode_decode (s : Signed) (ok : canonical s) : encode (decode s) = s := by
  rcases s with ⟨neg,b⟩
  have pos := ok.1
  cases neg
  · simp [encode, decode, split_join]
  · have h : 0 < join b := pos rfl
    simp [encode, decode, split_join, h]

-- Exactly one canonical signed record per direction for each fixed reference.
theorem compass_unique (h : Axis) (x : Int) :
    ∃ s : Signed, (canonical s ∧ phase (readAt h (decode s)) = phase x) ∧
      ∀ t : Signed, (canonical t ∧ phase (readAt h (decode t)) = phase x) → t = s := by
  have spec := short_spec (x - origin h)
  let d := offset h x
  have dec : decode (encode d) = d := decode_encode d spec.1 spec.2.1
  refine ⟨encode d, ⟨?_, ?_⟩, ?_⟩
  · unfold canonical
    rw [dec]
    refine ⟨?_, spec.1, spec.2.1⟩
    have lo : -180000000000 < d := spec.1
    have hi : d ≤ 180000000000 := spec.2.1
    simp only [encode, decide_eq_true_eq, join_split d.natAbs (by omega)]
    omega
  · rw [dec]; exact round_trip h x
  · intro s hs
    have eq := hs.2
    unfold readAt at eq
    rw [(display_spec _).2.2.1] at eq
    have same : phase (decode s) = phase (x - origin h) := by
      unfold phase turn at *
      omega
    have e : decode s = d := short_unique _ _ hs.1.2.1 hs.1.2.2 same
    rw [← e, encode_decode s hs.1]

theorem north_example :
    readAt .N (decode (true,21,319,621,503)) = 68680378497 ∧
    encode (offset .N 68680378497) = (true,21,319,621,503) := by decide

end Tau1000.Angle
