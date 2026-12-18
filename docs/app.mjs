import {U,LIMIT,timeScales,convertTime,abs,weight,triplet,exponent,parts,parse,decimal,indexed,compact,check} from './math.mjs?v=time-2';
const $=id=>document.getElementById(id);
const paths={
  explore:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  time:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  btc:'<circle cx="12" cy="12" r="10"/><path d="M8 7h6a2.5 2.5 0 0 1 0 5H9h6a2.5 2.5 0 0 1 0 5H8m2-10v10m1-12v2m3-2v2m-3 10v2m3-2v2"/>',
  quiz:'<path d="M8 6h8c3 0 4 2 5 7l1 5q-1 5-7-2H9q-6 7-7 2l1-5q1-7 5-7ZM6 11h4m-2-2v4m7-1h.2M18 10h.2"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-12 12 12)"/><path stroke-width="3" d="M7 9h.01M12 12h.01M17 15h.01M15 7h.01M9 17h.01"/>',
  arrow:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H4v13h1"/>',
  yes:'<path d="m4 12 5 5L20 6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';
const modes=['explore','time','btc','quiz'];
let fr=new URLSearchParams(location.search).get('lang')==='fr';
let mode,unit='s',game;
const params=new URLSearchParams(location.search);
let scale=Object.hasOwn(timeScales,params.get('scale'))?params.get('scale'):'year';
function saveOptions(){
  const url=new URL(location.href);
  if(scale==='year')url.searchParams.delete('scale');
  else url.searchParams.set('scale',scale);
  if(fr)url.searchParams.set('lang','fr');
  else url.searchParams.delete('lang');
  history.replaceState(null,'',url);
}
const t=(a,b)=>fr?a:b;
const show=n=>decimal(n,fr,true);
const data={explore:45280912n*U,time:6000n*U,btc:1234567n*10n**10n};
const colors=['#ffbb90','#cfc3ff','#a9e4cb','#ffdf84','#afd8f6','#ffb9cc'];
const names=()=>t(['Trillions','Billiards','Billions','Milliards','Millions','Milliers','Unités','Millièmes','Millionièmes','Milliardièmes','Billionièmes','Billiardièmes','Trillionièmes'],
['Quintillions','Quadrillions','Trillions','Billions','Millions','Thousands','Units','Thousandths','Millionths','Billionths','Trillionths','Quadrillionths','Quintillionths']);
const tags=['E','P','T','G','M','k','U','m','µ','n','p','f','a'];
const superscript=k=>String(3*k).split('').map(d=>d==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
const random=n=>Math.floor(Math.random()*n);

const examples=()=>({
  explore:['45280912','12.008405','0.00045','2400000000000','8','12'],
  time:['60','6000','86400','90000'],
  btc:['0.00000001','0.01234567','1','0.000000001']
}[mode]);
const descriptions=()=>({
  explore:[t('Explorateur','Explorer'),t('Joue avec les nombres','Play with numbers'),t('Chaque bloc a trois chiffres. Essaie 8 ou 12 pour voir 008 ou 012.','Every block has three digits. Try 8 or 12 to see 008 or 012.')],
  time:[t('Temps','Time'),t('Le temps en Tau','Time in Tau'),t('Choisis ce que vaut un Tau. Change d’échelle pour lire la même durée en blocs de trois chiffres.','Choose how long one Tau lasts. Switch scales to read the same duration in three-digit blocks.')],
  btc:['Bitcoin',t('Du bitcoin au satoshi','Bitcoin to satoshis'),t('Explore les fractions de bitcoin et repère la limite du satoshi entier.','Explore bitcoin fractions and find the smallest whole satoshi.')],
  quiz:[t('Défis','Challenges'),t('À toi de jouer','Your turn'),t('Cinq défis pour reconnaître les blocs, les retenues et les exposants.','Five challenges on reading blocks, carrying digits and reading exponents.')]
});
const unitText=()=>mode==='time'?'Tau':mode==='btc'?'BTC':'';
const valueText=n=>show(n)+(mode==='time'?' s':mode==='btc'?' BTC':'');
const scaleLabels=()=>({
  year:t('1 an','1 year'),week:t('1 semaine','1 week'),day:t('1 jour','1 day'),
  hour:t('1 heure','1 hour'),minute:'1 min',second:'1 s'
});
function scalePicker(){
  const options=Object.entries(scaleLabels()).map(([key,label])=>
    '<label><input type="radio" name="scale" value="'+key+'" '+(key===scale?'checked':'')+'><span>'+label+'</span></label>');
  return '<fieldset class="scales"><legend>1 Tau =</legend><div>'+options.join('')+
    '</div></fieldset><dl id="equivalents" aria-live="polite"></dl>';
}
function showScale(){
  const base=timeScales[scale];
  const year=scale==='year'?t('365,2422 jours · ','365.2422 days · '):'';
  $('equivalents').innerHTML=['Tau','mTau','µTau','nTau'].map((name,i)=>
    '<div'+(i && i===$('resolution').selectedIndex+1?' class="chosen"':'')+'><dt>1 '+name+
    '</dt><dd>'+(i?'':year)+show(base/1000n**BigInt(i))+' s</dd></div>').join('');
}
// Keep the visible bottom reachable when the new result is shorter than the
// old one. Release the extra space as the reader scrolls back up. Never snap
// the viewport back with scrollTo, which would interrupt a swipe.
function reserveViewport(){
  document.body.style.minHeight=scrollY>0 ? Math.ceil(scrollY+document.documentElement.clientHeight)+'px' : ''
}
document.addEventListener('click',event=>{
  if(event.target.closest('button,summary,.scales label,header a[href^="#"]'))reserveViewport()
},true)
window.addEventListener('scroll',()=>{
  if(document.body.style.minHeight && scrollY+document.documentElement.clientHeight<parseFloat(document.body.style.minHeight)-1)
    reserveViewport()
},{passive:true})
window.addEventListener('resize',()=>{if(document.body.style.minHeight)reserveViewport()})
function focusQuestion(){
  const heading=$('scoreTitle')||$('lab').querySelector('h2')
  heading.tabIndex=-1
  heading.focus({preventScroll:true})
}
$('skip').onclick=e=>{
  e.preventDefault()
  const target=$('amount')||$('lab').querySelector('h2')
  if(target.id==='amount')target.focus()
  else focusQuestion()
  $('lab').scrollIntoView({block:'start'})
}
function render(){
  mode=modes.includes(location.hash.slice(1))?location.hash.slice(1):'explore';
  document.documentElement.lang=t('fr','en');
  const pages=descriptions();
  $('live').textContent=''
  $('skip').textContent=t('Aller au laboratoire','Skip to the lab')
  $('nav').setAttribute('aria-label',t('Laboratoires','Labs'))
  $('lang').setAttribute('aria-label',t('EN · Switch to English','FR · Passer en français'))
  $('lang').lang=t('en','fr')
  document.title='Tau-1000 · '+pages[mode][0];
  $('nav').innerHTML=modes.map(key=>'<a href="#'+key+'" '+(key===mode?'aria-current="page"':'')+'>'+icon(key)+pages[key][0]+'</a>').join('');
  $('lang').innerHTML=icon('globe')+t('EN','FR');
  $('lang').title=t('Switch to English','Passer en français');
  $('eye').textContent=t('Base 1000 = 10³','Base 1000 = 10³');
  $('title').innerHTML=pages[mode][1]+'<span>.</span>';
  $('subtitle').textContent=pages[mode][2];
  $('paper').textContent=t('Lire le PDF','Read the PDF')+' ↗';
  const enigma=document.querySelector('.enigma-link');
  enigma.title=t('Enigma 2027 · Compte à rebours Tau','Enigma 2027 · Tau countdown');
  enigma.setAttribute('aria-label',enigma.title);
  $('angles').textContent=t('Angles en degrés','Degree lab')+' ↗';
  $('zenodo').textContent=t('Lire le préprint sur Zenodo','Read the preprint on Zenodo')+' ↗';
  $('extra').innerHTML='<details class="tutorial"><summary>'+t('Comment lire les blocs ?','How do I read blocks?')+'</summary><p>'+
    t('Chaque bloc vaut son entier multiplié par la puissance de dix indiquée. Additionne les blocs. Les positions vides valent zéro. Un signe moins initial s’applique à la somme entière.','Multiply each block by its power of ten and add the results. Empty positions count as zero. A leading minus applies to the whole sum.')+'</p><p>'+
    t('Exemple : 012E+0 008E-3 405E-6 donne 12 + 0,008 + 0,000405 = 12,008405. La forme compacte garde le premier exposant et utilise un point.','Example: 012E+0 008E-3 405E-6 means 12 + 0.008 + 0.000405 = 12.008405. The compact form keeps the first exponent and uses a point.')+'</p><p>'+
    t('Essaie 999 puis appuie sur +. Mille unités forment un millier. Le laboratoire couvre les indices −6 à +6. Sépare les milliers par une espace. La virgule et le point indiquent les décimales.','Try 999 and press +. A thousand units make one thousand. The lab covers indices −6 through +6. Group thousands with spaces. Both a comma and a point mark decimals.')+'</p></details><a class="playlink" href="#'+(mode==='quiz'?'explore':'quiz')+'">'+icon(mode==='quiz'?'explore':'quiz')+(mode==='quiz'?t('Retour au labo','Back to the lab'):t('Relever un défi','Try a challenge'))+icon('next')+'</a>';
  if(mode==='quiz'){if(!game)start();else quiz();return}
  const label=mode==='time'?t('Durée en secondes','Duration in seconds'):mode==='btc'?t('Montant en BTC','Amount in BTC'):t('Ton nombre','Your number');
  const roll=t('Au hasard','Random');
  $('lab').innerHTML='<section class="panel"><div class="inner">'+(mode==='time'?scalePicker():'')+'<div class="label"><label for="amount">'+label+'</label>'+
    (mode==='time'?'<label class="rounding">'+t('Arrondi','Round to')+' <select id="resolution"><option value="ms">mTau</option><option value="s">µTau</option><option value="ns">nTau</option></select></label>':'')+
    '</div><div class="input"><input id="amount" autocomplete="off" spellcheck="false" maxlength="180" aria-describedby="hint" inputmode="text"><button id="random" aria-label="'+roll+'" title="'+roll+'" class="primary">'+icon('dice')+'<span>'+roll+'</span></button></div><div class="examples"><span>'+t('Essaie','Try')+'</span>'+
    examples().map((s,i)=>'<button data-example="'+i+'">'+(mode==='time'?['1 min','1 h 40 min','24 h','25 h'][i]:mode==='explore'&&i===3?'2.4E+12':show(parse(s)))+'</button>').join('')+
    (mode==='time'?'<button id="halfTau">½ Tau</button><button id="oneTau">1 Tau</button>':'')+
    '</div><div id="body"></div></div><div id="results" class="results" aria-live="polite"></div></section>';
  if(mode==='time'){
    $('resolution').value=unit;
    showScale();
    $('resolution').onchange=e=>{unit=e.target.value;showScale();read()};
    document.querySelectorAll('input[name=scale]').forEach(radio=>radio.onchange=()=>{
      scale=radio.value;
      saveOptions();
      showScale();
      read();
    });
    $('halfTau').onclick=()=>update(timeScales[scale]/2n);
    $('oneTau').onclick=()=>update(timeScales[scale]);
  }
  $('amount').oninput=read;
  $('amount').placeholder=t('Ex. 12 345,67','e.g. 12 345.67');
  $('amount').onfocus=e=>e.target.select();
  $('amount').onblur=()=>{if(!$('amount').hasAttribute('aria-invalid')) $('amount').value=show(data[mode])};
  $('random').onclick=()=>update(mode==='time'?BigInt(1+random(150000))*U:mode==='btc'?BigInt(1+random(150000000))*10n**10n:randomNumber());
  document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>update(parse(examples()[b.dataset.example])));
  if(mode==='time'){$('amount').value=show(data.time);read()}
  else update(data[mode]);
}
function randomNumber(){
  const k=random(6)-3;
  return BigInt(1+random(999))*weight(k+2)+BigInt(1+random(999))*weight(k+1)+BigInt(1+random(999))*weight(k);
}
function read(){
  try{
    const n=parse($('amount').value);
    if(mode!=='explore' && n<0n)throw Error('negative');
    update(n,false);
    if($('amount').value.includes(',')){
      $('hint').innerHTML=icon('info')+t('Virgule décimale. Valeur lue : ','Comma interpreted as a decimal point. Value: ')+valueText(n);
    }
  }catch(e){
    $('amount').setAttribute('aria-invalid','true');
    $('body').innerHTML='<p class="error" role="alert" id="hint"></p>';
    $('hint').textContent=e.message==='timeOverflow'?t('L’arrondi atteint 10²¹ Tau. Réduis la durée ou change d’échelle.','Rounding reaches 10²¹ Tau. Reduce the duration or change scales.'):e.message==='range'?t('Utilise moins de 10²¹ en valeur absolue et au plus 18 décimales.','Use a magnitude below 10²¹ with up to 18 fractional digits.'):e.message==='negative'?t('Entre une valeur positive ou nulle.','Enter a nonnegative amount.'):t('Essaie 12,008405 ou 012E+0 008E-3 405E-6. Point et virgule indiquent les décimales.','Try 12.008405 or 012E+0 008E-3 405E-6. A point or comma marks decimals.');
    $('results').hidden=true;
  }
}
function result(label,value,copy=false){
  return '<div class="result"><span>'+label+'</span><strong>'+value+'</strong>'+(copy?'<button class="copy" aria-label="'+t('Copier','Copy')+' '+label+'">'+icon('copy')+'</button>':'')+'</div>';
}
function update(n,replace=true){
  const measured=mode==='time'?convertTime(n,scale,{ms:-1,s:-2,ns:-3}[unit]):null;
  data[mode]=n;
  const input=$('amount');
  input.removeAttribute('aria-invalid');
  if(replace) input.value=show(n);
  document.querySelectorAll('[data-example]').forEach(b=>{const selected=parse(examples()[b.dataset.example])===n;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
  let x=n, output='',tip=t('Utilise + et − ou clique sur un bloc pour changer sa valeur.','Use + and − or click a block to change its value.');
  if(mode==='time'){
    const {rounded,error}=measured;
    x=measured.blocks;
    output=result(t('Durée arrondie','Rounded duration'),show(rounded)+' s')+result(t('Erreur signée','Signed error'),(error>0n?'+':'')+show(error)+' s');
    tip='1 Tau = '+scaleLabels()[scale]+' · '+show(timeScales[scale])+' s. '+
      t('Arrondi au pas choisi, au pair en cas d’égalité.','Rounded to the selected step, ties to even.');
  }
  if(mode==='btc'){
    const sat=10n**10n;
    output=result(t('En satoshis','In satoshis'),show(n*100000000n)+' sat')+result(t('Satoshis entiers','Whole satoshis'),n%sat===0n?t('Oui','Yes'):t('Non · fraction de satoshi','No · fractional satoshi'));
    tip=t('1 BTC = 100 000 000 sat. Un satoshi correspond à 10 nBTC.','1 BTC = 100,000,000 sat. One satoshi equals 10 nBTC.');
  }
  const arr=parts(x);
  if(!arr.length)arr.push({c:0,k:0});
  const edit=mode!=='time';
  const markup=arr.map(({k,c},i)=>{
    const name=unitText()?(k===0?'':tags[6-k])+unitText():names()[6-k];
    const btn=d=>edit?'<button class="stepper" data-step="'+d+'" aria-label="'+(d<0?t('Diminuer','Decrease'):t('Augmenter','Increase'))+' '+name+'" '+(abs(x)+BigInt(d)*weight(k)>=LIMIT||(!c&&d<0)?'disabled':'')+'>'+(d<0?'−':'+')+'</button>':'';
    return '<div class="block" data-index="'+k+'" style="--tint:'+colors[i%colors.length]+'"><div class="blockname"><b>'+exponent(k)+'</b>'+name+'</div><div class="number">'+btn(-1)+'<input inputmode="numeric" aria-label="'+name+'" maxlength="3" value="'+triplet(c)+'" '+(edit?'':'readonly style="margin:auto"')+'>'+btn(1)+'</div><div class="expr">'+triplet(c)+' × 10'+superscript(k)+'</div></div>';
  }).join('');
  $('body').innerHTML='<div class="divider">'+icon('arrow')+(x<0n?'<b>− ('+t('somme des blocs','sum of blocks')+')</b>':'')+'</div><div class="blocks" style="--cols:'+Math.min(3,arr.length)+'">'+markup+'</div><div class="note" id="hint">'+icon('info')+tip+'</div>';
  if(edit)document.querySelectorAll('.block').forEach(el=>{
    const k=Number(el.dataset.index), w=weight(k), field=el.querySelector('input');
    const change=delta=>update((x<0n?-1n:1n)*(abs(x)+BigInt(delta)*w));
    el.querySelectorAll('button').forEach(b=>b.onclick=event=>{
      change(b.dataset.step);
      const next=document.querySelector('[data-index="'+k+'"] [data-step="'+b.dataset.step+'"]');
      const replacement=next&&!next.disabled?next:document.querySelector('[data-index="'+k+'"] input')||$('amount');
      // A carry can remove a block. Never open the soft keyboard on a tap.
      if(event.detail===0 || replacement.tagName==='BUTTON')replacement.focus({preventScroll:true});
      $('live').textContent=valueText(data[mode]);
    });
    field.onfocus=()=>field.select();
    field.oninput=()=>{
      const valid=/^[0-9]{1,3}$/.test(field.value)
      field.setCustomValidity(valid?'':t('De 0 à 999','0 to 999'))
      field.setAttribute('aria-invalid',String(!valid))
    };
    field.onkeydown=e=>{
      if(e.key==='Tab'&&field.validity.valid&&Number(field.value)!==Number(field.defaultValue)){
        e.preventDefault()
        field.blur()
        const side=e.shiftKey?-1:1
        const adjacent=document.querySelector('[data-index="'+k+'"] [data-step="'+side+'"]:enabled')
        ;(adjacent||document.querySelector('[data-index="'+k+'"] input')||$('amount')).focus()
      }
      if(e.key==='Enter'&&field.reportValidity()){
        e.preventDefault()
        field.blur()
        const replacement=document.querySelector('[data-index="'+k+'"] input')||$('amount')
        replacement.focus({preventScroll:true})
        $('live').textContent=valueText(data[mode])
      }
      if(e.key==='Escape'){field.value=field.defaultValue;field.setCustomValidity('');field.removeAttribute('aria-invalid');field.select()}
    };
    field.onblur=()=>{
      if(!field.validity.valid){field.value=field.defaultValue;field.setCustomValidity('');field.removeAttribute('aria-invalid');return}
      const delta=Number(field.value)-Number(field.defaultValue);
      if(delta)change(delta);
      else field.value=field.defaultValue;
    };
  });
  const suffix=unitText()?' ('+unitText()+')':'';
  $('results').hidden=false;
  $('results').innerHTML=output+result(t('Forme indexée','Indexed form')+suffix,indexed(x),true)+result(t('Forme compacte','Compact form')+suffix,compact(x),true)+
    (mode==='explore'?'<details class="check"><summary>'+t('Bonus · Comment détecter une erreur de copie ?','Bonus · How can we catch a copying error?')+'</summary><p>'+
    t('La base est toujours 1000 = 10³. Pour vérifier une copie, on utilise un autre nombre, 1003. La clé de ce nombre vaut ','The base is always 1000 = 10³. To check a copy we use a different number, 1003. The check for your number is ')+'<b>'+check(x)+'</b>.</p><p>'+
    t('Avec le modulo 1000, 1 et 1 001 donnent tous deux le reste 1. Avec le modulo 1003, les clés sont 1 et 1 001. Le changement de millier devient visible.','Modulo 1000, both 1 and 1,001 leave remainder 1. Modulo 1003, their checks are 1 and 1,001. Now the change in thousands is visible.')+'</p><p>'+
    t('À signe et unité fixés, cette clé détecte toute modification d’un bloc ou tout échange de deux blocs différents entre les indices −6 et +6. Elle ne couvre pas toutes les erreurs multiples.','With a fixed sign and unit, this check detects any single changed block or swap of unequal blocks in positions −6 to +6. It cannot catch all multiple errors.')+'</p></details>':'');
  document.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{
    const source=b.previousElementSibling;
    try{await navigator.clipboard.writeText(source.textContent);b.innerHTML=icon('yes');$('live').textContent=t('Valeur copiée','Value copied');setTimeout(()=>b.innerHTML=icon('copy'),1500)}
    catch{const r=document.createRange();r.selectNodeContents(source);const s=window.getSelection();s.removeAllRanges();s.addRange(r);$('live').textContent=t('Texte sélectionné. Copie-le manuellement.','Text selected. Copy it manually.')}
  });
}
function shuffle(a){
  for(let i=a.length-1;i>0;i--){const j=random(i+1);[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function start(){
  const n=BigInt(1+random(98))*U+BigInt(1+random(999))*weight(-1);
  const a=BigInt(1+random(99))*weight(-2);
  const k=random(5)-2, c=BigInt(1+random(998)), w=weight(k);
  const b=BigInt(1+random(9))*weight(-1)+BigInt(100+random(899))*weight(-3);
  const f=BigInt(1+random(9))*weight(4);
  game={index:0,answers:[],rounds:[
    {type:0,values:[n,n*1000n,n/1000n,n+U]},
    {type:1,values:[a,a*1000n,a*10n,a/10n]},
    {type:2,values:[1000n*w,999n*w,1001n*w,w],left:c*w,right:(1000n-c)*w},
    {type:3,values:[b,b*1000n,b*10n,b/1000n]},
    {type:4,values:[f,f/1000n,f*1000n,f*1000000n]}
  ].map(q=>({...q,options:shuffle([...q.values])}))};
  quiz();
}
function quiz(){
  const {index,rounds,answers}=game;
  const score=answers.filter((v,i)=>v===rounds[i].values[0]).length;
  // Keep the last question in place so the score appears beside the
  // action that revealed it, even at the bottom of a small viewport.
  const finished=index===rounds.length;
  const round=finished?index-1:index;
  const q=rounds[round],x=q.values[0],answered=answers.length>round,ok=answers[round]===x;
  const label=[
    t('Quel nombre lis-tu ?','Which number is this?'),
    t('Quelle écriture en blocs est exacte ?','Which blocks give this value?'),
    t('Additionne les blocs. Que vaut la somme ?','Add the blocks. What is the result?'),
    t('Quelle forme compacte correspond à ces blocs ?','Which compact form matches these blocks?'),
    t('Quel exposant correspond à ce nombre ?','Which exponent matches this number?')][round];
  const prompt=round===2 ? indexed(q.left)+' + '+indexed(q.right) : (round===1||round===4 ? show(x) : indexed(x));
  const format=[show,indexed,indexed,compact,indexed][round];
  const why=[
    t('E-3 indique des millièmes.','E-3 means thousandths.'),
    t('E-6 indique des millionièmes.','E-6 means millionths.'),
    t('1 000 blocs identiques donnent un bloc du niveau supérieur.','1,000 identical blocks make one block at the next level.'),
    t('Entre E-3 et E-9, les trois chiffres du bloc E-6 sont nuls.','Between E-3 and E-9, the three E-6 digits are zero.'),
    t('Quatre groupes de trois zéros donnent 10¹².','Four groups of three zeros make 10¹².')][round];
  $('lab').innerHTML='<section class="panel inner"><div class="topline"><span class="step">'+t('Défi ','Round ')+(round+1)+' / 5</span><div class="dots">'+rounds.map((r,i)=>'<i class="'+(i<answers.length?(answers[i]===r.values[0]?'right':'wrong'):round===i?'current':'')+'"></i>').join('')+'</div><span class="tag">Score '+score+'/5</span></div><div class="question"><h2>'+label+'</h2><div class="prompt">'+prompt+'</div></div><div class="choices">'+q.options.map((v,i)=>'<button data-answer="'+i+'" class="choice '+(answered?(v===x?'right':v===answers[round]?'wrong':''):'')+'" '+(answered?'disabled':'')+'>'+format(v)+'</button>').join('')+'</div><div class="feedback" aria-live="polite">'+(answered&&!finished?'<p><b>'+(ok?t('Bravo ! ','Correct! '):t('Réponse : ','Answer: '))+format(x)+'</b> · '+why+'</p><button id="next" class="primary">'+(round===4?t('Voir le score','See score'):t('Suite','Next'))+icon('next')+'</button>':'')+'</div></section>';
  if(finished){
    $('lab').querySelector('.feedback').innerHTML='<h2 id="scoreTitle">'+t('Ton score','Your score')+' · '+score+' / 5</h2><button id="restart" class="primary">'+t('Rejouer','Play again')+'</button>';
    $('restart').onclick=()=>{start();focusQuestion()};
    return;
  }
  document.querySelectorAll('[data-answer]').forEach(btn=>btn.onclick=()=>{game.answers.push(q.options[btn.dataset.answer]);quiz();const explanation=document.querySelector('.feedback p');explanation.id='answerFeedback';$('next').setAttribute('aria-describedby',explanation.id);$('next').focus({preventScroll:true})});
  if(answered)$('next').onclick=()=>{game.index++;quiz();focusQuestion()};
}
$('lang').onclick=()=>{
  fr=!fr;
  saveOptions();
  render();
};
window.addEventListener('hashchange',()=>{render();$('title').focus({preventScroll:true})});
render();
