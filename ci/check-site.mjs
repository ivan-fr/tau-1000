import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {U,LIMIT,TAU,timeScales,convertTime,parse,decimal,compact,indexed,nearest,check} from '../docs/math.mjs';

const records=execFileSync('python3',['-B','implementation/replay.py'],{encoding:'utf8'}).trim().split('\n').slice(1,-4);
assert.equal(records.length,12999);
for (const row of records){
  const [a,b,r]=row.split(',');
  assert.match(a,/^-?[0-9]{3}E[+-]\d+( [0-9]{3}E[+-]\d+)*$/);
  const x=parse(a);
  assert.equal(parse(b),x);
  assert.equal(compact(x),b);
  assert.equal(indexed(x),a);
  assert.equal(check(x),Number(r));
  assert.equal(parse(decimal(x,true,true)),x);
}
for (const invalid of ['','1E-19','1E+21','2E+0 1E+0','002E-3 001E+0','003E+0 002E+1','012E+0 000E-3','1,2.3','<a>','NaN']){
  assert.throws(()=>parse(invalid));
}
assert.equal(parse(decimal(LIMIT-1n)),LIMIT-1n);
assert.equal(indexed(parse('999.999')+parse('0.001')),'001E+3');
assert.equal(nearest(6000n*U,TAU/1000000n),190n);
assert.equal(nearest(90000n*U,TAU/1000000n),2852n);
assert.equal(nearest(5n,2n),2n);
assert.equal(nearest(7n,2n),4n);
console.log('Web arithmetic matches all 12,999 reference vectors.');

assert.equal(timeScales.year,TAU);
assert.equal(timeScales.week,7n*timeScales.day);
assert.equal(timeScales.day,24n*timeScales.hour);
assert.equal(timeScales.hour,60n*timeScales.minute);
assert.equal(timeScales.minute,60n*timeScales.second);
assert.equal(timeScales.second,U);
for(const [scale,base] of Object.entries(timeScales)){
  for(const k of [-1,-2,-3]){
    const tick=base/(1000n**BigInt(-k));
    for(const n of [0n,base/2n,base,base*2n]){
      assert.deepEqual(convertTime(n,scale,k),{blocks:n*U/base,rounded:n,error:0n});
    }
    assert.equal(convertTime(tick/2n,scale,k).error,-tick/2n);
    assert.equal(convertTime(3n*tick/2n,scale,k).error,tick/2n);
  }
}
assert.equal(indexed(convertTime(43200n*U,'day',-3).blocks),'500E-3');
assert.equal(indexed(convertTime(46014n*U,'day',-3).blocks),'532E-3 569E-6 444E-9');
assert.throws(()=>convertTime(LIMIT-1n,'second',-3),/timeOverflow/);
assert.throws(()=>convertTime(U,'constructor',-2),/range/);
console.log('All six references and three rounding steps passed.');
