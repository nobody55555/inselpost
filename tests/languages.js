'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const E=require('../dist/engine.js'),W=require('../dist/lessons.js');
const file=name=>fs.readFileSync(require.resolve('../dist/'+name),'utf8');
const clips=vm.runInNewContext(file('spoken.js')+'\nVOICE_TRACKS;');
let checked=0;
const expected=new Set();
function check(m){
  for(let l=0;l<W.langs.length;l++){
    for(const full of [true,false]){
      const v=W.local(m,l,full),labels=[v.title,v.letter,v.reply,...v.tasks.map(t=>t.label)];
      assert.ok(labels.every(s=>s&&s.trim()&&!s.includes('undefined')));
      if(l===3||l===5)assert.ok(labels.every(s=>/[А-Яа-я]/u.test(s)),JSON.stringify(labels));
      if(l===6)assert.ok(labels.every(s=>/[ぁ-ヿ一-鿿]/u.test(s)),JSON.stringify(labels));
      if(l===2)assert.ok(labels.every(s=>/[\u0e01-\u0e5b]/.test(s)),JSON.stringify(labels));
      const lines=W.lines(m,l,full);
      if(l<2)for(const line of lines) {
        assert.ok(clips[l][line],l+' '+line);
        expected.add(l+'_'+line);
      }
      assert.deepEqual(E.solve(v),m.best);
      const journey=E.trace(v,v.best.route);
      assert.ok(journey.ok);
      for(const task of v.tasks)assert.ok(Number.isInteger(task.cargo)||typeof task.cargo==='string');
      if(m.lesson!==undefined){
        const i=v.best.route.indexOf(v.tasks[0].at);
        assert.equal(W.aboard(v,E.trace(v,v.best.route.slice(0,i))).length,0);
        assert.equal(W.aboard(v,E.trace(v,v.best.route.slice(0,i+1))).length,1);
        assert.equal(W.aboard(v,journey).length,0);
      }
      checked++;
    }
  }
}
for(let i=0;i<W.items.length;i++){
  check(W.lesson(i));
  for(let l=0;l<2;l++)assert.ok(clips[l][W.items[i][l]]);
}
for(let c=0;c<8;c++)for(let day=1;day<=12;day++)check(E.make({day,seed:17,choices:[c&1,c>>1&1,c>>2&1]}));
for(let i=0;i<365;i++)check(E.make({daily:new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10)}));
for(let i=0;i<96;i++)check(E.make({day:i+13,focus:i%8,seed:i*29}));
assert.deepEqual(W.lines(W.lesson(1),0),['Einen Brief abholen','Den Brief zustellen']);
assert.equal(W.local(E.make(),0).tasks[0].label,'Den Brief abholen');
assert.equal(W.local(E.make({day:13,focus:2}),0).tasks.map(v=>v.label).join(' / '),
  'Das Saatgut holen / Die Inselpost bringen / Die Rückpost holen / Das Saatgut liefern');
for(let lang=0;lang<2;lang++)for(const clip of Object.values(clips[lang])) {
  const b=Buffer.from(clip,'base64');assert.ok(b.length>1100&&b[0]===255&&(b[1]&224)===224);
}
console.log(checked+' Sprache/Format-Kombinationen, '+expected.size+' verschiedene Textzeilen in DE/EN. Bilder, Auftragsfolgen, Tonabdeckung und Routen OK.');

