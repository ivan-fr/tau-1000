import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {U,LIMIT,TAU,parse,decimal,compact,indexed,nearest,check} from '../docs/math.mjs';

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
