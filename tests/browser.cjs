'use strict';
// Browser checks for the shipped game, with clean profiles and no accounts.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const words = require('../dist/lessons');
const root = path.resolve(__dirname,'..');
const out = path.join(root,'test-results');
const base = new URL(process.argv[2] || 'http://127.0.0.1:8000/');
const file = name=>pathToFileURL(path.join(root,name)).href;
const log = line=>{
  console.log(line);
  fs.appendFileSync(path.join(out,'checks.txt'),line+'\n');
};
async function ready(page) {
  await page.locator('#headline').waitFor();
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  assert.equal(await page.locator('#boot').isVisible(),false);
  assert.match(await page.locator('#tasks').textContent(),/ไปรับเมล็ดพันธุ์/);
  assert.equal(await page.locator('a.brand').getAttribute('href'),'https://github.com/nobody55555/inselpost');
}
async function width(page) {
  const [w,v]=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  assert.ok(w<=v+1,'Page width '+w+' exceeds viewport '+v);
}
async function shot(page,name) {
  await page.evaluate(()=>window.scrollTo(0,0));
  await page.mouse.move(0,0);
  await page.screenshot({path:path.join(out,name+'.jpg'),type:'jpeg',quality:90,animations:'disabled'});
}
async function suite(browser,{mobile=false,offline=false,compact=false}) {
  const form=mobile?'touch 390x844':'desktop 1440x960', edition=compact?'compact':'full';
  const tag=[offline?'offline':base.href,form,edition].join(' · ');
  const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:960},
    isMobile:mobile,hasTouch:mobile,offline,reducedMotion:'reduce',locale:'de-CH'});
  const page=await ctx.newPage();
  const errors=[];
  page.setDefaultTimeout(12000);
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,160))});
  page.on('requestfailed',r=>{
    if(!r.url().startsWith('data:'))errors.push('request failed '+r.url().slice(0,160)+' · '+(r.failure()?.errorText||'unknown network error'));
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,160))});
  // Count real media events. The offline runs also remove all speech services.
  await page.addInitScript(({offline})=>{
    if(offline)Object.defineProperty(window,'speechSynthesis',{value:undefined,configurable:true});
    window.played=[];
    const play=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      // Record duration before the game's onended handler loads the next clip.
      this.addEventListener('ended',()=>window.played.push(this.duration),{capture:true,once:true});
      return play.call(this);
    };
  },{offline});
  const press=async selector=>{
    const target=page.locator(selector).first();
    if(mobile)await target.tap();else await target.click();
  };
  const body=async s=>page.locator(s).first().innerText();
  const url=offline?file(compact?'release/Inselpost-Kompakt-1.2.html':'dist/index.html'):
    new URL(compact?'compact/':'./',base).href;
  try{
    await page.goto(url,{waitUntil:'load'});await ready(page);await width(page);
    log(tag+' · initial mission rendered');
    await press('#letter [data-act="roman"]');
    assert.match(await body('#tasks'),/pai ráp má-lét-phan/);
    await press('#langMenu');
    assert.equal(await page.locator('#gameLanguage option').count(),9);
    await page.locator('#voice').selectOption('clips');
    await press('#popup [data-act="close"]');
    await press('[data-say="all"]');
    await page.waitForFunction(()=>window.played.length>=2);
    const clips=await page.evaluate(()=>window.played.slice(0,2));
    assert.ok(clips.every(d=>d>0));log(tag+' · German clips played to completion '+clips.join(', '));
    if(offline){
      await press('[data-say="thai"]');
      assert.match(await body('#voiceStatus'),/Thai-Stimme/);
      assert.match(await body('#tasks'),/má-lét-phan/);log(tag+' · no speech service, Thai fallback displayed');
    }
    await press('#p1 .pin');
    assert.match(await body('#headline'),/Saatgut liefern/);
    assert.equal(await page.locator('#deck .art0').count(),1);
    for(const selector of ['.wordStamp .cargo','#deck .art0']){
      const sprite=page.locator(selector);
      await sprite.waitFor({state:'visible'});
      const box=await sprite.boundingBox();
      assert.ok(box && box.width>10 && box.height>10,'Missing cargo image in '+selector);
    }
    log(tag+' · mission stamp and cargo on deck are visible');
    if(!offline&&!mobile&&!compact)await shot(page,'voyage');
    await press('#langMenu');
    await press('#popup [data-act="swap"]');
    assert.equal(await page.locator('html').getAttribute('lang'),'th');
    assert.match(await page.locator('#tasks').textContent(),/Saatgut/);
    await press('#popup [data-act="swap"]');
    for(const [n,language] of words.langs.entries()){
      await page.locator('#gameLanguage').selectOption(String(n));
      assert.equal(await page.locator('html').getAttribute('lang'),language);
      assert.ok((await page.locator('#tasks').textContent()).includes(words.sentences(0,n)[1]));
      if(language==='ja'){
        // Finish loading the bundled face before switching languages or reloading.
        const faces=await page.evaluate(async()=>{
          const loaded=await document.fonts.load('16px IslandJP','日');
          return loaded.map(face=>face.status);
        });
        assert.deepEqual(faces,['loaded'],tag+' · Japanese font unavailable');
        log(tag+' · IslandJP loaded');
      }
    }
    await page.locator('#gameLanguage').selectOption('0');
    await page.locator('#translationLanguage').selectOption('2');
    await press('#popup [data-act="close"]');
    await page.reload({waitUntil:'load'});await ready(page);
    assert.match(await body('#headline'),/Saatgut liefern/);
    assert.match(await body('#tasks'),/má-lét-phan/);
    assert.equal(await page.locator('#deck .art0').count(),1);
    log(tag+' · 9 languages, swap, readings, reload with cargo');
    await press('#p6 .pin');await press('#p3 .pin');
    assert.equal(await page.locator('#deck .art0').count(),0);
    await press('[data-act="sail"]');
    await press('[data-act="guess"][data-n="0"]');
    await page.locator('.wordWin').waitFor();
    await press('[data-act="advance"]');
    assert.match(await body('#tasks'),/Einen Brief abholen/);
    assert.match(await body('#tasks'),/jòt-mǎai/);
    await width(page);
    if(!offline&&mobile&&!compact)await shot(page,'letter');
    await page.reload({waitUntil:'load'});
    assert.match(await body('#headline'),/Brief/);
    assert.equal(await body('#score'),'3');
    log(tag+' · optimal route, unload, picture quiz, three stars and progress restored');
    const guide=offline?file('release/Inselpost-DE-TH-1.2.html'):new URL('de-th/',base).href;
    await page.goto(guide,{waitUntil:'load'});
    for(const word of ['Brief','จดหมาย','jot maai']){
      await page.locator('#search').fill(word);
      assert.ok(await page.locator('#wort-02').isVisible(),word);
      assert.match(await body('#wort-02'),/ไปรับจดหมายฉบับหนึ่ง/);
    }
    await press('#sounds');assert.ok(!(await page.locator('#wort-02 .reading').first().isVisible()));
    await width(page);
    assert.deepEqual(errors,[]);log(tag+' · all three searches resolve to wort-02, no browser errors');
  }catch(e){
    console.error(tag,errors,e.message);
    await page.screenshot({path:path.join(out,'failure.jpg'),type:'jpeg'}).catch(()=>{});
    throw e;
  }finally{await ctx.close()}
}
async function run(){
  fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'checks.txt'),'');
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true});
  try{
    log('Chromium '+browser.version());
    for(const mobile of [false,true])for(const compact of [false,true])for(const offline of [false,true]){
      await suite(browser,{mobile,offline,compact});
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