// Verify queue order, separate voices, device opt-in, cancellation and fallback.
const queued=[],spoken=[],status=[];
const local={name:'German',lang:'de-DE',voiceURI:'local',localService:true};
const remote={name:'Thai',lang:'th-TH',voiceURI:'remote',localService:false};
let available=[local,remote],timer;
const ctx={
  window:{speechSynthesis:{getVoices:()=>available,speak:u=>spoken.push(u),cancel(){}},
    SpeechSynthesisUtterance:class{constructor(text){this.text=text}}},
  Audio:class{pause(){}play(){queued.push({url:this.src,rate:this.playbackRate,finish:this.onended});return Promise.resolve()}},
  VOICE_TRACKS:clips, setTimeout(f){timer=f},clearTimeout(){timer=null}
};
const makeReader=vm.runInNewContext(file('voices.js')+'\nmakeReader;',ctx);
const reader=makeReader((...ev)=>status.push(ev));
const words=W.lines(W.lesson(1),0);
reader.speak(words,0,'auto',1,'all');assert.equal(spoken[0].voice,local);
spoken[0].onend();assert.equal(spoken[1].text,words[1]);
spoken[1].onerror();assert.equal(queued.length,1);queued[0].finish();assert.equal(reader.group,'');
reader.speak(words,0,'clips',.75,'all');assert.equal(queued[1].rate,.75);queued[1].finish();
reader.stop();queued[2].finish();assert.equal(reader.group,'');
reader.speak(['เมล็ดพันธุ์'],2,'auto',1,'quiz');assert.equal(status.at(-1)[2],'missing');assert.equal(spoken.length,2);
reader.speak(['เมล็ดพันธุ์'],2,'remote',1,'quiz');assert.equal(spoken[2].voice,remote);spoken[2].onend();
reader.speak(words,0,'auto',1,'all');timer();assert.equal(queued.length,4);reader.stop();
for(const [l,tag] of ['de-DE','en-GB','th-TH','sr-RS','cs-CZ','mk-MK','ja-JP','pt-PT','es-ES'].entries()){
  const choice={lang:tag,voiceURI:'local-'+tag,localService:true};
  available=[{lang:tag,voiceURI:'cloud',localService:false,default:true},choice];
  if(l===7)available.unshift({lang:'pt-BR',voiceURI:'br',default:true,localService:true});
  const lines=W.lines(W.lesson(1),l,true);
  reader.speak(lines,l,'auto',1,'all');
  for(const line of lines){
    const u=spoken.at(-1);assert.equal(u.lang,tag);assert.equal(u.voice,choice);
    assert.equal(u.text,line);u.onend();
  }
  assert.equal(reader.group,'');
}
console.log('Vorlesen OK · 9 Sprachcodes, Reihenfolge, Tempo, Stopp, Geräteausfall und Online-Stimme nur nach Auswahl.');
const R=require('../dist/thai'),phrases=new Set(W.ports[2]);
for(let k=0;k<W.items.length;k++){
  phrases.add(W.word(k,2));phrases.add(W.endings[k][2]);
  for(const full of [true,false])for(const line of W.sentences(k,2,full))phrases.add(line);
  const r=W.reference(k);
  if(!r)continue;
  for(const note of r.notes)phrases.add(note[2]);
  for(let l=0;l<9;l++)for(const full of [true,false]){
    const [a,b]=W.sentences(k,l,full);
    assert.ok(a.toLowerCase().includes(r.first[l].toLowerCase()),a);
    assert.ok(b.toLowerCase().includes(r.same[l].toLowerCase()),b);
  }
}
for(const [,th] of Object.values(W.story))for(const s of th)phrases.add(s);
for(const [,th] of Object.values(W.jobs))phrases.add(th);
for(const c of [0,1])phrases.add(W.local(E.make({day:12,choices:[c,c,c]}),2).reply);
assert.equal(phrases.size,240);
for(const s of phrases){
  const latin=R.read(s);assert.ok(latin&&/[a-z]/u.test(latin),s);
  assert.doesNotMatch(latin,/[ก-๙]|undefined/);
}
assert.equal(R.read('ไปรับจดหมายฉบับหนึ่ง'),'pai ráp jòt-mǎai chà-bàp nʉ̀ng');
assert.equal(R.read('นำจดหมายฉบับนั้นไปส่ง'),'nam jòt-mǎai chà-bàp nán pai sòng');
assert.equal(R.read('มา ป่า บ้าน ม้า หมา'),'maa pàa bâan máa mǎa');
assert.equal(R.read('ไปรับ ฬฬฬฬ'),'');
assert.match(R.read(W.conditions({open:15,close:28},480,[1,3],2,2)),/08:15 .*08:28/);
console.log('Lautschrift OK ·',phrases.size,'unterschiedliche feste Texte, fünf Töne, Briefbeispiel und Zeitgrenzen.');
