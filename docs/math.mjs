// Fixed scale for the 13-slot demo. Each tick is 10^-18 of the selected unit.
export const U = 10n**18n, LIMIT = U*10n**21n, TAU = 3155692608n*U/100n;
export const abs = n => n<0n ? -n : n;
export const weight = k => 1000n ** BigInt(k+6);
export const exponent = k => 'E'+(k>=0?'+':'')+(3*k);
export function parse(text) {
  const s=text.trim();
  if (s.length>180) throw Error('range');
  if (s==='000E+0') return 0n;
  const sign=s.startsWith('-') ? -1n : 1n;
  const body=sign===-1n?s.slice(1):s;
  if (body.includes('E') && body.includes(' ')) {
    let n=0n, prev=7;
    for (const token of body.split(' ')) {
      const match=/^([0-9]{3})E(\+0|[+-][1-9][0-9]?)$/.exec(token);
      if(!match || match[1]==='000') throw Error('syntax');
      const k=Number(match[2])/3;
      if(!Number.isInteger(k)||k>=prev||k< -6) throw Error('syntax');
      prev=k;
      n+=BigInt(match[1])*weight(k);
    }
    return sign*n;
  }
  // Accept ordinary input with spaces in the integer part and a single decimal marker.
  const m=/^([0-9]+|[0-9]{1,3}(?:[ \u00a0\u202f][0-9]{3})+)(?:[.,]([0-9]+))?(?:[eE]([+-]?[0-9]{1,2}))?$/.exec(body);
  if(!m) throw Error('syntax');
  const exp=Number(m[3]||0)+18-(m[2]||'').length;
  const digits=BigInt(m[1].replace(/\s/g,'')+(m[2]||''));
  const factor=10n**BigInt(Math.abs(exp));
  if(exp<0 && digits%factor!==0n) throw Error('range');
  const x=exp<0?digits/factor:digits*factor;
  if(x>=LIMIT) throw Error('range');
  return x*sign;
}
export function decimal(n, fr=false, group=false) {
  const x=abs(n);
  const a=String(x/U), b=String(x%U).padStart(18,'0').replace(/0+$/,'');
  return (n<0n?'-':'')+(group?a.replace(/\B(?=(\d{3})+(?!\d))/g,' '):a)+(b?(fr?',':'.')+b:'');
}
export function parts(n) {
  const list=[];
  for(let k=6;k>=-6;k--){
    const c=Number(abs(n)/weight(k)%1000n);
    if(c) list.push({k,c});
  }
  return list;
}
export const triplet = c => String(c).padStart(3,'0');
export function indexed(n){
  return n===0n?'000E+0':(n<0n?'-':'')+parts(n).map(({k,c})=>triplet(c)+exponent(k)).join(' ');
}
export function compact(n){
  if(!n) return '0E+0';
  const [{k,c}]=parts(n);
  const tail=String(abs(n)%weight(k)).padStart(3*(k+6),'0').replace(/0+$/,'');
  return (n<0n?'-':'')+c+(tail?'.'+tail:'')+exponent(k);
}
export function check(n) {
  // 334 is the inverse of 1000 modulo 1003.
  return Number(abs(n)*334n**6n%1003n);
}
export function nearest(n,q){
  const a=abs(n), d=a/q, twice=2n*(a%q);
  return (n<0n?-1n:1n)*(d+(twice>q || (twice===q && d%2n===1n)?1n:0n));
}

// Durations are integer attoseconds. TAU remains the reference year in the paper.
export const timeScales=Object.freeze({
  year:TAU,week:604800n*U,day:86400n*U,hour:3600n*U,minute:60n*U,second:U
});
export function convertTime(duration,scale,k){
  if(!Object.hasOwn(timeScales,scale)||![-1,-2,-3].includes(k)||duration<0n) throw Error('range');
  const tick=timeScales[scale]/1000n**BigInt(-k);
  const count=nearest(duration,tick);
  const blocks=count*weight(k);
  // Rounding at the upper boundary can carry into the fourteenth position.
  if(blocks>=LIMIT) throw Error('timeOverflow');
  return {blocks,rounded:count*tick,error:count*tick-duration};
}
