/* Inselpost · Ansicht, Steuerung, Ton und lokaler Spielstand */
'use strict';
(() => {
  const E=Insel,W=IslandWords,{clock}=E;
  let ports,raw,helper,lang=0,assist=2,cargoTimer,voiceTimer;
  const t=(de,en,th)=>lang<3?[de,en,th][lang]:IslandPacks.label(lang-3,de);
  const dyn=(k,...args)=>IslandPacks.format(lang-3,k,...args);
  const minute=()=>t('Min.','min','นาที');
  const unit=()=>t('Münzen','coins','เหรียญ');
  const sunset=()=>t('Lichterfest','Festival of Lights','เทศกาลแสงไฟ');
  const practice=()=>state.mode==='learn';
  const story=()=>state.mode==='story';
  const endStory=()=>story()&&m.day===12;
  const number=n=>String(n).padStart(2,'0');
  const $=id=>document.getElementById(id);
  const icon=k=>`<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">${icons[k]||''}</svg>`;
  const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const showDate=d=>d.split('-').reverse().join('.');
  const today=()=>new Date().toISOString().slice(0,10);
  const matches=query=>{try{return matchMedia(query).matches}catch(e){return false}};
  const reduce=()=>matches('(prefers-reduced-motion: reduce)');
  const key='inselpost.save.1.1';
  const compact=window.INSELPOST_COMPACT===true;
  const server=window.INSELPOST_LLM===true && /^https?:$/.test(location.protocol);
  const coin='<i class="coin" aria-hidden="true"></i>';
  const stars=n=>[1,2,3].map(i=>`<span class="${i<=n?'gold':''}">${icon('Star')}</span>`).join('');
  let state,m,route,result,flight,toastTimer,soundContext,storageOk=true,request,radio='–';
  function fresh() {
    return {v:1,day:1,seed:Math.floor(Math.random()*1e9),choices:[],course:1,focus:0,mode:'learn',today:'',lesson:0,lang:0,assist:2,rate:1,full:false,roman:false,voices:W.langs.map(()=>'auto'),words:{},
      sound:true,still:false,radio:server,post:null,book:[],solved:{},plans:{},answers:{},badges:[],bonus:0};
  }
  function load() {
    try {
      const saved=JSON.parse(localStorage.getItem(key)||localStorage.getItem('inselpost.save.1'));
      if(saved&&saved.v===1&&Number.isInteger(saved.day)&&saved.day>0&&Array.isArray(saved.book)&&Array.isArray(saved.choices)&&saved.plans&&saved.solved)
      {
        const loaded={...fresh(),...saved,radio:server&&(!saved.setRadio||saved.radio)};
        if(!Number.isInteger(loaded.lesson)||!W.items[loaded.lesson])loaded.lesson=0;
        loaded.voices=W.langs.map((_,i)=>typeof loaded.voices?.[i]==='string'?loaded.voices[i]:'auto');
        loaded.roman=loaded.roman===true;
        if(typeof loaded.plans!=='object'||Array.isArray(loaded.plans))loaded.plans={};
        return loaded;
      }
    }catch(e){storageOk=false}
    return fresh();
  }
  function save() {
    try{localStorage.setItem(key,JSON.stringify(state));storageOk=true}catch(e){storageOk=false}
  }
  const daily=()=>state.mode==='daily';
  const id=()=>practice()?'w'+lang+'-'+state.lesson:daily()?'t'+m.daily:'r'+state.day;
  const latest=()=>state.book.find(r=>r.id.startsWith('r')&&r.id!=='r'+state.day);
  const total=()=>Object.values(state.solved).reduce((sum,v)=>sum+v,0);
  const current=()=>E.trace(m,route);
  const dayLabel=()=>practice()?t('Wort','Word','คำที่')+' '+number(state.lesson+1)+' / '+W.items.length:daily()?(t('Tagesroute','Daily','รายวัน')+' · '+showDate(m.daily)):(t('Tag','Day','วันที่')+' '+state.day+' · '+(state.day<=12?sunset():t('Inselrunde','Island tour','รอบเกาะ')));
  function say(msg,ms=3500) {
    clearTimeout(toastTimer);
    $('notice').textContent=msg;
    $('notice').hidden=!msg;
    if(msg)toastTimer=setTimeout(()=>$('notice').hidden=true,ms);
  }
  function chirp(freq=490,duration=.14,delay=0,level=.065) {
    if(!state.sound)return;
    try {
      soundContext ||= new (window.AudioContext||window.webkitAudioContext)();
      const ctx=soundContext,t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      o.type='sine';o.frequency.value=freq;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.014);
      g.gain.exponentialRampToValueAtTime(.0001,t+duration);
      o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.03);
    }catch(e){/* Sound is optional. */}
  }
  function ding(win=false) {
    (win?[392,494,587,784]:[523,659]).forEach((f,i)=>chirp(f,.47,i*.11));
  }

  // Coordinates in the illustration's 1536 × 1024 space. Fairways meet the shore.
  const loc=[[253,556],[445,258],[1102,258],[1302,556],[1078,881],[444,881],[766,557]];
  const docks=[[255,631],[387,340],[1178,340],[1315,634],[1045,951],[477,950],[775,719]];
  // Start, control, control, end, chart label. Indices match E.links.
  const arcs=[
    [76,414,48,331,98,250,218,233,103,300],
    [628,189,714,141,798,141,911,187,768,154],
    [1325,237,1444,241,1494,330,1455,410,1433,300],
    [1354,579,1518,649,1453,798,1312,829,1426,711],
    [1046,921,894,985,634,977,475,923,762,960],
    [217,822,77,787,54,631,190,567,111,700],
    [341,562,408,654,538,655,626,555,477,628],
    [487,264,542,285,581,325,635,376,583,325],
    [1072,269,1014,291,967,327,914,378,962,325],
    [1201,566,1124,655,997,654,905,552,1063,628],
    [938,724,907,667,874,595,830,567,897,669],
    [601,732,610,676,668,600,719,565,640,669]
  ];
  const pos=(x,y)=>'left:'+(x/15.36)+'%;top:'+(y/10.24)+'%';
  function boatAt(point,flip=false) {
    if(!flight)$('boat').style.opacity='1';
    $('boat').style.left=point[0]/15.36+'%';
    $('boat').style.top=point[1]/10.24+'%';
    $('boat').classList.toggle('flip',flip);
  }
  function chart() {
    document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
    document.querySelector('.compass').innerHTML=`<svg viewBox="0 0 100 100" fill="#fff6d7" stroke="#fff6d7">
      <g fill="none" stroke-width="1.5"><circle cx="50" cy="54" r="30"/><circle cx="50" cy="54" r="34"/>
      <path d="M27 31l46 46M27 77l46-46"/></g>
      <path d="M50 14l8 32 32 8-32 8-8 32-8-32-32-8 32-8z"/>
      <path d="M50 14v40l8-8zM90 54H50l8 8zM50 94V54l-8 8zM10 54h40l-8-8z" fill="#176076"/>
      <circle cx="50" cy="54" r="3" fill="#176076"/>
      <text x="50" y="11" text-anchor="middle" font-size="14" stroke="none" font-weight="bold">N</text></svg>`;
    const sparkles=[[753,55],[937,97],[680,240],[514,349],[1144,382],[149,227],[1387,160],[790,737],[826,806],[714,839],[1378,871],[72,626],[271,310],[344,624],[1240,314],[990,688],[481,409],[827,652],[133,152],[1367,734],[152,596],[1508,577],[576,943]];
    $('light').innerHTML=sparkles.map(([x,y],i)=>`<i class="glint" style="${pos(x,y)};animation-delay:-${i*1.08}s"></i>`).join('');
    $('harbours').innerHTML=loc.map(([x,y],n)=>`<div class="place" style="${pos(x,y)}"><button id="p${n}" data-act="port" data-n="${n}"></button></div>`).join('');
  }
  function drawMap(s,steps) {
    let lines='',prices='';
    m.edges.forEach((e,i)=>{
      const {a,b,min,cost}=e,[x,y,x1,y1,x2,y2,u,v,cx,cy]=arcs[i];
      let dir=0;
      for(let j=1;j<steps.length;j++) {
        if(steps[j-1]===a&&steps[j]===b)dir=1;
        if(steps[j-1]===b&&steps[j]===a)dir=-1;
      }
      const d=dir<0?`M${u} ${v} C${x2} ${y2} ${x1} ${y1} ${x} ${y}`:`M${x} ${y} C${x1} ${y1} ${x2} ${y2} ${u} ${v}`;
      if(dir)lines+=`<path d="${d}" class="under"/>`;
      lines+=`<path d="${d}" class="${dir?'selected':a===s.at||b===s.at?'possible':''}"/>`;
      prices+=`<span class="price ${dir?'chosen':''}" style="${pos(cx,cy)}" aria-label="${ports[a]} · ${ports[b]}, ${min} ${minute()}${cost?', '+cost+' '+unit():''}">${icon('Clock3')}${min}${cost?'<span class="money">'+coin+cost+'</span>':'<span class="unit">'+minute()+'</span>'}</span>`;
    });
    $('sails').innerHTML=lines;
    $('prices').innerHTML=prices;
    ports.forEach((name,n)=>{
      const job=m.tasks.find(t=>t.at===n),done=s.mask&(1<<n),on=s.at===n;
      const e=E.edge(m,s.at,n),p=$('p'+n);
      const cls=on?'end':done?'done':job?'job':'';
      const pic=on?'Anchor':done?'Check':job&&job.kind==='unload'?'Flag':job?'Package':'';
      p.innerHTML=`<span class="pin ${cls}">${job&&!on&&!done&&job.kind==='load'?art(job.cargo):pic?icon(pic):''}${name}</span>`;
      p.disabled=!!flight;
      p.title=name+' · '+(on?t('Aktueller Halt','Current stop','จุดแวะปัจจุบัน'):e?e.min+' '+minute()+(e.cost?', '+e.cost+' '+unit():''):t('Zwischenhalt nötig','Transfer required','ต้องแวะที่อื่นก่อน'))+(job?' · '+job.label:'');
      p.setAttribute('aria-label',p.title);
    });
    $('weather').innerHTML=icon(m.base>=1080?'Moon':'Sun')+clock(m.base+s.time);
    $('legend').innerHTML=icon('Clock3')+t('Minuten','Minutes','นาที')+(m.hasBudget?'<span class="money">'+coin+t('Kosten','Cost','ค่าเดินทาง')+'</span>':'');
    drawDeck(s);
    if(!flight)anchorAt(s.at);
  }

  function art(k) {
    if(!Number.isInteger(k))return icon(k);
    const left=(k%4)*100/3,top=Math.floor(k/4)*100/3;
    return `<i aria-hidden="true" class="cargo art${k}" style="background-position:${left}% ${top}%"></i>`;
  }
  function dockAt(n) {
    return matches('(max-width:600px)')?({4:[976,952],5:[591,941],6:[770,788]}[n]||docks[n]):docks[n];
  }
  function anchorAt(n){boatAt(dockAt(n),[2,3,4].includes(n));$('boat').style.opacity='1'}
  function drawDeck(s) {
    $('deck').innerHTML=W.aboard(m,s).map(k=>'<i class="parcel">'+art(k)+'</i>').join('');
  }
  function clearTransfer(){
    clearTimeout(cargoTimer);
    $('transfer').hidden=true;$('cargoCaption').hidden=true;
    $('deck').classList.remove('pending');
  }
  function transfer(s) {
    clearTransfer();
    const job=s.job;
    if(!job||job.kind==='use')return false;
    const inward=job.kind==='load';
    const node=$('transfer'),caption=$('cargoCaption');
    const tag=practice()?m.title:job.label;
    const label=practice()?(inward?t('An Bord','On board','อยู่บนเรือ'):t('Zugestellt','Delivered','ส่งแล้ว')):ports[s.at];
    caption.innerHTML=art(job.cargo)+'<span>'+label+' · <b>'+tag+'</b></span>';
    caption.hidden=false;
    const moving=!state.still&&!reduce();
    if(moving) {
      const [x,y]=loc[s.at],[u,v]=dockAt(s.at);
      const a=[x,y-106],b=[u,v-24],start=inward?a:b,end=inward?b:a;
      const cx=(x+u)/2+(x>775?-145:145),cy=Math.min(y,v)-105;
      // Artwork moves from the actual pickup island to this ship, and back on delivery.
      node.innerHTML=`<div class="crate" style="--x:${start[0]/15.36}%;--y:${start[1]/10.24}%;--mx:${cx/15.36}%;--my:${cy/10.24}%;--tx:${end[0]/15.36}%;--ty:${end[1]/10.24}%">${art(job.cargo)}</div>`;
      node.hidden=false;
      if(inward)$('deck').classList.add('pending');
    }
    cargoTimer=setTimeout(clearTransfer,moving?1530:1200);
    if(inward){chirp(587,.16);chirp(740,.22,.16)}else chirp(784,.36);
    return true;
  }

  let spokenLang=0;
  const reader=makeReader((group,index,error)=>{
    clearTimeout(voiceTimer);
    const notice=$('voiceStatus');notice.hidden=true;
    document.querySelectorAll('[data-say]').forEach(b=>{
      const playing=b.dataset.say===group;
      b.setAttribute('aria-pressed',String(playing));
      b.classList.toggle('speaking',playing);
      if(b.dataset.say==='all')b.innerHTML=playing?icon('Square')+t('Stopp','Stop','หยุด'):icon('Volume2')+t('Vorlesen','Listen','ฟัง');
    });
    const row=group==='all'||group==='thai'?index:group?.startsWith('line')?Number(group.slice(4)):-1;
    document.querySelectorAll('[data-line]').forEach(x=>x.classList.toggle('reading',Number(x.dataset.line)===row));
    if(error) {
      const msg=error==='missing'&&spokenLang===2&&lang!==2?
        ['Keine Thai-Stimme verfügbar. Die Lautschrift funktioniert auch ohne Ton.','No Thai voice available. The reading aid also works without audio.','','Тајски глас није доступан.','Thajský hlas není k dispozici.','Нема глас за тајландски.','タイ語の音声がありません。','Voz em tailandês indisponível.','No hay voz en tailandés.'][lang]:
        error==='missing'&&lang!==2?
        t('Für diesen Text fehlt eine Stimme. Wähle unter «Sprachen» eine Stimme oder öffne die Vollversion.',
          'No voice for this text. Select one under Languages or open the full version.',
          'ไม่มีเสียงสำหรับข้อความนี้ กรุณาเลือกเสียงในเมนูภาษาหรือเปิดเวอร์ชันเต็ม'):
        error==='missing'?t('Keine passende Stimme. Wähle unter Sprachen eine Stimme für Thai.','No matching voice. Select a Thai voice under Languages.','ไม่พบเสียงภาษาไทย โปรดเลือกเสียงในเมนูภาษา'):
        t('Ton nicht verfügbar. Prüfe die Audiowiedergabe.','Audio unavailable. Check your sound settings.','ไม่สามารถเล่นเสียงได้ โปรดตรวจสอบการตั้งค่าเสียง');
      if($('popup').open&&$('speechError')){$('speechError').textContent=msg;return}
      notice.textContent=msg;notice.hidden=false;
      voiceTimer=setTimeout(()=>notice.hidden=true,5500);
    }
  });
  const sayBtn=(name,label,k='Volume2',small=true)=>`<button class="speak ${small?'listenSmall':''}" aria-pressed="false" data-say="${name}" data-act="read" title="${esc(label)}" aria-label="${esc(label)}">${icon(k)}${small?'':label}</button>`;
  function read(group) {
    spokenLang=group==='thai'||group.startsWith('tone')?2:lang;
    const lines=W.lines(raw,spokenLang,state.full);
    if($('popup').open&&$('speechError'))$('speechError').textContent='';
    let queue=lines;
    if(group==='word'||group==='quiz')queue=[m.title];
    if(group==='action'&&practice())queue=[W.sentences(m.lesson,lang,false)[current().mask?1:0]];
    if(group.startsWith('line'))queue=[lines[Number(group.slice(4))]];
    if(group.startsWith('vocab'))queue=[W.word(Number(group.slice(5)),lang)];
    if(group==='sample')queue=[W.word(0,lang)];
    if(group.startsWith('tone'))queue=[thaiExamples[Number(group.slice(4))]];
    if(!queue.every(Boolean))return;
    reader.speak(queue,spokenLang,spokenLang===2?thaiVoice():state.voices[lang],state.rate,group);
  }
  function voiceBar(){
    return `<div class="playbar">
      ${sayBtn('all',t('Vorlesen','Listen','ฟัง'),'Volume2',false)}
      <button class="speed" data-act="speed" aria-pressed="${state.rate<1}" title="${t('Sprechtempo','Speech speed','ความเร็วในการอ่าน')}">${icon('Turtle')}${state.rate<1?'0.75×':'1×'}</button>
      <button class="languageBtn" data-act="speech" title="${t('Sprachen und Stimmen','Languages and voices','ภาษาและเสียง')}">${icon('Languages')}${W.langs[lang].toUpperCase()}${assist===-1?'':' + '+W.langs[assist].toUpperCase()}</button>
    </div>`;
  }
  // Pronunciation is a display layer. Audio, scoring, and the written text retain native Thai.
  const guideLanguage=()=>lang===2&&assist!==-1?assist:lang;
  const romanLabel=()=>['Thai-Lautschrift','Thai pronunciation','คำอ่านอักษรโรมัน','Тајски изговор','Výslovnost thajštiny','Тајландски изговор','タイ語の読み方','Pronúncia do tailandês','Pronunciación del tailandés'][guideLanguage()];
  const thaiActive=()=>lang===2||assist===2;
  const thaiVoice=()=>state.voices[2]||'auto';
  const thaiExamples=['มา','ป่า','บ้าน','ม้า','หมา'];
  const toneLabels=[
    'Mittel|Tief|Fallend|Hoch|Steigend','Mid|Low|Falling|High|Rising','สามัญ|เอก|โท|ตรี|จัตวา',
    'Средњи|Низак|Силазни|Висок|Узлазни','Střední|Nízký|Klesavý|Vysoký|Stoupavý',
    'Среден|Низок|Опаѓачки|Висок|Растечки','中平調|低平調|下降調|高平調|上昇調',
    'Médio|Baixo|Descendente|Alto|Ascendente','Medio|Bajo|Descendente|Alto|Ascendente'
  ];
  const senses=[
    'kommen|Wald|Haus|Pferd|Hund','come|forest|house|horse|dog','มา|ป่า|บ้าน|ม้า|หมา',
    'доћи|шума|кућа|коњ|пас','přijít|les|dům|kůň|pes','доаѓа|шума|куќа|коњ|куче',
    '来る|森|家|馬|犬','vir|floresta|casa|cavalo|cão','venir|bosque|casa|caballo|perro'
  ];
  function roman(text,code=lang){
    if(!state.roman||code!==2||!text)return '';
    const hint=ThaiReading.read(text.replace(/<[^>]*>/g,''));
    return hint?`<span class="roman" lang="th-Latn" dir="ltr">${esc(hint)}</span>`:'';
  }
  function romanSwitch(){
    return `<button type="button" class="romanSwitch" lang="${W.langs[guideLanguage()]}" data-act="roman" aria-pressed="${state.roman}"><span class="romanSign" aria-hidden="true">ǎ</span>${romanLabel()}<i aria-hidden="true"></i></button>`;
  }
  function toneGuide(){
    const uiLang=guideLanguage();
    const labels=toneLabels[uiLang].split('|'),meaning=senses[uiLang].split('|');
    const line=[
      'Der Akzent zeigt den Ton. Doppelte Vokale sind lang. Lies ph, th und kh als p, t und k mit Luftstoss, j etwa wie dsch und y wie deutsches j. Sprich ʉ wie ein u mit ungerundeten Lippen, ɛ wie ä, ɔ wie ein offenes o und ə wie das e in «bitte».',
      'Accents mark tones. Double vowels are long. Say ph, th and kh as p, t and k with a puff of air. Say ʉ like an unrounded u, ɛ as in bed, ɔ as in law, ə as in about.',
      'เครื่องหมายบนสระบอกเสียงวรรณยุกต์ สระที่เขียนซ้ำเป็นสระเสียงยาว ส่วน ph, th, kh มีลมออก',
      'Знак изнад самогласника показује тон. Двоструки самогласник је дуг. Изговори ph, th и kh као п, т и к с издахом. За ʉ изговори у без заокруживања усана.',
      'Znaménko určuje tón. Zdvojená samohláska je dlouhá. Vyslov ph, th a kh jako p, t a k s přídechem. Pro ʉ vyslov u bez zaokrouhlení rtů.',
      'Знакот над самогласката го покажува тонот. Двојната самогласка е долга. Изговори ph, th и kh како п, т и к со издишување. За ʉ изговори у без заоблување на усните.',
      '母音の上の記号は声調、同じ母音が二つ続くと長音です。ph、th、kh は息を強く出す p、t、k です。ʉ は唇を丸めずに発音します。',
      'Os acentos marcam os tons. As vogais duplas são longas. Pronuncia ph, th e kh como p, t e k com um sopro de ar. Para ʉ, diz u sem arredondar os lábios.',
      'Los acentos indican el tono. Las vocales dobles son largas. Pronuncia ph, th y kh como p, t y k con un soplo de aire. Para ʉ, di u sin redondear los labios.'
    ][uiLang];
    const heading=['Die fünf Töne','The five tones','วรรณยุกต์ทั้งห้า','Пет тонова','Pět tónů','Петте тона','五つの声調','Os cinco tons','Los cinco tonos'][uiLang];
    return `<details id="toneGuide" lang="${W.langs[uiLang]}"><summary>${heading} · a à â á ǎ</summary>
      <p>${line}</p><div class="tones">${thaiExamples.map((word,i)=>`<div>
        <span>${labels[i]}</span><strong lang="th">${word}</strong><b lang="th-Latn">${ThaiReading.read(word)}</b><span>${meaning[i]}</span>${sayBtn('tone'+i,word)}</div>`).join('')}</div></details>`;
  }
  function readingBar(){
    if(!thaiActive())return '';
    return `<div class="readingBar">${romanSwitch()}${assist===2?sayBtn('thai','ไทย','Volume2',false):''}</div>`;
  }
  const sub=text=>assist===-1?'':`<span class="translation" lang="${W.langs[assist]}">${text}${roman(text,assist)}</span>`;
  const stepLabel=n=>lang>=3?dyn(0,n):t('Satz '+n+' vorlesen','Read sentence '+n,'ฟังประโยคที่ '+n);
  function renderLetter(){
    if(practice()){
      $('letter').innerHTML=`<div class="row chapter"><span class="eyebrow">${icon('BookOpenText')}${dayLabel()}</span>
        <button class="vocabBtn" data-act="words">${icon('BookMarked')}${t('Wörter','Words','คำศัพท์')}</button></div>
        <div class="wordHero"><button class="wordStamp" data-act="read" data-say="word" aria-label="${m.title}">${art(W.picture(m.lesson))}</button>
        <div><div class="wordTitle"><h1 id="headline">${m.title}</h1>${sayBtn('action',t('Handlung anhören','Listen to the action','ฟังคำสั่ง'))}</div><div class="wordForm"><b>${m.title}</b>${roman(m.title)}${sub(helper?.title)}</div></div></div>
        ${voiceBar()}${readingBar()}<div id="tasks"></div>`;
      return;
    }
    const ai=story()&&state.radio&&state.post?.key===m.key;
    $('letter').innerHTML=`<div class="dockhead"><div class="eyebrow">${icon(daily()?'CalendarDays':'Mail')}${dayLabel()}</div><div class="sprite letter"></div></div>
      <h1>${m.title}</h1>${roman(m.title)}<div class="sender"><i class="sprite ${m.who.toLowerCase()}"></i><div>
      <div class="who"><b>${m.who}</b><span>${m.who==='Mira'?t('Hafenmeisterin','Harbour master','นายท่า'):t('Leuchtturmwärter','Lighthouse keeper','ผู้ดูแลประภาคาร')}</span></div>
      <p data-line="0">${m.letter}${roman(m.letter)}</p>${assist>=0?`<details class="gloss"><summary>${W.names[assist]}</summary>${sub(helper.title)}${sub(helper.letter)}</details>`:''}
      <button class="softbtn" data-act="message" id="message" ${ai?'':'hidden'}>${icon('Radio')}${t('Funkpost','Radio mail','ข้อความทางวิทยุ')} · DE</button></div></div>
      ${voiceBar()}${readingBar()}<div id="tasks"></div>`;
  }
  function drawPlan(s,steps){
    const todo=m.tasks.filter(x=>!(s.mask&1<<x.at));
    const done=m.tasks.length-todo.length;
    if(practice()){
      const action=W.sentences(m.lesson,lang,false)[done===0?0:1];
      $('headline').textContent=action;
      if(lang===2&&state.roman)$('headline').innerHTML=esc(action)+roman(action);
    }
    const words=practice()?W.sentences(m.lesson,lang,state.full):null;
    const gloss=practice()&&assist>=0?W.sentences(m.lesson,assist,state.full):null;
    $('tasks').innerHTML=`<div class="row"><h3>${t('Auftrag','Mission','ภารกิจ')}</h3><span class="counter">${done} / ${m.tasks.length}</span></div>`+
      m.tasks.map((task,i)=>{
        const hit=s.states.find(v=>v.job===task);
        const missing=task.deps.filter(d=>!(s.mask&1<<d));
        const label=practice()?words[i]:task.label;
        const describe=l=>W.conditions(task,m.base,practice()?[]:missing,hit?.wait,l);
        const note=describe(lang);
        const good=hit&&s.late!==task.at;
        const index=practice()?i:i+1;
        return `<div class="taskRow" data-line="${index}"><button class="task ${good?'done':!missing.length?'can':''}" data-act="port" data-n="${task.at}" ${flight?'disabled':''}>
        <span class="symbol">${good?icon('Check'):practice()?i+1:art(task.cargo)}</span>
        <span><b>${ports[task.at]}${practice()&&assist>=0?'<span lang="'+W.langs[assist]+'" class="placeGloss"> · '+W.ports[assist][task.at]+'</span>':''}${hit?' · '+clock(m.base+hit.time):''}</b>${roman(ports[task.at])}${practice()&&assist===2?roman(W.ports[2][task.at],2):''}<span class="note ${s.late===task.at?'caution':''}">${label}${roman(label)}</span>
        ${assist>=0?sub(practice()?gloss[i]:W.ports[assist][task.at]+' · '+helper.tasks[i].label):''}
        ${note?'<em>'+note+'</em>'+roman(note)+(assist>=0?sub(describe(assist)):''):''}</span></button>${sayBtn('line'+index,stepLabel(i+1))}</div>`;
      }).join('');
    const fail=problem(s);
    const ready=s.ok&&!flight;
    const mainAct=flight||ready?'sail':fail||route.length>E.maxLegs?'hint':'pick';
    const tip=flight?t('Unterwegs …','Under way…','กำลังเดินทาง…'):fail|| (ready?lang>=3?dyn(1,m.limit-s.time):t('Alles erledigt! Noch '+(m.limit-s.time)+' Min. Reserve.','Ready! '+(m.limit-s.time)+' min to spare.','พร้อมแล้ว! เหลือเวลา '+(m.limit-s.time)+' นาที'):
      !daily()&&(practice()||m.day===1)&&steps.length===1?t('Wähle den ersten Halt auf der Karte.','Choose your first stop on the map.','เลือกจุดแวะแรกบนแผนที่'):
      t('Folge einer gestrichelten Linie.','Follow a dotted line.','เดินทางตามเส้นประ'));
    const off=steps.length===1||flight?'disabled':'';
    $('plan').innerHTML=`<div class="meter">
        <div class="readout ${s.time>m.limit?'caution':''}">${icon('Clock3')}<div><small>${t('Reisezeit','Travel time','เวลาเดินทาง')}</small><b>${s.time} <span>/ ${m.limit} ${minute()}</span></b></div></div>
        ${m.hasBudget?`<div class="readout ${s.cost>m.budget?'caution':''}">${coin}<div><small>${t('Budget','Budget','งบประมาณ')}</small><b>${s.cost} <span>/ ${m.budget}</span></b></div></div>`:
        `<div class="readout">${icon('Flag')}<div><small>${t('Spätestens','Arrive by','ถึงภายใน')}</small><b>${clock(m.base+m.limit)}</b></div></div>`}
      </div>
      <div><div class="routehead"><h3>${t('Deine Route','Your route','เส้นทาง')}</h3><div>
        <button class="softbtn" data-act="undo" ${off} title="${t('Zurück','Undo','ย้อนกลับ')} (Z)">${icon('Undo2')}${t('Zurück','Undo','ย้อนกลับ')}</button>
        <button class="softbtn" data-act="reset" ${off} aria-label="${t('Route leeren','Clear route','ล้างเส้นทาง')}">${icon('RotateCcw')}</button>
      </div></div>
      <div class="path">${icon('Anchor')}${steps.map(n=>'<b>'+ports[n]+'</b>').join(icon('ChevronRight'))}</div>
      <p class="prompt ${fail?'bad':ready?'success':''}" aria-live="polite">${tip}</p></div>
      <div class="modalbtns">
      <button class="secondary" data-act="hint" ${flight?'disabled':''}>${icon('Lightbulb')}${t('Tipp','Hint','คำใบ้')}</button>
      <button class="primary" data-act="${mainAct}" ${flight?'disabled':''}>${icon(mainAct==='sail'?'Ship':'Compass')}${flight?t('Unterwegs','Under way','กำลังเดินทาง'):ready?t('Ablegen','Set sail','ออกเรือ'):mainAct==='hint'?t('Plan prüfen','Check plan','ตรวจเส้นทาง'):t('Halt wählen','Choose stop','เลือกจุดแวะ')}</button></div>`;
  }
  function problem(s) {
    if(s.lateFlag)return t('Zu spät in ','Too late at ','ถึงช้าเกินไปที่')+ports[s.late]+'.';
    if(s.cost>m.budget)return t('Budget überschritten.','Over budget.','เกินงบประมาณ');
    if(s.time>m.limit)return t('Zeitlimit überschritten.','Time limit exceeded.','เกินเวลาที่กำหนด');
    if(!s.ok&&route.length>E.maxLegs)return t('Kürze deine Route.','Shorten your route.','ลดจำนวนจุดแวะ');
    return '';
  }
  function draw(steps=route) {
    const s=E.trace(m,steps);
    drawMap(s,steps);drawPlan(s,steps);
    $('score').textContent=total();
    if(!flight){state.plans[state.mode]=steps;save()}
  }
  function soundButton() {
    $('sound').innerHTML=icon(state.sound?'Volume2':'VolumeX');
    $('sound').title=state.sound?t('Klänge aus','Mute effects','ปิดเสียงเอฟเฟกต์'):t('Klänge ein','Enable effects','เปิดเสียงเอฟเฟกต์');
    $('sound').setAttribute('aria-label',$('sound').title);
    $('sound').setAttribute('aria-pressed',String(state.sound));
  }
  function header(){
    document.documentElement.lang=W.langs[lang];
    document.title='Inselpost · '+m.title;
    document.body.classList.toggle('learn',practice());
    $('learn').innerHTML=icon('BookOpenText')+t('Sprachreise','Learn','ฝึกภาษา');
    $('story').innerHTML=icon('Sailboat')+t('Reise','Story','เรื่องราว');
    $('daily').innerHTML=icon('CalendarDays')+t('Tagesroute','Daily','รายวัน');
    $('book').innerHTML=icon('BookOpen')+t('Logbuch','Logbook','บันทึก');
    $('langMenu').innerHTML=icon('Languages')+W.langs[lang].toUpperCase();
    $('skip').innerHTML=icon('FastForward')+t('Anlegen','Dock','เข้าเทียบท่า');
    for(const [k,name] of [['langMenu',t('Sprachen und Stimmen','Languages and voices','ภาษาและเสียง')],['help',t('Spielhilfe','How to play','วิธีเล่น')],['settings',t('Einstellungen','Settings','การตั้งค่า')]]){
      $(k).title=name;$(k).setAttribute('aria-label',name);
    }
    for(const [id,name] of [['map',t('Inselkarte','Map','แผนที่')],['harbours',t('Hafen wählen','Pick a port','เลือกท่าเรือ')],['panel',t('Routenplanung','Route planner','วางแผนเส้นทาง')]])$(id).setAttribute('aria-label',name);
    document.querySelector('nav').setAttribute('aria-label',t('Spielmodi','Game modes','โหมดเกม'));
    document.querySelector('.score').setAttribute('aria-label',t('Sterne und Logbuch','Stars and logbook','ดาวและบันทึก'));
    document.querySelector('.score').title=t('Sterne','Stars','ดาว');
    for(const tab of ['learn','story','daily'])$(tab).setAttribute('aria-current',tab===state.mode?'page':'false');
    soundButton();
  }
  function localise(){
    lang=Number.isInteger(state.lang)&&W.langs[state.lang]?state.lang:0;
    assist=state.assist!==lang&&Number.isInteger(state.assist)&&W.langs[state.assist]?state.assist:-1;
    ports=W.ports[lang];m=W.local(raw,lang,state.full);
    helper=assist===-1?null:W.local(raw,assist,state.full);
    header();renderLetter();draw();
  }
  function loadDay(mode=state.mode) {
    if(flight)return;
    reader.stop();clearTransfer();abortRadio();result=null;
    if($('popup').open)$('popup').close();
    state.mode=['learn','story','daily'].includes(mode)?mode:'learn';
    if(daily()&&today()!==state.today){state.plans.daily=null;state.today=today()}
    raw=practice()?W.lesson(state.lesson):E.make({day:state.day,daily:daily()?state.today:'',seed:state.seed,choices:state.choices,course:state.course,focus:state.focus});
    route=state.plans[state.mode]||[raw.start];
    try{E.trace(raw,route)}catch(e){route=[raw.start]}
    $('board').classList.toggle('evening',raw.base>=1080);
    document.body.classList.toggle('still',state.still);
    $('panel').scrollTop=0;
    localise();say('');
    if(!storageOk)say(t('Lokaler Speicher deaktiviert.','Local storage unavailable.','ไม่สามารถบันทึกเกมในเครื่องได้'));
    if(daily()&&state.solved[id()])say(t('Tagesroute gelöst. Dein Bestwert zählt.','Daily solved. Your best score counts.','ทำภารกิจรายวันแล้ว ระบบจะเก็บคะแนนที่ดีที่สุด'));
    if(story())openRadio();
  }


  function stop(n) {
    const s=current();
    if(s.at===n){say(t('Du bist schon hier.','Already here.','คุณอยู่ที่นี่แล้ว'));return}
    if(!E.edge(m,s.at,n)){
      const via=E.legal(m,s.at).filter(x=>E.edge(m,x,n)).map(x=>ports[x]);
      const stops=via.join(t(' oder ',' or ',' หรือ '));
      say(lang>=3?dyn(2,stops):t('Zuerst nach '+stops+'.','First go to '+stops+'.','ไปที่'+stops+'ก่อน'));chirp(240);return;
    }
    if(route.length>E.maxLegs){say(t('Höchstens 14 Etappen.','Maximum of 14 trips.','เดินทางได้ไม่เกิน 14 ช่วง'));return}
    clearTransfer();reader.stop();route.push(n);draw();
    const after=current(),job=m.tasks.find(t=>t.at===n);
    say('');
    const moved=transfer(after);
    if(!moved)chirp([392,440,494,523,587,659,784][n],.27);
    if(problem(after)){clearTransfer();say(problem(after))}
    else if(job&&!(after.mask&1<<n)){
      const stops=job.deps.filter(x=>!(after.mask&1<<x)).map(x=>ports[x]).join(' + ');
      say(lang>=3?dyn(2,stops):t('Zuerst nach '+stops+'.','First visit '+stops+'.','ไปที่'+stops+'ก่อน'));
    }
    else if(after.ok){
      if(!moved)ding();
      if(matches('(max-width:900px)')&&!moved)$('plan').scrollIntoView({block:'nearest'});
    } else if(!moved&&after.wait)say('+'+after.wait+' '+minute());
  }
  function sheet(content,lock=false) {
    reader.stop();
    const popup=$('popup');
    popup.dataset.locked=lock?'1':'0';
    popup.innerHTML=`<div class="sheet">${lock?'':'<button class="iconBtn" data-act="close" aria-label="'+t('Schliessen','Close','ปิด')+'">'+icon('X')+'</button>'}${content}<div aria-live="polite" class="caution" id="speechError"></div></div>`;
    if(!popup.open)popup.showModal();
    popup.scrollTop=0;
    popup.querySelector('button.primary, button.choice, button')?.focus({preventScroll:true});
  }
  const head=(type,title,pic='Mail')=>`<div class="eyebrow">${icon(pic)}${type}</div><h2 id="modaltitle">${title}</h2>`;
  const actions=(...btns)=>'<div class="modalbtns">'+btns.join('')+'</div>';
  const btn=(act,label,pic='',type='primary')=>`<button class="${type}" data-act="${act}">${pic?icon(pic):''}${label}</button>`;
  const routeText=way=>way.map(n=>ports[n]).join(' · ');
  function hint(){
    const s=current(),opt=E.solve(m,route);
    let advice='';
    if(s.ok)advice=s.time===m.best.time?t('Deine Zeit ist optimal.','Your time is optimal.','คุณใช้เวลาน้อยที่สุดแล้ว'):t('Du kannst noch Zeit sparen.','There is a faster route.','มีเส้นทางที่เร็วกว่า');
    else if(opt)advice=t('Nächster sinnvoller Halt','Try this next stop','จุดแวะถัดไปที่แนะนำ')+' · '+ports[opt.route[route.length]];
    else {
      let n=route.length-1;
      while(n>1&&!E.solve(m,route.slice(0,n)))n--;
      advice=t('Gehe zurück bis ','Go back to ','ย้อนกลับไปที่ ')+ports[route[n-1]]+'.';
    }
    sheet(head(t('Navigation','Navigation','การเดินทาง'),t('Ein Tipp vom Steg','A hint from the pier','คำใบ้จากสะพานเทียบเรือ'),'Lightbulb')+`<p>${advice}</p>
      <details class="section"><summary>${t('Eine optimale Route zeigen','Show an optimal route','แสดงเส้นทางที่เร็วที่สุด')}</summary><div class="tipbox"><b>${routeText(m.best.route)}</b><p>${m.best.time} ${minute()}${m.hasBudget?' · '+m.best.cost+' '+unit():''}</p></div></details>`+actions(btn('close',t('Weiterplanen','Continue','วางแผนต่อ'))));
  }
  function picker(){
    const s=current();
    const list=E.legal(m,s.at).map(n=>{
      const e=E.edge(m,s.at,n),job=m.tasks.find(t=>t.at===n&&!(s.mask&1<<n));
      const arrival=E.trace(m,[...route,n]);
      const info=job?((s.mask&job.need)===job.need?job.label:t('Voraussetzung fehlt','Other tasks first','ต้องทำอย่างอื่นก่อน')):t('Zwischenhalt','Stopover','จุดแวะ');
      return `<button class="choice secondary" data-act="pickPort" data-n="${n}">
        ${job?art(job.cargo):icon('Anchor')}<span>${ports[n]} · ${e.min} ${minute()}${e.cost?' · '+e.cost+' '+unit():''}
        <small>${info} · ${clock(m.base+arrival.time)}${arrival.wait?' (+'+arrival.wait+' '+minute()+')':''}</small></span></button>`;
    }).join('');
    sheet(head(t('Ab ','From ','จาก ')+ports[s.at],t('Nächster Halt','Next stop','จุดแวะถัดไป'),'Compass')+list);
  }
  function play() {
    if(flight||!current().ok)return;
    say('');reader.stop();clearTransfer();chirp(311,.55,0,.08);chirp(392,.58,.025);
    if(reduce()||state.still){arrive();return}
    $('board').scrollIntoView({block:'nearest'});
    $('board').setAttribute('aria-busy','true');$('panel').classList.add('sailing');
    $('skip').hidden=false;$('boat').classList.add('moving');
    flight={leg:1,start:null,raf:0,until:0};
    draw(route.slice(0,1));anchorAt(route[0]);
    flight.raf=requestAnimationFrame(frame);
  }
  function frame(ts) {
    if(!flight)return;
    if(flight.until){
      if(ts<flight.until){flight.raf=requestAnimationFrame(frame);return}
      clearTransfer();flight.until=0;
      if(flight.leg===route.length-1){arrive();return}
      flight.leg++;flight.start=null;
    }
    const j=flight.leg,a=route[j-1],b=route[j];
    if(flight.start===null)flight.start=ts;
    const edge=E.edge(m,a,b),i=m.edges.indexOf(edge);
    const progress=Math.min(1,(ts-flight.start)/(610+13*edge.min));
    const p=arcs[i],v=a===edge.a?progress:1-progress,u=1-v;
    const bez=k=>u*u*u*p[k]+3*u*u*v*p[k+2]+3*u*v*v*p[k+4]+v*v*v*p[k+6];
    $('boat').style.opacity=String(Math.min(1,12*progress,12*(1-progress)));
    boatAt([bez(0),bez(1)-13],loc[b][0]<loc[a][0]);
    if(progress>=1){
      const stops=route.slice(0,j+1);
      draw(stops);anchorAt(b);
      const moved=transfer(E.trace(m,stops));
      if(!moved)chirp(440+b*39,.2);
      flight.until=ts+(moved?1590:290);
    }
    flight.raf=requestAnimationFrame(frame);
  }
  const seals=()=>[
    [t('Jungfernfahrt','First voyage','เที่ยวแรก'),t('Eine Tour abschliessen','Finish a trip','จบหนึ่งเที่ยว'),0],
    [t('Auf den Punkt','Perfect','สมบูรณ์แบบ'),t('Drei Sterne erreichen','Earn three stars','ได้สามดาว'),2],
    [t('Sparfuchs','Thrifty','ประหยัด'),t('Mit Restbudget ankommen','Save coins','มีเหรียญเหลือ'),6],
    [t('Zeitgefühl','Timing','ตรงเวลา'),t('Mit Öffnungszeiten planen','Plan for opening times','วางแผนตามเวลาเปิด'),1],
    [t('Tagespost','Daily mail','จดหมายรายวัน'),t('Eine Tagesroute lösen','Solve a daily','จบภารกิจรายวัน'),5],
    [t('Kopfrechnen','Mental maths','คิดเลขในใจ'),t('Eine Rechenfrage lösen','Solve a maths question','ตอบคำถามคำนวณถูก'),4],
    [sunset(),t('Geschichte abschliessen','Complete the story','จบเรื่องราว'),3]
  ];
  function award(i){if(!state.badges.includes(i))state.badges.push(i)}
  function arrive() {
    if(flight)cancelAnimationFrame(flight.raf);
    clearTransfer();flight=null;$('board').setAttribute('aria-busy','false');$('panel').classList.remove('sailing');
    $('skip').hidden=true;$('boat').classList.remove('moving');
    const s=current();if(!s.ok)return;
    result=s;
    const old=state.solved[id()]||0;
    state.solved[id()]=Math.max(old,s.stars);
    const j=state.book.findIndex(r=>r.id===id());
    const entry={id:id(),title:m.title,lang,stars:s.stars,time:s.time,wait:s.waits,cost:s.cost,route:route.slice(),letter:m.reply};
    if(j<0)state.book.unshift(entry);
    else if(state.book[j].time>s.time || (state.book[j].time===s.time&&state.book[j].cost>s.cost))state.book[j]=entry;
    state.book=state.book.slice(0,40);
    const count=state.badges.length;
    award(0);if(s.stars===3)award(1);if(s.cost<m.budget&&m.hasBudget)award(2);
    if(m.tasks.some(t=>t.open))award(3);if(daily())award(4);if(endStory())award(6);
    result.newSeals=state.badges.slice(count);draw();ding(true);receipt();
  }
  function quizData() {
    const s=result,kind=m.day%3;
    let question,value,format=n=>n+' '+minute(),detail;
    if(kind===1||!m.hasBudget) {
      const buffer=4+m.day%6,leave=clock(m.base+m.limit+10),arr=clock(m.base+s.time);
      question=lang>=3?dyn(3,arr,leave,buffer):t(`Dein Zug fährt um ${leave} Uhr. Zum Bahnhof brauchst du ${buffer} Min. Wie viel Puffer bleibt ab Ankunft um ${arr} Uhr?`,`You arrive at ${arr}. Your train leaves at ${leave}. How much time is left after a ${buffer} min walk?`,`คุณมาถึงเวลา ${arr} รถไฟออกเวลา ${leave} ต้องเดินไปสถานีรถไฟอีก ${buffer} นาที จะเหลือเวลากี่นาทีก่อนรถไฟออก`);
      value=m.limit+10-s.time-buffer;
      detail=`${m.limit+10-s.time} − ${buffer} = ${value}`;
    }else if(kind===2) {
      const n=route.length-1;
      question=lang>=3?dyn(4,n):t(`Ein Botendienst berechnet 3 Franken Grundpreis und 2 Franken pro Etappe. Was kosten deine ${n} Etappen?`,`A courier charges CHF 3 plus CHF 2 per leg. How much for ${n} legs?`,`ค่าส่งเริ่มต้น 3 ฟรังก์ บวกอีกช่วงละ 2 ฟรังก์ เดินทาง ${n} ช่วง ต้องจ่ายเท่าไร`);
      value=3+2*n;format=n=>'CHF '+n;detail=`3 + 2 × ${n} = ${value}`;
    }else{
      const appointment=clock(m.base+m.limit);
      question=lang>=3?dyn(5,appointment,s.time):t(`Ein Termin beginnt um ${appointment} Uhr. Wann musst du bei ${s.time} Min. Reisezeit spätestens los, um 10 Min. früher da zu sein?`,`Your meeting starts at ${appointment}. The trip takes ${s.time} minutes. When should you leave to arrive 10 minutes early?`,`คุณมีนัดเวลา ${appointment} ใช้เวลาเดินทาง ${s.time} นาที ต้องออกอย่างช้าที่สุดกี่โมงจึงจะถึงก่อนเวลานัด 10 นาที`);
      value=m.base+m.limit-s.time-10;format=n=>clock(n);detail=`${appointment} − ${s.time+10} ${minute()}`;
    }
    const options=[value,value>5?value-4:value+4,value+6];
    const at=E.hash(m.key+route.join(''))%3;
    options.push(...options.splice(0,at));
    return {question,options,format,detail,value};
  }
  function quizHtml(){
    const q=quizData(),a=state.answers[id()];
    if(a!==undefined)return `<b>${a.correct?t('Richtig gerechnet!','Correct!','ถูกต้อง!'):t('Zum Nachrechnen','Check the maths','ลองคำนวณอีกครั้ง')}</b><p>${esc(a.question)}</p><p>${esc(a.answer)} · ${esc(a.detail)}</p>`;
    return `<h3>${icon('Lightbulb')} ${t('Im Alltag · freiwillig','Everyday maths · optional','คณิตศาสตร์ในชีวิตประจำวัน · เลือกทำได้')}</h3><p>${q.question}</p><div class="quizopts">${q.options.map(n=>`<button class="small" data-act="answer" data-n="${n}">${q.format(n)}</button>`).join('')}</div>`;
  }
  function wordQuestion() {
    const n=m.lesson,size=W.items.length;
    const candidates=Array.from({length:size},(_,i)=>i).filter(i=>W.picture(i)!==W.picture(n));
    const j=E.hash(m.key+lang+state.seed);
    const a=candidates[j%candidates.length], rest=candidates.filter(i=>W.picture(i)!==W.picture(a));
    const options=[a,rest[(j>>>5)%rest.length]];
    options.splice((j>>>11)%3,0,n);
    return `<div class="wordQuestion"><div class="row"><h3>${t('Welches Bild passt?','Which picture matches?','ภาพไหนตรงกับคำนี้')}</h3>${sayBtn('quiz',t('Anhören','Listen','ฟัง'))}</div>
      <div class="wordQuizTitle">${m.title}${roman(m.title)}</div>
      <div class="pictureChoices">${options.map(i=>`<button data-act="guess" data-n="${i}" aria-label="${W.word(i,lang)}">${art(W.picture(i))}</button>`).join('')}</div>
      <p id="feedback" aria-live="polite">${t('Wähle ein Bild oder gehe direkt weiter.','Pick a picture or continue.','เลือกภาพหรือไปต่อได้เลย')}</p></div>`;
  }
  function articleTip(n) {
    const ref=W.reference(n);
    if(!ref||(lang!==0&&assist!==0))return '';
    const phrase=(l,i)=>{
      const text=W.sentences(n,l,state.full)[i];
      const target=(i?ref.same:ref.first)[l];
      const at=text.toLowerCase().indexOf(target.toLowerCase());
      if(at<0)return esc(text);
      const group=esc(text.slice(at,at+target.length));
      const focus=![0,1,7,8].includes(l)?group:group.replace(/^(\S+)/,'<strong>$1</strong>');
      return esc(text.slice(0,at))+'<mark>'+focus+'</mark>'+esc(text.slice(at+target.length));
    };
    return '<div class="articleTip">'+ref.notes.map((notes,i)=>
      '<div class="referent"><span class="stepNo">'+(i+1)+'</span><div><b>'+phrase(lang,i)+'</b>'+roman(phrase(lang,i))+
      (assist<0?'':sub(phrase(assist,i)))+'<p>'+esc(notes[lang])+'</p>'+roman(notes[lang])+
      (assist<0?'':sub(esc(notes[assist])))+'</div></div>').join('')+'</div>';
  }
  function guess(n){
    if(!practice()||!result)return;
    const correct=n===m.lesson;
    if(correct){
      state.words[id()]=true;save();ding();
      $('quiz').innerHTML=`<div class="wordWin">${art(W.picture(n))}<div><b>${icon('Check')} ${m.title}</b>${roman(m.title)}${sub(helper?.title)}<p>${m.reply}${roman(m.reply)}</p>${sub(helper?.reply)}</div></div>${articleTip(n)}`;
    }else{
      $('feedback').textContent=t('Das ist ein anderes Bild. Versuch es noch einmal.','That is a different picture. Try again.','รูปนี้ไม่ตรงกับคำ ลองอีกครั้งนะ');
      chirp(282);
    }
  }
  function receipt() {
    const s=result,delta=s.time-m.best.time,best=m.best;
    const card=state.radio&&story()&&state.post?.key===m.key?state.post:null;
    const answer=`<div class="quiz" id="quiz" aria-live="polite">${practice()?wordQuestion():quizHtml()}</div>`;
    const alt=delta?`${t('Du kannst Zeit sparen.','A faster route exists.','มีเส้นทางที่เร็วกว่า')}<details><summary>${t('Route vergleichen','Compare','เปรียบเทียบ')} · −${delta} ${minute()}</summary><p>${routeText(best.route)} · ${best.time} ${minute()}${m.hasBudget?' · '+best.cost+' '+unit():''}</p></details>`:t('Das ist die schnellste mögliche Ankunft.','That is the fastest possible time.','คุณถึงจุดหมายเร็วที่สุดเท่าที่ทำได้แล้ว');
    const go=practice()?state.lesson===W.items.length-1?t('Wortschatz','Vocabulary','คำศัพท์'):t('Nächstes Wort','Next word','คำถัดไป'):daily()?t('Zur Reise','To story','ไปที่เรื่องราว'):endStory()?t('Weiterspielen','Keep playing','เล่นต่อ'):[3,6,9].includes(m.day)?t('Weg wählen','Choose a path','เลือกเส้นทาง'):t('Nächster Tag','Next day','วันถัดไป');
    sheet(`<div class="eyebrow">${icon('MailOpen')}${dayLabel()}</div>
      <div class="hero"><div class="sprite ${endStory()?'letter':m.who.toLowerCase()}"></div><div><div>${stars(s.stars)}</div><h2 id="modaltitle">${endStory()?t('Fest eröffnet!','Festival time!','เริ่มงานแล้ว!'):s.stars===3?t('Perfekte Route!','Perfect route!','เส้นทางยอดเยี่ยม!'):t('Post zugestellt!','Mail delivered!','ส่งสำเร็จ!')}</h2></div></div>
      ${practice()?'':'<p>'+m.reply+roman(m.reply)+'</p>'+sub(helper?.reply)}
      ${card?`<p class="meta" lang="de">${icon('Radio')} Funkpost · ${esc(card.post)}</p>`:''}
      <div class="tipbox"><h3>${s.time} ${minute()} · ${m.limit-s.time} ${t('Min. Reserve','min spare','นาทีที่เหลือ')}</h3>
      <p>${s.waits?t('Wartezeit ','Wait ','รอ ')+s.waits+' '+minute()+' · ':''}${m.hasBudget?(m.budget-s.cost)+' '+t('Münzen übrig','coins left','เหรียญที่เหลือ')+' · ':''}${alt}</p></div>
      ${s.newSeals.length?`<p class="meta newSeal">${icon('Award')} ${t('Neue Briefmarken','New stamps','แสตมป์ใหม่')} · ${s.newSeals.map(i=>seals()[i][0]).join(', ')}</p>`:''}
      ${answer}
      ${daily()?'<div id="share" class="section">'+btn('copy',t('Tagesergebnis kopieren','Copy result','คัดลอกผลประจำวัน'),'Copy','small')+'</div>':''}
      ${actions(btn('retry',t('Noch mal','Retry','อีกครั้ง'),'RotateCcw','secondary'),btn('advance',go,practice()?'BookOpenText':'Sunrise'))}`,true);
  }


  function branch(){
    const labels=state.day===3?[t('Suche im Blütengarten','Search the garden','ค้นหาในสวนดอกไม้'),t('Suche in der Sternwarte','Search the observatory','ค้นหาที่หอดูดาว')]:
      state.day===6?[t('Treffen im Garten','Meet at the garden','พบกันในสวน'),t('Treffen an der Mühle','Meet at the mill','พบกันที่โรงโม่แป้ง')]:
      [t('Eine Strophe aus dem Garten','A verse from the garden','ท่อนเพลงจากสวน'),t('Eine Strophe von der Sternwarte','A verse from the observatory','ท่อนเพลงจากหอดูดาว')];
    sheet(head(t('Deine Geschichte','Your story','เรื่องราวของคุณ'),t('Welcher Spur folgst du?','Which clue will you follow?','จะตามเบาะแสไหนต่อดี'),'Compass')+
      '<p>'+t('Deine Wahl beeinflusst den nächsten Auftrag.','Your choice shapes tomorrow’s mission.','สิ่งที่คุณเลือกจะมีผลต่อภารกิจถัดไป')+'</p>'+
      labels.map((l,i)=>`<button class="secondary choice" data-act="choice" data-n="${i}">${icon(i?'Telescope':'Flower2')}${l}</button>`).join('')+
      actions(btn('receipt',t('Zur Auswertung','Results','ผลการเล่น'),'','small')),true);
  }
  function selectWord(n){
    state.lesson=n;state.plans.learn=null;loadDay('learn');window.scrollTo(0,0);
  }
  function next(choice) {
    if(practice()){
      if(state.lesson===W.items.length-1){state.plans.learn=null;loadDay('learn');words();return}
      selectWord(state.lesson+1);return;
    }
    if(daily()){loadDay('story');window.scrollTo(0,0);return}
    if([3,6,9].includes(state.day)){
      if(choice===undefined){branch();return}
      state.choices.push(choice);
    }
    const ai=state.radio&&state.post?.key===m.key?state.post:null;
    const record=state.book.find(x=>x.id===id());
    if(ai&&record)record.post=ai.post;
    state.course=ai?ai.kurs:Math.max(0,state.solved[id()]-1);
    state.focus=ai?ai.fracht:(state.focus+1)%8;
    state.day++;state.plans.story=null;state.post=null;
    loadDay('story');window.scrollTo(0,0);
  }
  async function copy() {
    const value='Inselpost · '+showDate(m.daily)+' (UTC)\n'+'★'.repeat(result.stars)+'☆'.repeat(3-result.stars)+'  '+result.time+' '+minute()+' · '+result.cost+' '+unit()+'\n'+(m.limit-result.time)+' '+t('Min. Puffer','min spare','นาทีที่เหลือ');
    try{
      await navigator.clipboard.writeText(value);
      if($('share'))$('share').textContent=t('Ergebnis kopiert.','Result copied.','คัดลอกผลแล้ว');
    }catch(e){
      if($('share')){$('share').innerHTML='<label>'+t('Zum Kopieren','Copy','คัดลอก')+'<textarea class="share" readonly>'+esc(value)+'</textarea></label>';$('share').querySelector('textarea').select()}
    }
  }
  function words(){
    const count=W.items.filter((_,i)=>state.words['w'+lang+'-'+i]).length;
    const cards=W.items.map((item,i)=>{
      const solved=state.words['w'+lang+'-'+i];
      return `<div class="wordTile"><button data-act="wordSelect" data-n="${i}" class="itemPick">
        ${art(W.picture(i))}<b>${W.word(i,lang)}</b>${roman(W.word(i,lang))}${assist===-1?'':sub(W.word(i,assist))}
        <span class="wordMark ${solved?'mastered':''}">${solved?icon('Check'):number(i+1)}</span></button>
        ${sayBtn('vocab'+i,W.word(i,lang))}</div>`;
    }).join('');
    sheet(head(t('Sprachreise','Learn','ฝึกภาษา')+' · '+count+' / '+W.items.length,t('Wortschatz','Vocabulary','คำศัพท์'),'BookMarked')+
      '<p class="meta">'+t('Wähle ein Bild für eine Fahrt. Ein Haken steht für eine gelöste Bildfrage.','Choose a picture to sail. A tick marks a solved picture question.','เลือกรูปเพื่อเริ่มเดินทาง เครื่องหมายถูกหมายถึงตอบคำถามภาพถูกแล้ว')+'</p><div class="wordGrid">'+cards+'</div>'+actions(btn('close',t('Zur Karte','Map','แผนที่'))));
  }
  function book(){
    const album=seals().map(([name,info,n],i)=>{
      const active=state.badges.includes(i);
      const x=(loc[n][0]-215)/1106*100,y=(loc[n][1]-125-215)/594*100;
      return `<div class="stamp ${active?'':'locked'}" title="${info}"><div class="cut"><div style="${active?'background-position:'+x+'% '+y+'%':''}">${active?'':icon('Mail')}</div></div>${name}<div class="meta">${active?t('Gesammelt','Collected','สะสมแล้ว'):info}</div></div>`;
    }).join('');
    const log=state.book.map(rec=>{
      const label=rec.id[0]==='w'?t('Wort','Word','คำ')+' '+(Number(rec.id.split('-')[1])+1):rec.id[0]==='r'?t('Tag','Day','วันที่')+' '+esc(rec.id.slice(1)):showDate(esc(rec.id.slice(1)));
      return `<details><summary class="logline"><b>${esc(rec.title)}<small>${label} · ${rec.time} ${minute()}</small></b><span>${stars(rec.stars)}</span></summary>
      <p lang="${W.langs[rec.lang]||'de'}">${esc(rec.letter)}${rec.lang===2?roman(rec.letter,2):''}</p>${rec.post?'<p lang="de" class="meta">Funkpost · '+esc(rec.post)+'</p>':''}<p class="meta">${esc(routeText(rec.route))}</p></details>`;
    }).join('');
    sheet(head('Inselpost',t('Dein Logbuch','Your logbook','บันทึกของคุณ'),'BookOpen')+`
    <div class="logstats"><div><b>${Object.keys(state.solved).length}</b><span>${t('Touren','Trips','เที่ยว')}</span></div><div><b>${total()}</b><span>${t('Sterne','Stars','ดาว')}</span></div><div><b>${state.bonus}</b><span>${t('Rechenfragen richtig','Maths correct','คำนวณถูก')}</span></div></div>
    ${btn('words',t('Mein Wortschatz','My vocabulary','คำศัพท์ของฉัน'),'BookMarked','small')}
    <h3 class="section">${t('Briefmarken','Stamps','แสตมป์')} · ${state.badges.length} / 7</h3><div class="collection">${album}</div>
    <h3 class="section">${t('Letzte Fahrten','Recent trips','เที่ยวล่าสุด')}</h3>${log||'<p>'+t('Hier erscheint deine erste Fahrt.','Your trips will appear here.','เที่ยวแรกจะแสดงที่นี่')+'</p>'}`+actions(btn('close',t('Zur Karte','Map','แผนที่'),'Map')));
  }
  function help(){
    const lines=[
      t('Sprachreise startet mit dem Saatgut. Höre den Auftrag an und wähle die Mühle auf der Karte. Wähle danach einen Weg über den Markt zum Blütengarten.','Learn starts with seeds. Listen to the mission and select the mill. Then find a route via the market to the garden.','เริ่มฝึกภาษาด้วยคำว่า “เมล็ดพันธุ์” ฟังคำสั่งแล้วเลือกโรงโม่แป้งบนแผนที่ จากนั้นเลือกเส้นทางผ่านตลาดไปยังสวนดอกไม้'),
      t('Wähle unter Sprachen eine Lernsprache, die Übersetzung und die Stimme. Du kannst jeden Satz einzeln hören. Im Wortschatz öffnet ein Bild die passende Übung.','Choose the language, translation and voice. Listen to any line separately. Pick a picture in the vocabulary book to practise.','ในเมนูภาษา ให้เลือกภาษาที่อยากฝึก ภาษาที่ใช้แปล และเสียงอ่าน คุณฟังทีละประโยคได้ แตะรูปในหน้าคำศัพท์เพื่อเปิดแบบฝึกหัดของคำนั้น'),
      t('Gestrichelte Linien verbinden die Häfen. Die Zahlen zeigen die Fahrzeit in Minuten, Münzen die Kosten. Du darfst zurückfahren. Es gibt keinen Zeitdruck beim Nachdenken.','Follow dotted lines. Numbers show travel minutes, coins show the fare. You can revisit a port. Take your time to think.','เส้นประเชื่อมท่าเรือต่าง ๆ ตัวเลขบอกเวลาเดินทางเป็นนาที เหรียญบอกค่าเดินทาง คุณย้อนกลับได้และมีเวลาคิดไม่จำกัด'),
      t('Erledige die Aufgaben in der nötigen Reihenfolge. Vor der Öffnung wartest du automatisch. Warten zählt zur Reisezeit. Maximal 14 Etappen.','Check prerequisites. You wait automatically for opening time. Waiting counts towards the time limit. Up to 14 legs.','ทำภารกิจตามลำดับ ถ้าถึงก่อนเวลาเปิดจะรออัตโนมัติ เวลารอรวมอยู่ในเวลาเดินทาง เดินทางได้ไม่เกิน 14 ช่วง'),
      t('Wenn alles passt, wähle «Ablegen». Die beste Zeit bringt drei Sterne. Brauchst du bis zu fünf Minuten länger, gibt es zwei Sterne. Bei mehr als fünf Minuten Rückstand erhältst du für die gelöste Aufgabe einen Stern. Das Tagesrätsel wechselt um 00:00 UTC.','Set sail when ready. Three stars for the fastest route, two for up to five extra minutes and one for other successful trips. The daily puzzle changes at midnight UTC.','เมื่อวางแผนเรียบร้อยแล้วให้กด “ออกเรือ” ถ้าใช้เวลาน้อยที่สุดจะได้สามดาว ถ้าช้ากว่านั้นไม่เกินห้านาทีจะได้สองดาว ถ้าช้ากว่านั้นแต่ทำสำเร็จจะได้หนึ่งดาว โจทย์รายวันเปลี่ยนเวลา 00:00 UTC')
    ];
    sheet(head('Inselpost',t('Willkommen an Bord','Welcome aboard','ยินดีต้อนรับขึ้นเรือ'),'Sailboat')+'<ol>'+lines.map(x=>'<li>'+x+'</li>').join('')+'</ol>'+actions(btn('close',t('Alles klar','Got it','เข้าใจแล้ว'))));
  }
  function refreshVoices(){
    if($('popup').open&&$('voice')&&document.activeElement!==$('voice'))speechSettings();
  }
  function speechSettings(){
    const dialog=$('popup'),offset=dialog.open?dialog.scrollTop:0;
    const expanded=document.getElementById('toneGuide')?.open;
    const oldFocus=document.activeElement?.id;
    reader.watch(refreshVoices);
    const option=(n,name,on)=>`<option value="${esc(n)}" ${on?'selected':''}>${esc(name)}</option>`;
    const list=reader.voices(lang);
    const selected=state.voices[lang];
    const available=list.some(v=>v.localService);
    const options=option('auto',t('Automatisch · offline','Automatic · offline','อัตโนมัติ · ออฟไลน์'),selected==='auto')+
      (lang<2&&(!compact||practice())?option('clips',t('Eingebettet · offline','Built in · offline','เสียงในเกม · ออฟไลน์'),selected==='clips'):'')+
      list.map(v=>option(v.voiceURI,v.name+' · '+(v.localService?t('Gerät','Device','ในเครื่อง'):t('Online','Online','ออนไลน์')),selected===v.voiceURI)).join('');
    const choices=(idx,secondary=false)=>W.names.map((name,i)=>`<option lang="${W.langs[i]}" value="${i}" ${idx===i?'selected':''} ${secondary&&i===lang?'disabled':''}>${name} · ${W.langs[i].toUpperCase()}</option>`).join('');
    sheet(head('Inselpost',t('Sprachen und Stimmen','Languages and voices','ภาษาและเสียง'),'Languages')+`
      <div class="languagePick">
        <label>${t('Spielsprache','Game language','ภาษาหลัก')}<select id="gameLanguage">${choices(lang)}</select></label>
        <button class="swap" data-act="swap" aria-label="${t('Spielsprache','Game language','ภาษาหลัก')} ⇄ ${t('Übersetzung','Translation','คำแปล')}" title="${W.names[lang]} ⇄ ${W.names[assist]||'–'}" ${assist<0?'disabled':''}>⇄</button>
        <label>${t('Übersetzung','Translation','คำแปล')}<select id="translationLanguage">${option(-1,t('Aus','Off','ปิด'),assist<0)}${choices(assist,true)}</select></label>
      </div>
      ${thaiActive()?'<div class="toneBox">'+romanSwitch()+toneGuide()+'</div>':''}
      <h3>${t('Sprachreise','Learning mode','แบบฝึกภาษา')}</h3>
      <div class="seg"><button data-act="form" data-n="0" aria-pressed="${!state.full}">${t('Kurzaufträge','Short tasks','คำสั่งสั้น')}</button>
      <button data-act="form" data-n="1" aria-pressed="${!!state.full}">${t('Ganze Sätze','Full sentences','ประโยคเต็ม')}</button></div>
      <label for="voice"><b>${t('Stimme','Voice','เสียงอ่าน')} · ${W.names[lang]}</b></label>
      <select id="voice">${options}</select>
      <p class="meta">${compact?t('Die Sprachreise enthält deutsche und englische Aufnahmen. Reise, Tagesroute und Thai nutzen Stimmen des Geräts. Online-Stimmen können Text an den Anbieter senden.',
        'Learning mode includes German and English recordings. Story, daily routes and Thai use device voices. Online voices may send text to their provider.',
        'แบบฝึกภาษามีเสียงภาษาเยอรมันและอังกฤษในตัว ส่วนโหมดอื่นและภาษาไทยใช้เสียงในเครื่อง เสียงออนไลน์อาจส่งข้อความไปยังผู้ให้บริการ'):
        t('Automatisch nutzt lokale Stimmen. Deutsch und Englisch haben zusätzlich eingebettete Aufnahmen. Online-Stimmen können den Text an ihren Anbieter senden.','Auto uses local voices. German and English also have built-in clips. Online voices may send text to their provider.','โหมดอัตโนมัติใช้เสียงในเครื่อง เยอรมันและอังกฤษมีเสียงสำรองในเกม เสียงออนไลน์อาจส่งข้อความไปยังผู้ให้บริการ')}</p>
      ${lang>=2&&!available?'<p class="caution">'+t('Keine lokale Thai-Stimme gefunden.','No local Thai voice found.','ไม่พบเสียงไทยในเครื่อง')+'</p>':''}
      <div class="modalbtns">${sayBtn('sample',t('Probe','Preview','ลองฟัง'),'Volume2',false)}${btn('close',t('Fertig','Done','เสร็จ'))}</div>`);
    if(expanded&&$('toneGuide'))$('toneGuide').open=true;
    if(['gameLanguage','translationLanguage'].includes(oldFocus))$(oldFocus)?.focus?.({preventScroll:true});
    dialog.scrollTop=offset;
  }
  function settings(){
    const toggle=(k,title,inf)=>`<div class="row"><div><b>${title}</b><p class="meta">${inf}</p></div><button data-act="${k}" class="small toggle" aria-pressed="${state[k]}">${state[k]?t('Ein','On','เปิด'):t('Aus','Off','ปิด')}</button></div>`;
    sheet(head('Inselpost',t('Einstellungen','Settings','การตั้งค่า'),'Settings')+
      btn('speech',t('Sprachen und Stimmen','Languages and voices','ภาษาและเสียง'),'Languages','small')+
      '<div class="section">'+toggle('sound',t('Klänge','Sound effects','เสียงเอฟเฟกต์'),t('Unabhängig vom Vorlesen.','Separate from narration.','แยกจากเสียงอ่าน'))+
      toggle('still',t('Weniger Bewegung','Reduce motion','ลดการเคลื่อนไหว'),t('Fahrten sofort abschliessen.','Finish trips immediately.','จบการเดินทางทันที'))+'</div>'+
      `<div class="section">${server?toggle('radio',t('Lokale Funkpost','Local radio mail','ข้อความวิทยุจากเซิร์ฟเวอร์ในเครื่อง'),t('Deutsche Zusatzbriefe nur in der Reise.','Extra letters in German in Story only.','จดหมายเสริมภาษาเยอรมันในโหมดเรื่องราวเท่านั้น')+' · '+radio):'<b>'+t('Lokaler Modus','Local mode','โหมดในเครื่อง')+'</b>'}</div>
      <p class="section">${storageOk?t('Dein Spielstand bleibt in diesem Browser.','Progress stays in this browser.','เกมจะบันทึกไว้ในเบราว์เซอร์นี้'):t('Speichern deaktiviert.','Storage unavailable.','ไม่สามารถบันทึกได้')}</p>
      ${actions(btn('clear',t('Spielstand löschen','Reset progress','ลบข้อมูลเกม'),'Trash2','small'),btn('close',t('Fertig','Done','เสร็จ')))}
      <div class="editions">
        <a href="https://github.com/nobody55555/inselpost" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="https://nobody55555.github.io/inselpost/" target="_blank" rel="noopener noreferrer">Inselpost ↗</a>
        <a href="https://nobody55555.github.io/inselpost/compact/" target="_blank" rel="noopener noreferrer">Kompakt ↗</a>
        <a href="https://nobody55555.github.io/inselpost/de-th/" target="_blank" rel="noopener noreferrer">Deutsch · ไทย ↗</a>
      </div>
      <p class="meta section">Inselpost 1.2 · Lato · Quicksand · Noto Sans Thai · Noto Sans CJK JP · Lucide · eSpeak NG · LAME · ${t('KI-Illustrationen','AI illustrations','ภาพจาก AI')}</p>`);
  }

  // One bounded request per story day. Neither the route nor its constraints change in flight.
  function abortRadio() { if(request)request.abort();request=null;radio='–' }
  async function openRadio() {
    if(!server||!state.radio||!story())return;
    if(state.post?.key===m.key){radio='OK';return}
    const ref=m.key,last=latest();
    const controller=new AbortController();
    request=controller;radio='…';
    const timeout=setTimeout(()=>controller.abort(),30000);
    const body={
      tag:state.day,sterne:last?.stars||0,wartezeit:last?.wait||0,
      zweig:state.choices.length?state.choices[state.choices.length-1]+1:0,
      motiv:state.focus,anlass:state.day<=12?state.day:13,
      variation:E.hash(ref+state.seed)%10000,
      fig:m.who==='Mira'?0:1
    };
    try {
      const response=await fetch('api/post',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal,credentials:'same-origin'});
      if(!response.ok)throw Error('offline');
      const card=await response.json();
      if(typeof card.post!=='string'||card.post.length>220||card.post.length<10||!Number.isInteger(card.kurs)||card.kurs<0||card.kurs>2||!Number.isInteger(card.fracht)||card.fracht<0||card.fracht>7)throw Error('format');
      if(request!==controller||m.key!==ref||daily())return;
      state.post={key:ref,post:card.post,kurs:card.kurs,fracht:card.fracht};save();radio='OK';
      if($('message'))$('message').hidden=false;
    }catch(e){if(request===controller)radio='offline'}
    finally{clearTimeout(timeout);if(request===controller)request=null}
  }
  function handle(action,n,group) {
    const popup=$('popup');
    if(flight){if(action==='skip')arrive();return}
    switch(action){
      case 'read':read(group);break;
      case 'speech':speechSettings();break;
      case 'roman': {
        const isMenu=popup.open;
        state.roman=!state.roman;
        reader.stop();clearTransfer();localise();
        if(isMenu)speechSettings();
        (isMenu?popup:document).querySelector('[data-act="roman"]')?.focus?.({preventScroll:true});
        break;
      }
      case 'swap':
        if(assist>=0){state.lang=assist;state.assist=lang;reader.stop();clearTransfer();localise();speechSettings()}
        break;
      case 'lang':case 'assist':case 'form': {
        if(action==='lang'){
          if(assist===n)state.assist=lang;
          state.lang=n;
        }else if(action==='form')state.full=!!n;
        else state.assist=n;
        reader.stop();clearTransfer();localise();speechSettings();break;
      }
      case 'speed':
        reader.stop();state.rate=state.rate===1 ? .75 : 1;renderLetter();draw();break;
      case 'words':words();break;
      case 'guess':guess(n);break;
      case 'wordSelect':selectWord(n);break;
      case 'learn':case 'story':case 'daily':
        if(action!==state.mode||(daily()&&today()!==state.today))loadDay(action);else if(practice())words();
        break;
      case 'port':stop(n);break;
      case 'pick':picker();break;
      case 'pickPort':popup.close();stop(n);break;
      case 'undo':clearTransfer();reader.stop();if(route.length>1){route.pop();draw();say('');chirp(349)}break;
      case 'reset':clearTransfer();reader.stop();route=[m.start];draw();say('');break;
      case 'sail':play();break;
      case 'book':book();break;
      case 'hint':hint();break;
      case 'help':help();break;
      case 'message':
        if(state.post?.key===m.key)sheet(head(t('Funkpost','Radio mail','ข้อความทางวิทยุ')+' · DE',m.who,'Radio')+'<p lang="de">'+esc(state.post.post)+'</p>'+actions(btn('close',t('Zur Karte','Map','แผนที่'))));
        break;
      case 'settings':settings();break;
      case 'sound':state.sound=!state.sound;save();soundButton();chirp();if(popup.open)settings();break;
      case 'still':state.still=!state.still;save();document.body.classList.toggle('still',state.still);settings();break;
      case 'radio':
        state.radio=!state.radio;state.setRadio=true;save();abortRadio();if(state.radio)openRadio();renderLetter();draw();settings();break;
      case 'clear':
        sheet(head(t('Neustart','Start over','เริ่มใหม่'),t('Alle Fahrten löschen?','Delete all trips?','ลบการเดินทางทั้งหมดหรือไม่'),'Trash2')+'<p>'+t('Du verlierst alle Fortschritte in dieser Version.','All progress in this edition will be lost.','ความคืบหน้าทั้งหมดในเกมเวอร์ชันนี้จะหายไป')+'</p>'+
          actions(btn('settings',t('Abbrechen','Cancel','ยกเลิก'),'','secondary'),btn('erase',t('Löschen','Delete','ลบ'))));break;
      case 'erase':state=fresh();loadDay('learn');break;
      case 'answer':
        if(!result||state.answers[id()]!==undefined)break;
        const q=quizData();
        state.answers[id()]={correct:n===q.value,question:q.question,answer:q.format(q.value),detail:q.detail};
        if(state.answers[id()].correct){ding();state.bonus++;award(5)}else chirp(294);
        save();$('quiz').innerHTML=quizHtml();break;
      case 'advance':next();break;
      case 'choice':next(n);break;
      case 'receipt':receipt();break;
      case 'retry':
        reader.stop();popup.close();route=[m.start];result=null;draw();window.scrollTo(0,0);break;
      case 'copy':copy();break;
      case 'close':reader.stop();popup.close();break;
    }
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-act]');
    if(!b||b.disabled)return;
    const act=b.dataset.act,keyboard=e.detail===0;
    handle(act,Number(b.dataset.n),b.dataset.say);
    if(keyboard&&!$('popup').open&&!flight&&!b.isConnected){
      const back=act==='port'?$('p'+b.dataset.n):document.querySelector('button[data-act="'+act+'"]:not(:disabled)');
      (back||$('p'+current().at)).focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',e=>{
    if($('popup').open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(e.key.toLowerCase()==='z'){e.preventDefault();handle('undo')}
    if(e.key==='Escape'&&flight)arrive();
  });
  $('popup').addEventListener('cancel',e=>{if($('popup').dataset.locked==='1')e.preventDefault()});
  document.addEventListener('change',e=>{
    if(e.target.id==='gameLanguage'||e.target.id==='translationLanguage'){
      const n=Number(e.target.value),main=e.target.id==='gameLanguage';
      if(Number.isInteger(n)&&((n>=0&&n<W.langs.length)||(!main&&n===-1)))handle(main?'lang':'assist',n);
      return;
    }
    if(e.target.id==='voice'){
      reader.stop();state.voices[lang]=e.target.value;save();
      if($('speechError'))$('speechError').textContent='';
    }
  });
  $('popup').addEventListener('close',()=>reader.stop());
  state=load();chart();loadDay();
  $('boot').hidden=true;
  window.addEventListener('pagehide',()=>reader.stop());
  window.addEventListener('resize',()=>{if(!flight)drawMap(current(),route)});
  if(current().ok&&state.solved[id()]&&!daily()){
    result=current();result.newSeals=[];receipt();
  }
})();

