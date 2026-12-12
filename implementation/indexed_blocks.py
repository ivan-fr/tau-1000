"""Strict engineering codec, direct digit operations and optional residue check."""
from math import gcd
import re
from blocks import F, B, LIMIT, grid, encode, decode, split, engineering

COMPACT = re.compile(r"(-?)([1-9][0-9]{0,2})(?:\.([0-9]*[1-9]))?E(\+0|[+-][1-9][0-9]{0,4})")


def read_compact(text):
    if text == "0E+0":
        return F(0)
    if len(text) > 6*LIMIT+12:
        raise ValueError("input beyond resource limit")
    m = COMPACT.fullmatch(text)
    if not m:
        raise ValueError("noncanonical mantissa")
    sign, head, tail, exponent = m.groups()
    k, r = divmod(int(exponent), 3)
    tail = tail or ""
    if r or k-(len(tail)+2)//3 < -LIMIT:
        raise ValueError("invalid exponent or span")
    x = int(head)*grid(k)
    for i in range(0, len(tail), 3):
        x += int(tail[i:i+3].ljust(3, '0'))*grid(k-1-i//3)
    return -x if sign else x


def terms(text):
    # Validation and canonical input conversion delegated to the basic codec.
    sign, digits = split(decode(text))
    return {i: -a if sign else a for a, i in digits}


def normalize(raw):
    """Normalize signed columns. A negative final carry triggers sign reversal."""
    if not raw:
        return '000E+0'
    lo, hi = min(raw), max(raw)
    for direction in (1, -1):
        q, digits = 0, []
        for j in range(lo, hi+1):
            q, d = divmod(q+direction*raw.get(j, 0), B)
            if d:
                digits.append((j,d))
        if q < 0:
            continue
        j = hi
        while q:
            j += 1
            q,d = divmod(q, B)
            if d:
                digits.append((j,d))
        if not digits:
            return '000E+0'
        if digits[0][0] < -LIMIT or digits[-1][0] > LIMIT:
            raise ValueError("result outside supported span")
        return ('-' if direction < 0 else '')+' '.join(
            f'{d:03d}E{3*j:+d}' for j,d in reversed(digits))
    raise ArithmeticError


def columns(left, op, right):
    a,b = terms(left),terms(right)
    if op in ('+', '-'):
        return normalize({i:a.get(i,0)+(1 if op=='+' else -1)*b.get(i,0)
                          for i in a.keys() | b.keys()})
    if op == '*':
        c = {}
        for i,x in a.items():
            for j,y in b.items():
                c[i+j] = c.get(i+j,0)+x*y
        return normalize(c)
    raise ValueError("unknown operation")


def residue(text, modulus=1003, low=-6, high=6):
    if not 0 <= high-low or modulus < 2 or gcd(B,modulus)!=1:
        raise ValueError("invalid window or modulus")
    t = terms(text)
    if any(not low<=i<=high for i in t):
        raise ValueError("outside window")
    return sum(abs(v)*pow(B,i,modulus) for i,v in t.items()) % modulus


def detects(modulus, span):
    return (modulus >= B and gcd(B,modulus)==1 and
            all(modulus//gcd(pow(B,d,modulus)-1,modulus) >= B
                for d in range(1,span+1)))


if __name__ == '__main__':
    for s in ('45280912','0.042750','12.008405','0.000000315','0.01234567'):
        value = F(s)
        print(s, encode(value), engineering(value), residue(encode(value)), sep=' | ')
    for span in (12,15,16,83):
        print('span',span,'minimum modulus',next(m for m in range(2,1010) if detects(m,span)))
