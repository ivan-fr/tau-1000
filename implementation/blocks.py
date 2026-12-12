"""Profil B1000 v2. Python 3.10+, arithmétique rationnelle, sans dépendance."""
from fractions import Fraction as F
import re

B = 1000
TAU = F("365.2422") * 86400
SAT = F(1, 10**8)
MSAT = SAT / 1000
LIMIT = 4096  # bornes locales de ressources, pas des limites du modèle
TOKEN = re.compile(r"([0-9]{3})E(\+0|[+-][1-9][0-9]{0,4})")


def rational(x):
    if type(x) not in (int, F):
        raise TypeError("utiliser int ou Fraction, sans conversion flottante")
    return F(x)


def grid(k):
    if type(k) is not int or abs(k) > LIMIT:
        raise ValueError("indice hors profil")
    return F(B)**k


def split(x):
    """Renvoie le signe et la liste décroissante (coefficient, indice)."""
    x = rational(x)
    n, d = abs(x.numerator), x.denominator
    j = 0
    while d > 1:
        from math import gcd
        g = gcd(d, B)
        if g == 1:
            raise ValueError("développement infini")
        j -= 1
        if j < -LIMIT:
            raise ValueError("indice hors profil")
        n, d = n*(B//g), d//g
    digits = []
    while n:
        if j > LIMIT:
            raise ValueError("indice hors profil")
        n, digit = divmod(n, B)
        if digit:
            digits.append((digit, j))
        j += 1
    return "-" if x < 0 else "", digits[::-1]


def encode(x):
    sign, digits = split(x)
    return sign + (" ".join(f"{c:03d}E{3*k:+d}" for c, k in digits) or "000E+0")


def decode(s):
    if len(s) > 12*(2*LIMIT+1):
        raise ValueError("entrée trop longue")
    if s == "000E+0":
        return F(0)
    neg = s.startswith("-")
    last, value = LIMIT+1, F(0)
    for word in s[int(neg):].split(" "):
        m = TOKEN.fullmatch(word)
        if not m or m[1] == "000":
            raise ValueError("bloc invalide")
        k, rest = divmod(int(m[2]), 3)
        if rest or k >= last:
            raise ValueError("exposant ou ordre invalide")
        value += int(m[1])*grid(k)
        last = k
    return -value if neg else value


def engineering(x):
    sign, terms = split(x)
    if not terms:
        return "0E+0"
    hi, lo = terms[0][1], terms[-1][1]
    digits = {k:c for c,k in terms}
    tail = "".join(f"{digits.get(i,0):03d}" for i in range(hi-1, lo-1, -1)).rstrip("0")
    return sign + str(digits[hi]) + ("."+tail if tail else "") + f"E{3*hi:+d}"


def calculate(left, op, right):
    a, b = decode(left), decode(right)
    if op == "+":
        return encode(a+b)
    if op == "-":
        return encode(a-b)
    if op == "*":
        return encode(a*b)
    if op == "/":
        return encode(a/b)  # refus si le quotient n'est pas fini en base 1000
    raise ValueError("opération inconnue")


def shift(s, k):
    return encode(decode(s)*grid(k))


def quantize(x, q):
    """Plus proche, égalités au pair. Renvoie (nombre de pas, erreur signée)."""
    x, q = rational(x), rational(q)
    if q <= 0:
        raise ValueError("quantum non positif")
    n = round(x/q)
    return n, n*q-x


def settle(x, q=SAT):
    n, error = quantize(x, q)
    if error:
        raise ValueError("hors de la grille de règlement")
    return n


if __name__ == "__main__":
    print("Tau en secondes", encode(TAU))
    for duration in (6000, 90000):
        n, error = quantize(duration, TAU*grid(-2))
        print(duration, "s =", duration/TAU, "Tau, arrondi", encode(n*grid(-2)),
              "Tau, erreur en secondes", encode(error))
    print("123456789 sat =", encode(123456789*SAT), "BTC")
