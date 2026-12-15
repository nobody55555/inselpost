/* Offline clips and browser speech. Remote voices are only used after individual selection. */
'use strict';
function makeReader(update) {
  // Some embedded browsers block even the getter. Wait for a user action.
  let api=null,watching=false;
  function device(){
    try{return api ||= window.speechSynthesis || null}
    catch(e){return null}
  }
  function watch(fn){
    if(watching)return;
    try {
      const speech=device();
      if(!speech?.addEventListener)return;
      speech.addEventListener('voiceschanged',fn);
      watching=true;
    }catch(e){/* Device voices are optional. */}
  }
  function cancelVoice(){
    if(!utterance)return;
    utterance.onstart=utterance.onend=utterance.onerror=null;
    utterance=null;
    try{api?.cancel()}catch(e){}
  }
  let player=null, job=null, timer=0, utterance=null;
  const tags=['de-DE','en-GB','th-TH','sr-RS','cs-CZ','mk-MK','ja-JP','pt-PT','es-ES'];
  const langOf=v=>v.lang.toLowerCase().split(/[-_]/)[0];
  function voices(lang) {
    try{return (device()?.getVoices()||[]).filter(v=>langOf(v)===tags[lang].slice(0,2))
      .sort((a,b)=>Number(!!b.localService)-Number(!!a.localService)||Number(b.lang===tags[lang])-Number(a.lang===tags[lang])||Number(!!b.default)-Number(!!a.default));}
    catch(e){return []}
  }
  function stop(error='') {
    const old=job;
    job=null;clearTimeout(timer);
    if(player){player.onended=null;player.onerror=null;try{player.pause()}catch(e){}}
    cancelVoice();
    if(old||error)update(null,-1,error);
  }
  function speak(lines,lang,choice,speed,group){
    if(job?.group===group){stop();return}
    stop();
    const builtIn=typeof VOICE_TRACKS!=='undefined'?VOICE_TRACKS[lang]:null;
    const clipsOnly=choice==='clips'&&lines.every(line=>builtIn?.[line]);
    const list=clipsOnly?[]:voices(lang);
    const voice=choice==='clips'||choice==='auto'?list.find(v=>v.localService===true):
      list.find(v=>v.voiceURI===choice);
    const ticket={group};
    job=ticket;
    function read(i) {
      if(job!==ticket)return;
      if(i===lines.length){stop();return}
      const line=lines[i];
      update(group,i,'');
      let complete=false,tryingClip=false;
      function advance(){
        if(job!==ticket||complete)return;
        complete=true;clearTimeout(timer);utterance=null;read(i+1);
      }
      function clip(){
        if(tryingClip||job!==ticket||complete)return;
        tryingClip=true;clearTimeout(timer);
        cancelVoice();
        const mp3=builtIn?.[line];
        if(!mp3){stop('missing');return}
        const failed=()=>{if(job===ticket&&!complete)stop('audio')};
        try {
          player ||= new Audio();
          player.onended=advance;player.onerror=failed;
          player.src='data:audio/mpeg;base64,'+mp3;
          player.defaultPlaybackRate=speed;player.playbackRate=speed;
          player.preservesPitch=true;
          player.play()?.catch(failed);
        }catch(e){failed()}
      }
      if(!voice || !api){clip();return}
      try{
        utterance=new window.SpeechSynthesisUtterance(line);
        utterance.voice=voice;utterance.lang=voice.lang||tags[lang];utterance.rate=speed*.94;
        utterance.onend=advance;utterance.onerror=clip;
        timer=setTimeout(clip,5000);
        utterance.onstart=()=>{if(job===ticket){clearTimeout(timer);timer=setTimeout(clip,Math.max(13000,line.length*300))}};
        if(api.paused)api.resume();
        api.speak(utterance);
      }catch(e){clip()}
    }
    read(0);
  }
  return {stop,speak,voices,watch,get group(){return job?.group||''}};
}
