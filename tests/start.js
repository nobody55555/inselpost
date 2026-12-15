'use strict';
// Read the delivered HTML, evaluating classic scripts in their actual order.
// Minimal, markup-backed DOM simulation. Does not claim to render a browser.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=path.join(__dirname,'..','dist','index.html');
function check(file,missing){
  const html=fs.readFileSync(file,'utf8');
  const events={},nodes=new Map(),audio=[];
  let reads=0;
  const element=()=>({style:{},dataset:{},hidden:false,classList:{add(){},remove(){},toggle(){}},
    setAttribute(name,v){this[name]=v},showModal(){this.open=true},close(){this.open=false},addEventListener(){},
    querySelector(){return null},scrollIntoView(){},focus(){},
    set innerHTML(s){this.content=s;register(s)},get innerHTML(){return this.content||''}
  });
  function register(markup){
    for(const m of markup.matchAll(/\sid="([^"]+)"/g))nodes.set(m[1],element());
  }
  const main=html.split('<body>')[1].split('<script')[0];
  register(main);
  assert.ok(nodes.has('boot')&&nodes.has('harbours'));
  const el=id=>nodes.get(id)||null;
  const document={
    body:element(),documentElement:element(),getElementById:el,querySelectorAll(){return []},
    querySelector(selector){assert.ok(['nav','.score','.compass','[data-act="roman"]'].includes(selector));return element()},
    addEventListener(k,f){events[k]=f}
  };
  const context=vm.createContext({document,location:{protocol:'file:'},addEventListener(){},scrollTo(){},
    setTimeout(){},clearTimeout(){},Audio:class{play(){audio.push(this.src);return Promise.resolve()}pause(){}}
  });
  vm.runInContext('globalThis.window=globalThis;',context);
  for(const name of ['speechSynthesis','localStorage','SpeechSynthesisUtterance']){
    Object.defineProperty(context,name,{get(){if(name==='speechSynthesis')reads++;throw Error('blocked by test')}});
  }
  const scripts=[...html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length,9);
  if(file!==source)assert.ok(scripts.every(([,src])=>!src));
  for(const [i,[,src,data]] of scripts.entries()){
    if(i===scripts.length-1){
      assert.equal(el('boot').hidden,true);
      assert.equal(el('headline').textContent,'Das Saatgut holen');
      assert.equal(reads,0);
      if(missing)break;
    }
    vm.runInContext(src?fs.readFileSync(path.join(path.dirname(file),src),'utf8'):data,context,{filename:src||'script'+i});
  }
  assert.equal(reads,0);
  assert.match(el('tasks').innerHTML,/รับเมล็ดพันธุ์/);
  assert.match(el('p1').innerHTML,/Mühle/);
  function click(act,n,say){
    events.click({detail:1,target:{closest(){return {dataset:{act,n,say}}}}});
  }
  click('read',0,'all');
  assert.ok(reads>0);
  if(!missing){
    assert.match(audio[0],/^data:audio\/mpeg;base64,/);
    const clips=vm.runInContext('VOICE_TRACKS',context);
    const W=vm.runInContext('IslandWords',context);
    for(const lang of [0,1]){
      assert.equal(Object.keys(clips[lang]).length,context.INSELPOST_COMPACT?90:278);
      W.items.forEach((item,k)=>{
        for(const line of [item[lang],...W.sentences(k,lang,false),...W.sentences(k,lang,true)]){
          const b=Buffer.from(clips[lang][line],'base64');
          assert.ok(b.length>1000&&b[0]===255&&(b[1]&224)===224);
        }
      });
    }
  }else assert.match(el('voiceStatus').textContent,/Stimme/);
  click('roman');assert.match(el('tasks').innerHTML,/pai ráp má-lét-phan/);
  click('speech');assert.equal(el('popup').open,true);
  assert.match(el('popup').innerHTML,/Die fünf Töne/);
  assert.ok(el('gameLanguage')&&el('translationLanguage')&&el('toneGuide'));
  click('swap');assert.match(el('headline').innerHTML,/pai ráp má-lét-phan/);
  assert.match(el('popup').innerHTML,/Thai-Lautschrift/);
  for(const x of [3,4,5,6,7,8]){
    events.change({target:{id:'gameLanguage',value:String(x)}});
    const w=vm.runInContext('IslandWords',context);
    assert.ok(el('tasks').innerHTML.includes(w.sentences(0,x)[0]));
    assert.equal(document.documentElement.lang,w.langs[x]);
  }
  events.change({target:{id:'gameLanguage',value:'0'}});
  events.change({target:{id:'translationLanguage',value:'2'}});
  click('close');click('roman');
  assert.doesNotMatch(el('tasks').innerHTML,/th-Latn/);
  click('port',1);assert.equal(el('headline').textContent,'Das Saatgut liefern');
  assert.match(el('deck').innerHTML,/art0/);
  click('port',6);click('port',3);assert.equal(el('deck').innerHTML,'');
  assert.match(el('plan').innerHTML,/Ablegen/);
  click('story');click('read',0,'all');
  if(context.INSELPOST_COMPACT||missing)assert.match(el('voiceStatus').textContent,/Stimme/);
  else assert.equal(audio.length,2);
  console.log(path.basename(file),missing?'ohne Audiodaten':'mit Audiodaten','OK · gesperrte Sprache und Speicherung, Start, Vorlesen, Ladung, Reise');
}
for(const name of [source,...process.argv.slice(2)])for(const flag of [false,true])check(name,flag);
