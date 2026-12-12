from indexed_blocks import *
from blocks import TAU, SAT, settle, quantize
from itertools import combinations
import random
import unittest


class Tests(unittest.TestCase):
    def test_examples(self):
        for s in ('45280912','0.042750','12.008405','0.000000315','0','-0.1','2.4E+12'):
            self.assertEqual(read_compact(engineering(F(s))),F(s))
        for bad in ('1.0E+0','0.1E+0','01E+3','1E-0','1E+5','1,2E-3','1.E+0','-0E+0'):
            self.assertRaises(ValueError,read_compact,bad)

    def test_column_arithmetic(self):
        rng = random.Random(1003)
        for _ in range(1200):
            a,b = (rng.randint(-10**10,10**10)*grid(rng.randint(-9,9)) for j in range(2))
            self.assertEqual(read_compact(engineering(a)),a)
            for op,x in [('+',a+b),('-',a-b),('*',a*b)]:
                self.assertEqual(columns(encode(a),op,encode(b)),encode(x))
        self.assertEqual(columns('001E+300','-','001E+0').count('999E'),100)
        self.assertEqual(columns('001E-3','-','001E-3'),'000E+0')

    def test_all_differences(self):
        for m,width in ((1003,12),(1009,16),(1009,83)):
            self.assertEqual(next(n for n in range(2,1010) if detects(n,width)),m)
        for i,j in combinations(range(-6,7),2):
            weight = pow(1000,i,1003)-pow(1000,j,1003)
            for delta in range(1,1000):
                self.assertNotEqual(delta*weight%1003,0)
        for i in range(-6,7):
            self.assertEqual(len({d*pow(1000,i,1003)%1003 for d in range(1000)}),1000)
        self.assertEqual(residue('001E+6',1001),residue('001E+0',1001))
        self.assertFalse(detects(1003,16))
        self.assertFalse(detects(1009,84))
        self.assertEqual(residue('059E+48',1003,0,16),residue('059E+0',1003,0,16))

    def test_case_studies(self):
        self.assertEqual(TAU,F(788923152,25))
        self.assertEqual(encode(49307697/TAU),'001E+0 562E-3 500E-6')
        self.assertRaises(ValueError,encode,6000/TAU)
        self.assertEqual(settle(F('0.01234567')),1234567)
        self.assertEqual(columns('104E+3 280E+0 750E-3','*','012E-3 345E-6 670E-9'),
                         encode(F('1287.4157268525')))
        self.assertEqual(quantize(F('1287.4157268525'),F('0.01'))[0],128742)
        for n in range(100000):
            self.assertEqual((n*grid(-3)/SAT).denominator==1,n%10==0)


if __name__=='__main__':
    unittest.main()
