'use strict';
// Render a searchable and printable, self-contained DE–TH edition, using the
// same mission templates, contextual article hints and UI strings as the game.
const E=require('../dist/engine'),W=require('../dist/lessons');
const R=require('../dist/thai');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,'dist',n),'utf8');
const data=n=>fs.readFileSync(path.join(root,'dist','assets',n)).toString('base64');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(2,'0');
const groups={study:'Sprachreise',story:'Geschichte',jobs:'Handlungen',places:'Orte und Zeiten',ui:'Spielhilfe und Menüs'};
const content=[];
let rows=0;
function reading(text){
  const hint=R.read(text);
  assert.ok(hint,'Lautschrift fehlt für '+text);
  return ` <span class="reading" lang="th-Latn">${esc(hint)}</span>`;
}
function group(category,id,title,pairs){
  const titleTh=title[1]?` <span lang="th">${esc(title[1])}</span>${['study','story'].includes(category)?reading(title[1]):''}`:'';
  const html=pairs.map(([label,de,th])=>{
    assert.ok(de&&th&&/[\u0e01-\u0e5b]/.test(th),label+' '+de+' '+th);
    rows++;
    return `<div class="pair"><span class="kind">${esc(label)}</span><div>${esc(de)}</div><div lang="th">${esc(th)}${category==='ui'?'':reading(th)}</div></div>`;
  }).join('\n');
  content.push(`<article id="${id}" data-type="${category}"><h2><small>${esc(groups[category])}</small>${esc(title[0])}${titleTh}</h2>${html}</article>`);
}
for(const k of [1,...W.items.map((_,i)=>i).filter(i=>i!==1)]){
  const [de,,th]=W.items[k],ref=W.reference(k),pairs=[];
  for(const i of [0,1]){
    pairs.push([i?'Ziel':'Abholung',W.ports[0][W.items[k][i+3]],W.ports[2][W.items[k][i+3]]]);
    for(const full of [false,true])pairs.push([full?'Satz':'Kurz',W.sentences(k,0,full)[i],W.sentences(k,2,full)[i]]);
    if(ref)pairs.push([i?'Bezug':'Einführung',ref.notes[i][0],ref.notes[i][2]]);
  }
  pairs.push(['Ergebnis',W.endings[k][0],W.endings[k][2]]);
  group('study','wort-'+pad(k+1),[pad(k+1)+' · '+de,th],pairs);
}
const stories=new Set(),jobs=new Map();
function collect(m,label){
  const a=W.local(m,0),b=W.local(m,2);
  const sig=a.title+'|'+a.reply+'|'+a.tasks.map(t=>t.label).join(' ');
  if(stories.has(sig))return;
  stories.add(sig);
  const pairs=[['Nachricht',a.letter,b.letter]];
  a.tasks.forEach((t,i)=>{
    const thai=b.tasks[i];
    assert.equal(t.at,thai.at);
    if(jobs.has(t.label))assert.equal(jobs.get(t.label),thai.label);
    jobs.set(t.label,thai.label);
    if(m.day<=12)pairs.push(['Auftrag',W.ports[0][t.at]+' · '+t.label,W.ports[2][t.at]+' · '+thai.label]);
  });
  pairs.push(['Antwort',a.reply,b.reply]);
  group('story','szene-'+stories.size,[label+' · '+a.title,b.title],pairs);
}
for(let d=1;d<=12;d++)for(const c of [0,1]){
  const variants=[4,7,10,12].includes(d);
  collect(E.make({day:d,choices:[c,c,c]}),'Tag '+pad(d)+(variants?(c?' B':' A'):''));
}
for(let i=0;i<8;i++)collect(E.make({day:13,focus:i}),'Inselrunde '+pad(i+1));
assert.equal(jobs.size,Object.keys(W.jobs).length);
group('jobs','auftraege',['Aufträge der Reise','ภารกิจในเนื้อเรื่อง'],[...jobs].sort((a,b)=>a[0].localeCompare(b[0],'de')).map(([de,th],i)=>[pad(i+1),de,th]));
group('places','ort',['Die sieben Häfen','ท่าเรือทั้งเจ็ดแห่ง'],W.ports[0].map((n,i)=>[pad(i+1),n,W.ports[2][i]]));
const examples=[['Öffnung',{open:30},[],0],['Frist',{close:45},[],0],['Reihenfolge',{},[1],0],['Wartezeit',{},[],5]];
group('places','zeit',['Beispiele zur Reisezeit','ตัวอย่างเวลาเดินทาง'],examples.map(([label,task,p,w])=>[label,...[0,2].map(l=>W.conditions(task,480,p,w,l))]));
const labels=new Map();
for(const match of read('game.js').matchAll(/\bt\(\s*'([^']*)',\s*'([^']*)',\s*'([^']*)'\)/g)){
  const [,de,,th]=match;
  if(de!==de.trim()||th!==th.trim()||!de||!th)continue;
  labels.set(de+'|'+th,[de,th]);
}
const entries=[...labels.values()].sort(([a],[b])=>a.localeCompare(b,'de'));
group('ui','hilfe',['Ausgewählte Hinweise und Schaltflächen','คำแนะนำและปุ่มในเกม'],entries.map(([de,th],i)=>[String(i+1),de,th]));
const page=`<!doctype html>
<html lang="de-CH">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Inselpost · Deutsch und Thai mit Lautschrift</title><meta name="referrer" content="no-referrer"><link rel="icon" href="data:image/svg+xml;base64,${data('post.svg')}">
<style>
@font-face{font-family:Thai;src:url("data:font/ttf;base64,${data('NotoSansThai-Regular.ttf')}");font-display:swap}
*{box-sizing:border-box}body{background:#f3f5ed;color:#143942;margin:0;font:16px/1.49 system-ui,sans-serif}
[lang="th"]{font-family:Thai,sans-serif;font-weight:400;line-height:1.68;color:#096663}
.reading,h2 .reading{display:block;margin:2px 0;color:#8a441c;font:500 .96rem/1.5 "DejaVu Sans",Arial,sans-serif;overflow-wrap:anywhere}
.hideSounds .reading{display:none}
#sounds[aria-pressed="true"]{background:#ffe9c8;border-color:#bf7432;color:#703711}
#sounds[aria-pressed="true"]::before{content:'✓ '}
.info details{margin-top:10px;border-top:1px solid #a3c8bc;padding-top:9px}
.info summary{cursor:pointer;font-weight:700}.info details p{padding-top:6px}
header{background:#104750;color:#fffdf0;padding:24px 0 26px;border-top:5px solid #f5ad4f}
main,.wrap{width:min(1100px,93vw);margin:auto}
.brand{font-size:13px;font-weight:750;letter-spacing:.095em;display:flex;align-items:center;gap:10px;color:#ffda97;text-transform:uppercase}
.brand img{height:28px}h1{font:600 clamp(28px,4.3vw,44px)/1.2 Georgia,serif;margin:12px 0 5px}h1 span:lang(th){color:#bef2e6;font-size:.82em}
header p{margin:5px 0 0;max-width:78ch;color:#def0ed}
nav{position:sticky;top:0;background:#f3f5edf7;padding:15px 0 8px;z-index:3}
.bar{display:flex;flex-wrap:wrap;gap:9px}
button,select,input{padding:10px 13px;font:inherit;border:1px solid #aac3bd;background:white;border-radius:9px;color:#163e43;min-width:0}
input{flex:1 1 310px}select{flex:0 1 auto;max-width:100%}
button{cursor:pointer;font-weight:600}button:hover{background:#e7efea}button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #b44925}
button.primary{background:#0c6967;border-color:#0c6967;color:white}
.status{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;color:#435d5c;font-size:.87rem;padding:7px 1px 0}
article{background:#fffefa;border:1px solid #d0dbd0;border-radius:14px;margin:8px 0 23px;overflow:hidden;box-shadow:0 3px 8px #103b3b07}
h2{font:700 1.38rem/1.35 Georgia,serif;margin:0;background:#fff3dc;padding:13px 20px}small{color:#9f441f;font:700 .73rem/1.5 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.095em;display:block;margin-bottom:3px}
h2 span{margin-left:.5em;font-size:1.16rem}.pair{display:grid;grid-template-columns:110px 1fr 1fr;padding:12px 20px;gap:0 22px;border-top:1px solid #e0e5df;overflow-wrap:break-word}
.pair:has(.kind):hover{background:#eef8f4}.kind{color:#637472;font-size:.83rem;font-weight:600;align-self:start;padding-top:3px}
.pair>div[lang]{font-size:1.075rem}.info{padding:16px 19px;background:#e1f1ec;border-left:4px solid #20716c;border-radius:4px 10px 10px 4px;margin:5px 0 17px}.info p{margin:0}.info p+p{margin-top:8px}
footer{padding:10px 0 36px;color:#425e5c;font-size:.9rem}
[hidden]{display:none!important}
@media(max-width:720px){.pair{grid-template-columns:1fr;gap:4px;padding:13px 16px}.kind{color:#9e4825}.bar{gap:6px}button,input,select{font-size:15px;padding:9px 10px}select{flex:1 1 140px}button.primary{flex:1}h2{padding:11px 16px}h2 span{display:block;margin:0}.status{font-size:.79rem}nav{padding-top:8px}}
@media print{header{color:#123;background:white;padding:0}header p,nav,.brand,.info{display:none}.pair{grid-template-columns:90px 1fr 1fr;break-inside:avoid;padding:6px}.pair>div[lang]{font-size:11pt}h2{break-after:avoid}article{overflow:visible}body{font-size:10pt}main,.wrap{width:100%}}
</style></head>
<body><header><div class="wrap"><div class="brand"><img src="data:image/svg+xml;base64,${data('post.svg')}" alt=""> Inselpost &nbsp; / &nbsp; 1.2</div>
<h1>Deutsch und Thai <span lang="th">เยอรมันและไทย</span></h1>
<p>Finde dasselbe Wort über «Brief», «จดหมาย» oder «jot maai». Bei einer Übung zeigt die Suche den ganzen Zusammenhang. Die Lautschrift lässt sich zum Üben und Drucken ausblenden.</p></div></header>
<main><nav aria-label="Texte durchsuchen"><div class="bar"><input type="search" id="search" aria-label="Suche auf Deutsch, Thai oder in Lautschrift" placeholder="Brief · จดหมาย · jòt-mǎai">
<select id="section" aria-label="Bereich"><option value="">Alle Bereiche</option>${Object.entries(groups).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select><button type="button" id="letter" class="primary">Briefbeispiel</button>
<button type="button" id="sounds" aria-pressed="true">Lautschrift</button><button type="button" id="reset">Alle</button></div><div class="status"><span id="count" aria-live="polite"></span><span>Geschichte enthält Auflösungen</span></div></nav>
<aside class="info"><p><b>Ein Brief oder der Brief?</b> Im Wortschatz steht «der Brief». Beim Abholen heisst es hier «einen Brief». Beim Zustellen kennen wir ihn bereits. Die Geschichte beginnt anders. Dort hat Mira den Brief vor der Abholung schon erwähnt.</p>
<p lang="th">ในบทฝึกภาษา เราพูดถึงจดหมายฉบับหนึ่งเป็นครั้งแรกตอนสั่งให้ไปรับ เมื่อให้นำไปส่ง เราหมายถึงจดหมายฉบับนั้น ส่วนในเนื้อเรื่อง มีราพูดถึงจดหมายฉบับนี้ไว้แล้วก่อนสั่งให้ไปรับ</p></aside>
<aside class="info tone"><details><summary>Die fünf Töne · a à â á ǎ</summary>
<p>Die Akzente zeigen den Ton. Ein doppelter Vokal wird lang gesprochen. Vergleiche <b>maa</b> มา (mittel, kommen), <b>pàa</b> ป่า (tief, Wald), <b>bâan</b> บ้าน (fallend, Haus), <b>máa</b> ม้า (hoch, Pferd) und <b>mǎa</b> หมา (steigend, Hund).</p>
<p>Sprich ph, th und kh mit einem kleinen Luftstoss. Lies j etwa wie dsch, y wie deutsches j, ʉ wie ein u mit ungerundeten Lippen, ɛ wie ä, ɔ wie ein offenes o und ə wie das e in «bitte». Die vereinfachte Umschrift begleitet die Lerntexte, Orte und Erzählungen.</p></details></aside>
<div id="texts">${content.join('\n')}</div>
<footer><p><a href="https://nobody55555.github.io/inselpost/">Inselpost spielen</a> · <a href="https://github.com/nobody55555/inselpost">GitHub</a></p>Die Beispiele zeigen, wie der Zusammenhang die Wortwahl bestimmt. Die thailändischen Zählwörter gehören jeweils zum Substantiv. «หนึ่ง» und «นั้น» lassen sich hier sinngemäss mitlesen. Eine feste Zuordnung zu deutschen Artikeln wäre irreführend. Die Seite verwendet die festen Spieltexte. Individuelle Funkpost ist ausgenommen.</footer>
<template id="license"><pre>${esc(read('assets/LICENSE-Thai.txt'))}</pre></template>
</main>
<script>
const el=id=>document.getElementById(id), search=el('search'), select=el('section');
const cards=Array.from(document.querySelectorAll('article'));
const normal=s=>s.trim().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[\\s-]+/g,' ').replace(/ʉ/g,'u').replace(/ɛ/g,'e').replace(/ɔ/g,'o');
function filter(onlyLetter=false){
 const q=normal(search.value);
 let total=0;
 for(const card of cards){
   const group=card.dataset.type;
   const ok=onlyLetter?card.id==='wort-02':(!select.value||group===select.value);
   const whole=['study','story'].includes(group);
   const showAll=!q||normal(card.querySelector('h2').textContent).includes(q);
   const data=Array.from(card.querySelectorAll('.pair'));
   const hits=data.map(x=>normal(x.textContent).includes(q));
   const match=ok&&(showAll||hits.some(Boolean));
   card.hidden=!match;
   data.forEach((row,i)=>{row.hidden=!match||!(whole||showAll||hits[i]);if(!row.hidden)total++});
 }
 el('count').textContent=total?total+' Textpaare sichtbar':'Keine Treffer. Probiere ein einzelnes Wort.';
 document.querySelector('.info').hidden=!!(q||select.value)&&!onlyLetter;
}
function run(only=false){filter(only);window.scrollTo(0,0)}
search.addEventListener('input',()=>run());select.addEventListener('change',()=>run());
el('reset').onclick=()=>{search.value='';select.value='';run();search.focus()};
el('letter').onclick=()=>{search.value='';select.value='study';run(true)};
el('sounds').onclick=()=>{
  const hide=document.body.classList.toggle('hideSounds');
  el('sounds').setAttribute('aria-pressed',String(!hide));
};
filter();
</script></body></html>`;
const out=path.join(root,'Inselpost-DE-TH.html');
fs.writeFileSync(out,page);
console.log('Vergleich:',rows,'Paare in',content.length,'Abschnitten,',jobs.size,'Handlungen,',stories.size,'Szenen und Varianten.');

