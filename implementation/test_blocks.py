from blocks import F, TAU, SAT, MSAT, grid, encode, decode, engineering, calculate, shift, quantize, settle
import random
import unittest


class Profile(unittest.TestCase):
    def test_examples(self):
        for s, text, compact in [
            ("0.00045","450E-6","450E-6"),
            ("0.0045","004E-3 500E-6","4.5E-3"),
            ("1250000000000","001E+12 250E+9","1.25E+12"),
            ("0","000E+0","0E+0"),
            ("-1000.000001","-001E+3 001E-6","-1.000000001E+3")]:
            self.assertEqual(encode(F(s)), text)
            self.assertEqual(decode(text), F(s))
            self.assertEqual(engineering(F(s)), compact)

    def test_fixed_width(self):
        for c in range(1000):
            self.assertEqual(encode(c), f"{c:03d}E+0")
        for value,text in [("12.008","012E+0 008E-3"),("-8","-008E+0"),
                           ("1000008","001E+6 008E+0"),("0.000012","012E-6")]:
            self.assertEqual(encode(F(value)),text)
            self.assertEqual(decode(text),F(value))
        for bad in ("8E+0","12E+0","0E+0","000E-3","008E+0 000E-3",
                    "012E+0 8E-3","-000E+0","0008E+0"):
            with self.assertRaises(ValueError):
                decode(bad)
        self.assertEqual(engineering(F("12.008")),"12.008E+0")

    def test_strict(self):
        for s in ("", "1", "001E-0", "001E+1", "1000E+0", "-000E+0", "001E+00",
                  "01E+0", "00١E+0", "001E+0 001E+0", "001E-3 001E+0", "001E+0 ",
                  "001E+3  001E+0", "001E+0 -002E-3", "1.25E+0","1,25E+0","001E+99999"):
            with self.assertRaises(ValueError):
                decode(s)
        with self.assertRaises(TypeError):
            encode(0.1)

    def test_carry(self):
        self.assertEqual(calculate("999E+0 999E-3", "+", "001E-3"), "001E+3")
        self.assertEqual(calculate("001E+300", "-", "001E+0").count("999E"),100)
        self.assertEqual(calculate("001E+0","/","008E+0"),"125E-3")
        with self.assertRaises(ValueError):
            calculate("001E+0","/","003E+0")
        with self.assertRaises(ZeroDivisionError):
            calculate("001E+0","/","000E+0")

    def test_tau(self):
        self.assertEqual(TAU,F("31556926.08"))
        self.assertEqual(quantize(6000, TAU/10**6), (190,F("-4.1840448")))
        self.assertEqual(quantize(90000, TAU/10**6), (2852,F("0.35318016")))
        for x,y in [(5,2),(7,4),(-5,-2),(-7,-4)]:
            self.assertEqual(quantize(x,2)[0],y)

    def test_asset(self):
        self.assertEqual(encode(SAT), "010E-9")
        self.assertEqual(encode(MSAT), "010E-12")
        self.assertEqual(settle(decode("001E+0 234E-3 567E-6 890E-9")),123456789)
        with self.assertRaises(ValueError):
            settle(decode("001E-9"))
        for k in range(-6,7):
            for c in range(1,1000):
                self.assertEqual(decode(encode(c*grid(k))), c*grid(k))
                self.assertEqual((c*grid(k)/SAT).denominator==1,
                                 c % 10**max(0,-8-3*k)==0)

    def test_random(self):
        rng = random.Random(49)
        for _ in range(1000):
            a,b = [rng.randrange(-10**12,10**12)*grid(rng.randrange(-9,10)) for _ in range(2)]
            s,t = encode(a),encode(b)
            self.assertEqual(decode(s),a)
            self.assertEqual(F(engineering(a)),a)
            self.assertEqual(shift(shift(s,3),-3),s)
            for op,expected in [("+",a+b),("-",a-b),("*",a*b)]:
                self.assertEqual(decode(calculate(s,op,t)), expected)


if __name__=="__main__":
    unittest.main()
