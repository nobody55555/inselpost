'use strict';
// App-controller tests with an in-memory DOM boundary. No rendering or external libraries.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const src=n=>fs.readFileSync(path.join(__dirname,'..','dist',n),'utf8');
const E=require('../dist/engine'),W=require('../dist/lessons');
let data='',model='valid',calls=0;
const store={getItem(){return data},setItem(k,s){data=s}};
const state=()=>JSON.parse(data);
const mission=()=>E.make(state().mode==='daily'?{daily:state().today}:state());
function app(online=false) {
  let uid=0;
  const callbacks=new Map(),events={},elements={};
  const fake=()=>({innerHTML:'',style:{},dataset:{},classList:{toggle(){},add(){},remove(){}},
    setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},
    focus(){},querySelector(){return null},addEventListener(){},hidden:true});
  const el=n=>elements[n]??=fake();
  const document={
    body:fake(),documentElement:fake(),getElementById:el,querySelector:el,querySelectorAll(){return []},
    addEventListener(k,f){events[k]=f}
  };
  const channel=async(url,options)=>{
    calls++;
    assert.equal(url,'api/post');
    assert.ok(Object.values(JSON.parse(options.body)).every(Number.isInteger));
    return {ok:model!=='fail',json:async()=>model==='bad'?{kurs:9,fracht:-1,post:'invalid'}:
      {post:'Die Möwe trägt eine Feder im Schnabel.',kurs:2,fracht:3}};
  };
  const clips=[];
  class Audio{
    play(){clips.push([this.src.length,this.playbackRate]);return Promise.resolve()}
    pause(){}
  }
  const context=vm.createContext({Audio,document,localStorage:store,window:{INSELPOST_LLM:online,scrollTo(){},addEventListener(){}},
    location:{protocol:online?'http:':'file:'},matchMedia(){return {matches:false}},
    setTimeout(){},clearTimeout(){},requestAnimationFrame(f){callbacks.set(++uid,f);return uid},
    cancelAnimationFrame(i){callbacks.delete(i)},AbortController,fetch:channel});
  for(const file of ['icons.js','engine.js','packs.js','thai.js','lessons.js','spoken.js','voices.js','game.js'])vm.runInContext(src(file),context,{filename:file});
  function click(act,n,say) {
    const b={dataset:{act,n,say},isConnected:true};events.click({target:{closest(){return b}},detail:1});
  }
  function frame() {
    const start=Date.now();
    for(let i=0;callbacks.size&&i<100;i++) {
      const q=Array.from(callbacks.values());callbacks.clear();
      for(const f of q)f(start+i*1000);
    }
    assert.equal(callbacks.size,0);
  }
  const change=(id,n)=>events.change({target:{id,value:String(n)}});
  return {el,click,frame,clips,change};
}
async function tests() {
  let a=app(),c=a.click;
  assert.equal(state().mode,'learn');assert.equal(a.el('headline').textContent,'Das Saatgut holen');
  assert.ok(a.el('tasks').innerHTML.includes('รับเมล็ดพันธุ์'));
  assert.doesNotMatch(a.el('tasks').innerHTML,/th-Latn/);
  c('roman');assert.ok(state().roman);assert.match(a.el('tasks').innerHTML,/pai ráp má-lét-phan/);
  c('speech');assert.match(a.el('popup').innerHTML,/mǎa/);
  assert.equal((a.el('popup').innerHTML.match(/<option lang=/g)||[]).length,18);
  c('swap');assert.deepEqual([state().lang,state().assist],[2,0]);assert.match(a.el('tasks').innerHTML,/pai ráp má-lét-phan/);
  c('close');c('port',1);c('speech');
  for(let x=0;x<W.langs.length;x++){
    a.change('gameLanguage',x);
    for(let y=-1;y<W.langs.length;y++){
      if(y===x)continue;
      a.change('translationLanguage',y);
      assert.deepEqual([state().lang,state().assist],[x,y]);
      assert.equal(a.el('tasks').innerHTML.includes('th-Latn'),x===2||y===2);
      assert.ok(a.el('tasks').innerHTML.includes(W.sentences(0,x)[1]));
      if(y>=0)assert.ok(a.el('tasks').innerHTML.includes(W.sentences(0,y)[0]));
      assert.deepEqual(state().plans.learn,[0,1]);assert.match(a.el('deck').innerHTML,/art0/);
    }
    c('close');c('settings');c('close');c('help');c('close');c('book');c('close');c('speech');
  }
  a.change('gameLanguage',0);a.change('translationLanguage',2);c('close');c('undo');
  a=app();c=a.click;
  assert.ok(state().roman);assert.match(a.el('tasks').innerHTML,/th-Latn/);
  c('roman');assert.doesNotMatch(a.el('tasks').innerHTML,/th-Latn/);
  c('read',0,'all');assert.ok(a.clips[0][0]>2000);c('speed');c('read',0,'line0');assert.equal(a.clips[1][1],.75);
  c('port',1);assert.ok(a.el('deck').innerHTML.includes('art0'));assert.equal(a.el('transfer').hidden,false);
  assert.equal(a.el('headline').textContent,'Das Saatgut liefern');c('undo');assert.equal(a.el('deck').innerHTML,'');
  c('port',1);c('port',6);assert.ok(a.el('deck').innerHTML.includes('art0'));
  c('speech');c('lang',1);assert.equal(a.el('headline').textContent,'Deliver the seeds');
  assert.deepEqual(state().plans.learn,[0,1,6]);c('lang',2);c('close');c('read',0,'all');
  assert.match(a.el('voiceStatus').textContent,/ภาษาไทย/);c('lang',0);c('assist',2);c('close');
  c('port',3);assert.equal(a.el('deck').innerHTML,'');c('sail');a.frame();
  assert.equal(state().solved['w0-0'],3);c('guess',3);assert.equal(state().words['w0-0'],undefined);
  c('guess',0);assert.ok(state().words['w0-0']);c('advance');assert.equal(state().lesson,1);
  assert.ok(a.el('tasks').innerHTML.includes('Einen Brief abholen'));
  assert.ok(a.el('tasks').innerHTML.includes('Den Brief zustellen'));
  assert.match(a.el('tasks').innerHTML,/ไปรับจดหมายฉบับหนึ่ง/);
  assert.match(a.el('tasks').innerHTML,/นำจดหมายฉบับนั้นไปส่ง/);
  c('speech');c('form',1);c('close');assert.match(a.el('tasks').innerHTML,/Hol einen Brief/);
  assert.match(a.el('tasks').innerHTML,/ไปรับจดหมายฉบับหนึ่งที่ท่าไปรษณีย์/);
  assert.match(a.el('tasks').innerHTML,/นำจดหมายฉบับนั้นไปส่งที่ประภาคาร/);
  for(const n of W.lesson(1).best.route.slice(1))c('port',n);
  c('sail');a.frame();c('guess',1);
  assert.match(a.el('quiz').innerHTML,/Hol <mark><strong>einen<\/strong> Brief<\/mark> am Posthafen ab/);
  assert.match(a.el('quiz').innerHTML,/ตอนนี้เราหมายถึงจดหมายฉบับที่คุณไปรับมา/);
  c('advance');
  c('words');assert.ok(a.el('popup').innerHTML.includes('die Rückpost'));
  for(let l=0;l<W.langs.length;l++){
    c('lang',l);c('assist',l===0?2:0);c('form',0);c('close');
    for(let k=0;k<18;k++){
      c('wordSelect',k);
      const route=W.lesson(k).best.route;
      for(const n of route.slice(1))c('port',n);
      assert.equal(a.el('deck').innerHTML,'');
      c('sail');a.frame();c('guess',k);assert.ok(state().words['w'+l+'-'+k]);
      const tip=a.el('quiz').innerHTML;
      assert.equal(tip.includes('class="articleTip"'),Boolean(W.reference(k)));
      if(W.reference(k)){
        const plain=tip.replace(/<[^>]*>/g,'');
        for(const code of [l,l===0?2:0]){
          for(const text of W.sentences(k,code))assert.ok(plain.includes(text),text);
          for(const row of W.reference(k).notes)assert.ok(plain.includes(row[code]),row[code]);
        }
        assert.equal((tip.match(/<mark>/g)||[]).length,4);
      }
      c('advance');
      if(k===17)c('close');
    }
  }
  assert.equal(Object.keys(state().words).length,162);
  c('lang',0);c('assist',2);c('close');c('story');
  assert.ok(a.el('letter').innerHTML.includes('Das erste Licht'));
  assert.equal((a.el('prices').innerHTML.match(/class="price/g)||[]).length,12);
  c('port',2);assert.deepEqual(state().plans.story,[0]);
  c('pick');assert.match(a.el('popup').innerHTML,/Nächster Halt/);c('pickPort',1);c('undo');assert.deepEqual(state().plans.story,[0]);
  c('port',1);a=app();c=a.click;
  assert.deepEqual(state().plans.story,[0,1]);c('port',2);
  c('sail');a.frame();assert.equal(state().solved.r1,2);
  assert.ok(a.el('popup').open);
  c('retry');c('port',1);c('port',6);c('port',2);c('sail');c('skip');
  assert.equal(state().solved.r1,3);assert.equal(state().book.filter(r=>r.id==='r1').length,1);assert.equal(state().book.length,40);
  c('answer',14);assert.equal(state().bonus,1);
  c('advance');assert.equal(state().day,2);
  c('hint');assert.match(a.el('popup').innerHTML,/optimale Route/);c('close');
  c('settings');c('still');c('close');
  for(let i=2;i<=16;i++) {
    const m=mission();
    assert.equal(m.day,i);
    for(const n of m.best.route.slice(1))c('port',n);
    c('sail');assert.equal(state().solved['r'+i],3);
    c('advance');
    if(i===3||i===6||i===9)c('choice',i%2);
  }
  assert.deepEqual(state().choices,[1,0,1]);assert.ok(state().badges.includes(6));
  c('daily');const d=mission();for(const n of d.best.route.slice(1))c('port',n);
  c('sail');assert.equal(state().solved['t'+d.daily],3);c('advance');
  assert.equal(state().day,17);assert.equal(state().mode,'story');
  c('book');assert.match(a.el('popup').innerHTML,/Briefmarken/);c('close');
  c('settings');c('clear');c('erase');assert.equal(state().day,1);assert.equal(calls,0);
  // Simulate a 1.1.x save made before the new switch and the six voice slots existed.
  const old=state();delete old.roman;
  old.lang=2;old.assist=0;old.plans.learn=[0,1];old.voices=['clips','auto','local-th'];
  old.solved['w2-0']=3;old.words['w2-0']=true;data=JSON.stringify(old);
  a=app();assert.equal(state().roman,false);assert.equal(state().voices.length,9);
  assert.deepEqual(state().voices.slice(0,4),['clips','auto','local-th','auto']);
  assert.deepEqual(state().plans.learn,[0,1]);assert.equal(state().solved['w2-0'],3);
  assert.ok(state().words['w2-0']);
  for(let l=0;l<W.langs.length;l++){
    data='';a=app();c=a.click;c('speech');a.change('gameLanguage',l);
    a.change('translationLanguage',l===2?0:2);c('roman');c('close');
    c('story');c('settings');c('still');c('close');
    function finish(){
      const m=mission();
      assert.match(a.el('letter').innerHTML,/th-Latn/);
      assert.match(a.el('tasks').innerHTML,/th-Latn/);
      assert.doesNotMatch(a.el('tasks').innerHTML,/undefined|NaN|\{\d+\}/);
      for(const n of m.best.route.slice(1))c('port',n);
      c('sail');
      assert.equal(state().solved[m.daily?'t'+m.daily:'r'+m.day],3);
      assert.doesNotMatch(a.el('popup').innerHTML,/undefined|NaN|\{\d+\}/);
      c('advance');
    }
    for(let d=1;d<=13;d++){
      assert.equal(state().day,d);finish();
      if([3,6,9].includes(d))c('choice',l%2);
    }
    c('daily');finish();assert.equal(state().mode,'story');
    assert.equal(state().day,14);assert.equal(state().lang,l);
  }
  assert.equal(calls,0);
  const settle=()=>new Promise(resolve=>setImmediate(resolve));
  data='';a=app(true);a.click('story');await settle();assert.equal(state().post.kurs,2);
  a.click('port',1);a.click('port',2);a.click('sail');a.click('skip');a.click('advance');
  await settle();assert.equal(state().course,2);assert.equal(state().focus,3);
  data='';model='bad';a=app(true);a.click('story');await settle();assert.equal(state().post,null);
  data='';model='fail';a=app(true);a.click('story');await settle();assert.ok(a.el('p1').innerHTML.includes('Mühle'));
  assert.equal(state().post,null);
  console.log('Controller OK · 162 Sprachfahrten, 81 Spracheinstellungen, Geschichte und Tagesroute in neun Sprachen, Spielstand, Animation und Funkpost.');
}
tests().catch(e=>{console.error(e);process.exitCode=1});
