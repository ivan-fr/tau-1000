// Run the standalone page's integer functions directly, without its DOM setup.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync(new URL('../docs/angles/index.html',import.meta.url),'utf8');
function section(start,end){
  const i=html.indexOf(start), j=html.indexOf(end,i);
  assert(i>=0 && j>i, start);
  return html.slice(i,j);
}
const api=runInNewContext([
  section('const $=id=>','function writeBlocks'),
  section('const axes=', 'function scale'),
  section('const headings=', 'const help='),
  '({wrap,offset,hybridInput,fromN})'
].join('\n'));
const rows=readFileSync(0,'utf8').trim().split('\n');
assert.equal(rows.length,4*17*23);
for(const row of rows){
  const [h,d,x,delta,...blocks]=row.split(' ').map(BigInt);
  const name={0:'E',90:'N',180:'W',270:'S'}[h];
  const terms=blocks.map((v,i)=>v?String(v).padStart(3,'0')+['°',' m°',' µ°',' n°'][i]:'').filter(Boolean);
  const expected=name+(delta?(delta<0n?' − ':' + ')+terms.join(' · '):'');
  assert.equal(api.wrap(h*1000000000n+d),x,row);
  const text=api.offset(api.fromN(x),Number(h)).text;
  assert.equal(text,expected,row);
  const parsed=api.hybridInput(text,90);
  assert.equal(parsed.h,Number(h));
  // An expression identifies a direction, which can lose full turns.
  assert.equal(parsed.a.n%360000000000n,x%360000000000n,row);
}
console.log('Lean and the degree lab agree on '+rows.length+' compass cases.');
