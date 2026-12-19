# Tau-1000 · Indexed base-1000 notation for exact decimals

[![Verify Tau-1000](https://github.com/ivan-fr/tau-1000/actions/workflows/verify.yml/badge.svg)](https://github.com/ivan-fr/tau-1000/actions/workflows/verify.yml)
[![DOI 10.5281/zenodo.25119601](https://zenodo.org/badge/DOI/10.5281/zenodo.25119601.svg)](https://doi.org/10.5281/zenodo.25119601)

**Ivan Bešević** · Independent researcher · [ORCID](https://orcid.org/0009-0004-4124-1465)

**[Read Tau-1000.pdf](Tau-1000.pdf)** · [Download PDF](https://github.com/ivan-fr/tau-1000/raw/main/Tau-1000.pdf) · [Publication on Zenodo](https://zenodo.org/records/25119601)

[LaTeX source](article/main.tex) · [Lean proofs](lean/Tau1000) · [Verification workflow](.github/workflows/verify.yml)

## [Play with numbers in the interactive lab ↗](https://ivan-fr.github.io/tau-1000/)

Edit a block, try a carry from 999 to 1,000 or take the five-question challenge.
The lab runs entirely in your browser and opens in English. A French version is available via **FR**.

[Explorer](https://ivan-fr.github.io/tau-1000/#explore) · [Time in Tau](https://ivan-fr.github.io/tau-1000/#time) · [Bitcoin](https://ivan-fr.github.io/tau-1000/#btc) · [Challenges](https://ivan-fr.github.io/tau-1000/#quiz)

[Time with a day as the reference](https://ivan-fr.github.io/tau-1000/?scale=day#time) maps 43 200 seconds to **500 mTau**. Switch between a year, week, day, hour, minute and second without changing the input duration. Only the time lab uses these alternative scales. The default year remains 365.2422 days. Choose mTau, µTau or nTau to set the rounding step independently.

**Base 1000 = 10³** determines the block sizes. The optional checksum uses a separate modulus to detect copy errors.

What if every nonzero group of three decimal digits carried its own scale?
For example, `012E+0 008E-3 405E-6` denotes twelve units, eight thousandths
and 405 millionths. The compact rendering is `12.008405E+0`.

| Exact input | Indexed | Engineering | Check modulo 1003 |
|---|---|---|---:|
| 12.008 | `012E+0 008E-3` | `12.008E+0` | 678 |
| 45280912 | `045E+6 280E+3 912E+0` | `45.280912E+6` | 477 |
| 0.042750 | `042E-3 750E-6` | `42.75E-3` | 738 |
| 12.008405 | `012E+0 008E-3 405E-6` | `12.008405E+0` | 723 |
| 0.000000315 | `315E-9` | `315E-9` | 657 |

Every indexed block uses exactly three decimal digits, including the first.
For instance 8 is `008E+0` and 12 is `012E+0`. Missing positions still mean zero.
The compact engineering form omits leading zeros. Each nonzero block runs from 001 to 999. Exponents are strictly decreasing
multiples of three. A leading minus applies to the whole record. Zero is
`000E+0`. Keep the unit, measurement resolution and rounding policy separate.

## Support Tau-1000 · τ³

**τ³ (Tau Cubed)** is a BRC-20 token inspired by the three digits in each Tau-1000 block. [Check the mint status on UniScan](https://uniscan.cc/brc20/%CF%84%C2%B3).

If supply remains, you can mint to your own Bitcoin wallet. Network fees apply. The author receives no direct tip from a mint. You can also support the project by [starring this repository](https://github.com/ivan-fr/tau-1000) or sharing an example from the [interactive lab](https://ivan-fr.github.io/tau-1000/).

## What Lean 4 proves

| Theorem | Scope |
|---|---|
| [`pack_unpack` and `unpack_pack`](lean/Tau1000/Triplet.lean) | The three decimal digits and the base-1000 coefficient determine one another exactly. |
| [`canonical_unique`](lean/Tau1000/Canonical.lean) | Any two canonical signed records with the same rational value are equal. Indices range over all integers. |
| [`decimal_unique`](lean/Tau1000/Existence.lean) | For every sign and all natural numbers n and p, exactly one record has value ±n × 10⁻ᵖ. This includes zero. |
| [`detects1003`](lean/Tau1000/Residue.lean) | Every single substitution and every exchange of two unequal block values changes the check on indices −6 through +6. |
| [`optimal1003`](lean/Tau1000/Residue.lean) | In the stated family of positional checks, 1003 is admissible and every admissible modulus is at least 1003. |

The internal Lean list starts at the least significant block, reversing
display order. The proofs use Lean 4.36.0 and its standard library.
The [axiom audit](lean/expected.txt) records the exact dependencies.
The article's other results, the text parser and the human factors
hypotheses are outside these formal proofs.

### Why 1003?

For a magnitude with digits $a_k$ consider the residue

$$
R_m(a) = \sum_{k=-6}^{6} a_k 1000^k \pmod m.
$$

Here $m$ is an integer at least two coprime to 1000. Negative powers use
the modular inverse. An omitted slot has digit zero. The check field,
sign, unit and window remain fixed. A change to one digit includes
insertion into a gap or deletion. Swapping unequal digits includes moving
a block into a gap. Multi-error correction and authentication are out of scope.

* Any modulus below 1000 loses a substitution at the units position.
* 1000 and 1002 share factors with the base. For 1001, weights at
  indices 0 and 2 coincide.
* For 1003 the inverse of 1000 is 334. Each weight and each pairwise
  difference of distinct weights in this window is coprime to 1003.
  A nonzero digit difference has magnitude at most 999, so it cannot
  cancel either factor.

In Lean, `one` and `two` add an arbitrary unchanged integer contribution
before taking the residue. Thus the statements range over all surrounding
digits without enumerating full records. The finite coprimality certificate
is checked by the kernel. The unrestricted decimal uniqueness proof is
independent of this thirteen-position window.

## Compass notation in the [Degree Lab](https://ivan-fr.github.io/tau-1000/angles/)

The [Lean model](lean/Tau1000/Angle.lean) counts integer nanodegrees.
East, North, West and South correspond to 0°, 90°, 180° and 270°.
Positive turns go counterclockwise. For example, the kernel checks both
directions of the conversion

`N − 021° · 319 m° · 621 µ° · 503 n°` = `68.680378497°`.

* `quarter_turn` verifies the four axes and their order. `compose` verifies
  that wrapping between rotations preserves the resulting direction.
* `shortest` minimizes the absolute offset. The interval (−180°, 180°]
  resolves the half-turn tie in favor of +180°.
* `compass_unique` proves that **for each fixed reference** every direction
  has exactly one canonical signed four-block record. Zero has no negative
  sign. Omitted blocks count as zero. Each coefficient uses the existing
  three-digit encoding.
* `round_trip`, `recover` and `change_reference` distinguish a direction
  modulo 360° from an accumulated angle. The needle cannot distinguish
  0°, 360° and 720°. The display keeps 360° for positive whole turns.
* `js_agrees` and `js_wrap` prove the remainder formulas using truncating
  division, including negative inputs. The JavaScript parser, SVG rendering
  and floating-point coordinates are outside the kernel proof.

## Reproduce the checks

Install Python 3.10 or later, Julia 1.11 or later, Node.js 22 or later and Lean via elan.
From the repository root run

```sh
python3 -B -m unittest discover -s implementation -v
bash ci/check-lean.sh
bash ci/compare.sh
```

* Python checks parsing, round trips, integer-column arithmetic against
  exact fractions, quantization and 77,922 exchange differences.
* Lean builds the proofs, audits axiom dependencies and independently
  evaluates 12,987 single-block residues for comparison with Python.
  [The compass comparison](ci/check-angles.mjs) also checks the actual
  page functions against 1,564 Lean results across all four references,
  including multiple turns, block boundaries and single-nanodegree steps.
* Julia works from a fixed integer scale and checks substitutions and
  exchanges directly. CI compares the Julia and Python outputs byte for
  byte on 12,999 value records and four window widths.
* The paper job checks the supplied file hashes and compiles the source
  twice using XeLaTeX. For local builds run `tectonic main.tex` in
  [article](article/).

## Run the site locally

Run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` and open
[localhost](http://127.0.0.1:8000/). The demo uses a fixed integer scale of
10⁻¹⁸ and supports indices −6 to +6. Use spaces to group thousands.
Run `node ci/check-site.mjs` to compare browser arithmetic with Python.
CI also tests the four modes in Chrome at a mobile viewport width.

## Applications and limits

The proposed fixed Tau duration is 31,556,926.08 seconds by convention.
A satoshi is `010E-9` BTC. Exact representation does not guarantee exact
conversion between units or admissibility on a settlement grid.
The Python implementation caps absolute block indices at 4096.
No behavioral study or claim of priority is included.

Ivan Bešević proposed the notation and applications. ChatGPT assisted
with mathematical development, software, Lean formalization and writing.
