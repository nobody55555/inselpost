// Build-time only. The actual game includes all generated sound clips.
const W=require('../dist/lessons.js'),E=require('../dist/engine.js');
const tracks=[{},{}];
for(const lang of [0,1]){
  const out=tracks[lang];
  for(let i=0;i<W.items.length;i++){
    out[W.items[i][lang]]='Mira';
    for(const full of [false,true])for(const text of W.sentences(i,lang,full))out[text]=i%2?'Finn':'Mira';
  }
  if(process.argv.includes('--compact'))continue;
  for(let c=0;c<2;c++){
    for(let day=1;day<=12;day++){
      const m=E.make({day,choices:[c,c,c]});
      for(const text of W.lines(m,lang))out[text]=m.who;
    }
  }
  for(let focus=0;focus<8;focus++) {
    const m=E.make({day:13,focus});
    out[W.local(m,lang).letter]=m.who;
    for(const task of W.local(m,lang).tasks)
      for(const place of W.ports[lang])out[place+'. '+task.label+'.']=m.who;
  }
}
console.log(JSON.stringify(tracks));
