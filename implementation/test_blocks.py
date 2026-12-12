from blocks import F, TAU, SAT, MSAT, grid, encode, decode, engineering, calculate, shift, quantize, settle
import random
import unittest


class Profile(unittest.TestCase):
    def test_examples(self):
        for s, text, compact in [
            ("0.00045","450E-6","450E-6"),
            ("0.0045","4E-3 500E-6","4.5E-3"),
            ("1250000000000","1E+12 250E+9","1.25E+12"),
            ("0","0E+0","0E+0"),
            ("-1000.000001","-1E+3 1E-6","-1.000000001E+3")]:
            self.assertEqual(encode(F(s)), text)
            self.assertEqual(decode(text), F(s))
            self.assertEqual(engineering(F(s)), compact)

    def test_strict(self):
        for s in ("", "1", "1E-0", "1E+1", "1000E+0", "-0E+0", "1E+00",
                  "01E+0", "١E+0", "1E+0 1E+0", "1E-3 1E+0", "1E+0 ",
                  "1E+3  1E+0", "1E+0 -2E-3", "1.25E+0","1,25E+0","1E+99999"):
            with self.assertRaises(ValueError):
                decode(s)
        with self.assertRaises(TypeError):
            encode(0.1)

    def test_carry(self):
        self.assertEqual(calculate("999E+0 999E-3", "+", "1E-3"), "1E+3")
        self.assertEqual(calculate("1E+300", "-", "1E+0").count("999E"),100)
        self.assertEqual(calculate("1E+0","/","8E+0"),"125E-3")
        with self.assertRaises(ValueError):
            calculate("1E+0","/","3E+0")
        with self.assertRaises(ZeroDivisionError):
            calculate("1E+0","/","0E+0")

    def test_tau(self):
        self.assertEqual(TAU,F("31556926.08"))
        self.assertEqual(quantize(6000, TAU/10**6), (190,F("-4.1840448")))
        self.assertEqual(quantize(90000, TAU/10**6), (2852,F("0.35318016")))
        for x,y in [(5,2),(7,4),(-5,-2),(-7,-4)]:
            self.assertEqual(quantize(x,2)[0],y)

    def test_asset(self):
        self.assertEqual(encode(SAT), "10E-9")
        self.assertEqual(encode(MSAT), "10E-12")
        self.assertEqual(settle(decode("1E+0 234E-3 567E-6 890E-9")),123456789)
        with self.assertRaises(ValueError):
            settle(decode("1E-9"))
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
