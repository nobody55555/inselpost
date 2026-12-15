'use strict';
// Regression checks for concrete DE/TH referents, direction, time limits and
// scene anchors. These checks do not evaluate native-speaker fluency.
const assert=require('node:assert/strict'),E=require('../dist/engine'),W=require('../dist/lessons');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const cases={
  1:['einen Brief','den Brief','จดหมายฉบับ'],
  3:['einen Schlüssel','den Schlüssel','กุญแจดอก'],
  4:['eine Lupe','die Lupe','แว่นขยายอัน'],
  5:['ein Päckchen','das Päckchen','พัสดุห่อ'],
  8:['eine Karte','die Karte','แผนที่แผ่น'],
  9:['eine Laterne','die Laterne','ตะเกียงดวง'],
  11:['ein Foto','das Foto','รูปถ่ายใบ'],
  12:['eine Linse','die Linse','เลนส์ชิ้น'],
  15:['eine Windfahne','die Windfahne','เครื่องบอกทิศทางลมเครื่อง']
};
assert.equal(W.items.length,18);
const ports=['ท่าไปรษณีย์','โรงโม่แป้ง','ประภาคาร','สวนดอกไม้','หอดูดาว','อู่เรือ','ตลาด'];
assert.deepEqual(W.ports[2],ports);
for(let i=0;i<18;i++){
  const ref=W.reference(i),[,,noun,start,end]=W.items[i],c=cases[i];
  assert.equal(Boolean(ref),Boolean(c));
  const first=c?c[2]+'หนึ่ง':noun,same=c?c[2]+'นั้น':noun;
  for(const full of [false,true]){
    const raw=W.lesson(i),de=W.local(raw,0,full),th=W.local(raw,2,full);
    assert.deepEqual(th.tasks.map(t=>t.at),de.tasks.map(t=>t.at));
    assert.deepEqual(th.tasks.map(t=>t.kind),['load','unload']);
    assert.deepEqual(th.tasks[1].deps,[start]);
    const expected=['ไปรับ'+first+(full?'ที่'+ports[start]:''),'นำ'+same+'ไปส่ง'+(full?'ที่'+ports[end]:'')];
    assert.deepEqual(th.tasks.map(t=>t.label),expected);
    assert.deepEqual(W.lines(raw,2,full),expected);
    if(!ref)continue;
    for(let j=0;j<2;j++){
      assert.ok(de.tasks[j].label.toLowerCase().includes(c[j].toLowerCase()));
      assert.ok(ref.notes[j][0].includes(c[j]));
      assert.ok(ref.notes[j][2].includes(c[2]));
    }
    assert.ok(ref.notes[1][2].includes('ที่คุณไปรับมา'));
  }
}
assert.deepEqual(W.sentences(1,0),['Einen Brief abholen','Den Brief zustellen']);
assert.deepEqual(W.sentences(1,2),['ไปรับจดหมายฉบับหนึ่ง','นำจดหมายฉบับนั้นไปส่ง']);
const first=E.make({day:1});
assert.match(W.local(first,0).letter,/ein Brief/);
assert.match(W.local(first,2).letter,/จดหมาย.*ฉบับหนึ่ง/);
assert.equal(W.local(first,0).tasks[0].label,'Den Brief abholen');
assert.equal(W.local(first,2).tasks[0].label,'ไปรับจดหมายฉบับนั้น');
const markers=[
  [1,'reply','jüngere Schwester','น้องสาว'],[2,'letter','treffen wir uns am Markt','เจอกันที่ตลาด'],
  [3,'letter','versunkenen Steg','สะพานเทียบเรือจม'],[5,'letter','Auf dem Rückweg','ขากลับ'],
  [6,'reply','Abschiedsfoto','รูปถ่ายตอนอำลา'],[7,'letter','alten Film','ฟิล์มเก่า'],
  [8,'letter','Liv schreibt','ลิฟเขียน'],[10,'reply','wir stehen','เราต้องยืน'],
  [11,'letter','anfunken','ทางวิทยุ'],[12,'reply','Rosenblätter','กลีบกุหลาบ'],
  [12,'reply','Sternschnuppen','ดาวตก',0,[1,1,1]],[13,'reply','Westwind','จากทิศตะวันตก',1]
];
for(const [day,field,de,th,focus=0,choices=[]] of markers){
  const m=E.make({day,focus,choices});
  assert.ok(W.local(m,0)[field].includes(de),de);
  assert.ok(W.local(m,2)[field].includes(th),th);
}
const when={open:5,close:10};
assert.equal(W.conditions(when,480,[],0,0),'ab 08:05 · bis 08:10');
assert.equal(W.conditions(when,480,[],0,2),'ตั้งแต่ 08:05 · ไม่เกิน 08:10');
first.tasks[0].close=10;
assert.equal(E.trace(first,[0,1]).lateFlag,false);
first.tasks[0].close=9;
assert.equal(E.trace(first,[0,1]).lateFlag,true);
const template=fs.readFileSync(path.join(__dirname,'../dist/game.js'),'utf8');
assert.doesNotMatch(template,/ชิ้นเดิม|Erst wird etwas ausgewählt|ไปที่นี่ก่อน/);
console.log('DE/TH OK · 18 Übungen, 9 Artikelpaare, 2 Satzformen, 12 Erzählstellen und inklusive Frist.');
// Exercise the shipped bilingual page in a minimal HTML-driven test harness.
const page=fs.readFileSync(path.join(__dirname,'../Inselpost-DE-TH.html'),'utf8');
const textContent=markup=>markup.replace(/<[^>]+>/g,'');
const cards=Array.from(page.matchAll(/<article id="([^"]+)" data-type="([^"]+)"><h2>(.*?)<\/h2>([\s\S]*?)<\/article>/g),([,id,type,h,body])=>{
  const rows=Array.from(body.matchAll(/<div class="pair">.*?<div lang="th">.*?<\/div><\/div>/g),([x])=>({textContent:textContent(x)}));
  return {id,dataset:{type},rows,querySelector:()=>({textContent:textContent(h)}),querySelectorAll:()=>rows};
});
assert.equal(cards.filter(c=>c.dataset.type==='study').length,18);
assert.equal(cards.filter(c=>c.dataset.type==='story').length,24);
assert.equal(cards.find(c=>c.dataset.type==='jobs').rows.length,58);
assert.equal((page.match(/class="reading"/g)||[]).length,355);
let hiddenReading=false;
const nodes={},el=id=>nodes[id]??={value:'',addEventListener(name,fn){this[name]=fn},focus(){},setAttribute(k,v){this[k]=v}};
const context={window:{scrollTo(){}},document:{body:{classList:{toggle(k){assert.equal(k,'hideSounds');return hiddenReading=!hiddenReading}}},getElementById:el,querySelector:el,querySelectorAll:()=>cards}};
vm.runInNewContext(page.match(/<script>([\s\S]*?)<\/script>/)[1],context);
const visible=()=>cards.filter(c=>!c.hidden).map(c=>c.id);
el('letter').onclick();assert.deepEqual(visible(),['wort-02']);
el('reset').onclick();assert.equal(visible().length,cards.length);
el('search').value='กุญแจดอกหนึ่ง';el('search').input();assert.deepEqual(visible(),['wort-04']);
el('section').value='study';
for(const text of ['จดหมายฉบับหนึ่ง','jòt-mǎai chà-bàp','Jot maai cha bap','JOT-MAAI CHA-BAP']){
  el('search').value=text;el('search').input();assert.deepEqual(visible(),['wort-02']);
}
el('sounds').onclick();assert.equal(el('sounds')['aria-pressed'],'false');assert.ok(hiddenReading);
el('sounds').onclick();assert.equal(el('sounds')['aria-pressed'],'true');assert.ok(!hiddenReading);
el('reset').onclick();
el('search').value='Westwind';el('search').input();assert.equal(visible().length,1);
el('section').value='study';el('section').change();assert.deepEqual(visible(),[]);
el('reset').onclick();
console.log('Vergleich OK ·',cards.reduce((n,c)=>n+c.rows.length,0),'Paare, Suche in beiden Sprachen und in Lautschrift, Filter und Briefbeispiel.');

