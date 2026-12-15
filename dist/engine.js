/* Inselpost – deterministischer Fahrplan, unabhängig von DOM und Sprachmodell. */
'use strict';
const Insel = (() => {
  const ports = ['Posthafen', 'Mühle', 'Leuchtturm', 'Blütengarten', 'Sternwarte', 'Werft', 'Markt'];
  const links = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[1,6],[2,6],[3,6],[4,6],[5,6]];
  const maxLegs = 14;
  const pad = n => String(n).padStart(2,'0');
  const clock = m => pad(Math.floor(m/60))+':'+pad(m%60);
  function hash(s) {
    let h=2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    return h>>>0;
  }
  function random(seed) {
    let x=hash(seed);
    return n => {
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return Math.floor(x/4294967296*n);
    };
  }
  function edge(m,a,b) { return m.edges.find(e=>(e.a===a&&e.b===b)||(e.b===a&&e.a===b)); }
  function legal(m,at) {
    return m.edges.filter(e=>e.a===at || e.b===at).map(e=>e.a===at?e.b:e.a);
  }
  // A stop can be visited early, but goods only change hands once the prerequisites hold.
  function step(m,s,to) {
    const e=edge(m,s.at,to);
    if (!e) throw new RangeError('Keine direkte Verbindung');
    const t=m.tasks.find(x=>x.at===to && !(s.mask & 1<<to) && (s.mask & x.need)===x.need);
    const eta=s.time+e.min;
    const wait=t?Math.max(0,t.open-eta):0;
    return {at:to,mask:s.mask | (t?1<<to:0),time:eta+wait,cost:s.cost+e.cost,wait,
      late:s.late ?? (t&&t.close>0&&eta>t.close?to:null),lateFlag:s.lateFlag || !!(t&&t.close>0&&eta>t.close),
      waits:s.waits+wait,job:t||null};
  }
  const init = m => ({at:m.start,mask:0,time:0,cost:0,wait:0,waits:0,late:null,lateFlag:false,job:null});
  const finished = (m,s) => s.mask===m.full;
  const valid = (m,s) => !s.lateFlag && s.cost<=m.budget && s.time<=m.limit;
  function trace(m,route) {
    if (!Array.isArray(route)||route[0]!==m.start||route.length>maxLegs+1) throw new RangeError('Falsche Route');
    const states=[init(m)];
    for (const to of route.slice(1)) states.push(step(m,states[states.length-1],to));
    const s=states[states.length-1];
    const ok=finished(m,s)&&valid(m,s);
    const stars= !ok?0:s.time===m.best.time?3:s.time<=m.best.time+5?2:1;
    return {...s,ok,stars,states};
  }
  // Exact multi-criteria search. Dominance includes stops as well as cost and time.
  // Waiting until a fixed opening time is FIFO. Arriving earlier can never be worse.
  function solve(m,prefix=[m.start],order='time') {
    const first=trace(m,prefix);
    const queue=[{...first,route:prefix}], frontier=new Map();
    let winner=null;
    const rank = order==='time'?['time','cost']:['cost','time'];
    function before(a,b) {
      return !b || a[rank[0]]<b[rank[0]] || (a[rank[0]]===b[rank[0]]&&a[rank[1]]<b[rank[1]]);
    }
    while(queue.length) {
      const s=queue.pop();
      if (!valid(m,s) || !before(s,winner)) continue;
      if (finished(m,s)) { winner=s;continue; }
      if (s.route.length>maxLegs) continue;
      const key=s.at*128+s.mask, entries=frontier.get(key)||[];
      if (entries.some(k=>k.cost<=s.cost&&k.time<=s.time&&k.route.length<=s.route.length)) continue;
      entries.push(s); frontier.set(key,entries);
      for(const dest of legal(m,s.at)) {
        const next=step(m,s,dest);
        // There is no reason to spend a loop without completing an errand.
        if(s.route.length>prefix.length && dest===s.route[s.route.length-2] && !s.job) continue;
        queue.push({...next,route:[...s.route,dest]});
      }
    }
    return winner && {time:winner.time,cost:winner.cost,route:winner.route};
  }

  // Story: the festival & the forgotten light. Tasks use port numbers as prerequisites.
  const stories=[
    ['Das erste Licht',0,'Mira',
      'In der Mühle liegt ein Brief für Käpt’n Finn. Seit Jahren wartet er darauf. Bringst du ihn zum Leuchtturm?',
      [[1,'Brief abholen'],[2,'Brief zustellen',[1]]],
      'Finn faltet den Brief auf. «Meine jüngere Schwester kommt zum Lichterfest! Dann brauchen wir alle sieben Laternen.»'],
    ['Die blasse Karte',2,'Finn',
      'Meine jüngere Schwester hat eine Karte mitgeschickt. Die Tinte ist fast weg. Hol die Lupe und das alte Hafenbuch, dann treffen wir uns am Markt.',
      [[4,'Lupe holen'],[0,'Hafenbuch holen'],[6,'Karte entziffern',[4,0]]],
      'Unter der Lupe tauchen sieben winzige Sterne auf. Einer davon liegt mitten im Wasser.'],
    ['Zwei Spuren',6,'Mira',
      'Wir haben nur eine Handvoll Münzen für die Fahrten. Die Werft kennt den versunkenen Steg, im Garten wächst noch die alte Hecke.',
      [[5,'Stegplan holen'],[3,'Hecke vermessen'],[2,'Finn berichten',[5,3]]],
      'Steg und Hecke zeigen auf dieselbe Bucht. Finn überlässt dir die Wahl, wo die Suche weitergeht.'],
    ['Die erste Probe',2,'Finn',
      'Unterm Steg lag eine leere Laterne. Sammle, was wir für die erste Probe brauchen. Die Helfer öffnen erst nach dem Frühstück.',
      [[0,'Zündglas holen'],[5,'Halterung holen'],[6,'Lampe testen',[0,5]]],
      'Auf dem Glas erscheint ein goldener Fisch. Wenn wir alle Lampen finden, ergibt sich ein ganzes Bild.'],
    ['Der frühe Bote',6,'Mira',
      'Ein Umschlag muss vor der Abfahrt der Fähre am Hafen sein. Auf dem Rückweg brauchen wir noch den Schlüssel zum Laternenlager.',
      [[0,'Eilbrief zustellen'],[1,'Schlüssel holen'],[3,'Lager öffnen',[1]]],
      'Drei Lampen hängen unter einem Segeltuch. Eine vierte hat die Gärtnerin als Giesskanne benutzt.'],
    ['Ein langer Schatten',3,'Finn',
      'Der Schatten der Turmspitze fällt auf eine alte Kiste. Die Leute im Dorf haben Werkzeug und ein passendes Scharnier.',
      [[5,'Werkzeug holen'],[6,'Scharnier holen'],[2,'Kiste öffnen',[5,6]]],
      'In der Kiste liegen die sechste Laterne und ein Abschiedsfoto. Eine Person auf dem Foto hält die siebte.'],
    ['Die Fotografin',2,'Mira',
      'Die Fotografin besucht uns nur kurz. Zeig ihr das Bild und hol den alten Film, bevor wir ihn in der Dunkelkammer entwickeln.',
      [[1,'Foto zeigen'],[0,'Film abholen'],[4,'Film entwickeln',[0,1]]],
      'Das neue Bild zeigt Finns jüngere Schwester Liv mit einer Laterne auf einem winzigen Postboot.'],
    ['Die letzte Laterne',4,'Finn',
      'Liv schreibt, dass sie die letzte Lampe mitbringt. Hol die Wimpel, gib dem Empfangskomitee Bescheid und bring alles zur Werft.',
      [[1,'Wimpel abholen'],[6,'Komitee informieren'],[5,'Boot schmücken',[1,6]]],
      'Die Wimpel tanzen im Wind. Ein weisses Segel kommt näher. Liv steht am Bug und winkt.'],
    ['Sieben Farben',5,'Mira',
      'Die Lampen leuchten alle gleich! Liv erinnert sich an farbige Folien. Zwei Vorräte reichen für die ganze Flotte.',
      [[3,'Blaue Folie holen'],[6,'Rote Folie holen'],[0,'Folien verteilen',[3,6]]],
      'Im Hafen malt jede Laterne einen anderen Streifen aufs Wasser. Nur das Muster fehlt.'],
    ['Der alte Reim',0,'Finn',
      'Jede Familie kennt eine Zeile vom alten Festlied. Hol die Strophen ab und lass sie am Markt zu einem Lied zusammensetzen.',
      [[1,'Mühlenvers holen'],[5,'Werftvers holen'],[3,'Gartenvers holen'],[6,'Lied proben',[1,5,3]]],
      'Die letzte Zeile lautet «Sieh vom Himmel auf den See». Jetzt weiss Liv, wo wir stehen müssen.'],
    ['Blick von oben',6,'Mira',
      'Das Fernrohr braucht eine neue Linse. Während Finn sie einbaut, können wir schon die beiden Signalposten anfunken.',
      [[2,'Linse holen'],[4,'Linse liefern',[2]],[3,'Ostposten rufen'],[5,'Westposten rufen']],
      'Durch das Fernrohr sieht Liv den Umriss einer riesigen Möwe. Das Postboot ist die fehlende Flügelspitze.'],
    ['Das Lichterfest',0,'Finn',
      'Die letzte Fahrt vor dem Fest! Verteile die Signalfähnchen und bring mein Posthorn zum Turm. Liv wartet dort auf uns.',
      [[5,'Westflagge liefern'],[3,'Ostflagge liefern'],[6,'Posthorn holen'],[2,'Fest eröffnen',[5,3,6]]],
      'Sieben Lichter schweben wie eine Möwe über dem See. Finn und Liv spielen das alte Lied. In deinem Postfach wartet schon die erste Karte vom Fest.']
  ];
  const branchNames=['Blütenfest','Sternennacht'];
  function story(day,choices) {
    const entry=stories[day-1];
    const [title,start,who,letter,tasks,reply]=entry;
    const s={title,start,who,letter,tasks:tasks.map(t=>[...t]),reply};
    const sky=choices[Math.floor((day-4)/3)]===1;
    if(day===4) {
      s.title=sky?'Sternenglas':'Blütenlicht';
      s.letter=sky?'Unter dem Fernrohr lag eine leere Laterne. Hol das Sternenglas für die Probe. Die Werkstatt öffnet etwas später.':'Unter der Hecke lag eine leere Laterne. Hol das Blütenglas für die Probe. Die Werkstatt öffnet etwas später.';
      s.tasks[0]=sky?[4,'Sternenglas holen']:[3,'Blütenglas holen'];
      s.tasks[2][2]=[s.tasks[0][0],5];
    }
    if(day===7) {
      s.title=sky?'Das Himmelsfoto':'Das Gartenfoto';
      s.tasks[0]=sky?[1,'Foto zeigen']:[3,'Foto zeigen'];
      s.tasks[2][2]=[0,s.tasks[0][0]];
    }
    if(day===10) {
      s.tasks[2]=sky?[4,'Sternvers holen']:[3,'Gartenvers holen'];
      s.tasks[3][2]=[1,5,s.tasks[2][0]];
    }
    if(day===12) s.reply+=(choices.reduce((a,b)=>a+b,0)>=2?' Sternschnuppen ziehen über die Sternwarte.':' Rosenblätter treiben zwischen den Booten.');
    return s;
  }
  const cargo=[
    ['Post aus der Ferne','Päckchen','Der Inselchor hat seine erste Schallplatte verschickt. Schön, dass wir das erste Exemplar selbst überbringen dürfen.','Schon auf dem Rückweg hörst du das Lied über das Wasser klingen.'],
    ['Frischer Wind','Windfahne','Die jüngste Wettergruppe der Inseln hat eine Windfahne gebaut. Jetzt fehlt ihr noch ein guter Platz.','Ein roter Fisch aus Blech zeigt jetzt den Westwind an.'],
    ['Kleine Wunder','Saatgut','Die Kinder sammeln Saatgut für ihren eigenen kleinen Inselgarten. Heute werden die ersten Töpfe bepflanzt.','Sie stecken einen Holzlöffel als Namensschild in jeden Topf.'],
    ['Die Wanderbücherei','Bücher','Unsere schwimmende Bibliothek bekommt Nachschub. In einem der Bücher hat jemand ein Rezept versteckt.','Morgen gibt es im Lesesaal Apfelkuchen nach dem wiedergefundenen Rezept.'],
    ['Farben vom See','Farben','Eine Malerin will den See bei jeder Wetterlage malen. Ihr fehlen drei ganz bestimmte Blautöne.','Sie hält dir die fertige Postkarte hin. Auf dem Bild trägt das Wasser genau die Farbe deines Bootes.'],
    ['Ein freier Platz','Einladung','Beim Inselpicknick ist noch ein Platz frei. Vielleicht kann dein Boot die letzte Einladung rechtzeitig überbringen.','Eine kleine Runde wartet am Steg. Der freie Platz war für dich.'],
    ['Das Papierboot','Bauplan','Ein Verein plant ein Rennen mit gefalteten Booten. Die Faltanleitung geht heute auf die Reise.','Schon schaukelt das erste Papierboot neben deinem Bug.'],
    ['Abendkonzert','Noten','Bei der Probe fehlte die letzte Seite der Partitur. Heute wollen alle hören, wie das Stück endet.','Beim Schlussakkord stimmt eine Möwe ein. Das Publikum bittet um eine Zugabe.']
  ];
  function extraStory(r,n,focus) {
    const [title,item,letter,reply]=cargo[focus??r(cargo.length)];
    const all=ports.map((_,i)=>i),pop=()=>all.splice(r(all.length),1)[0];
    const start=pop(),a=pop(),b=pop(),c=pop(),d=pop();
    const tasks=[[a,item+' holen'],[b,'Inselpost bringen']];
    if(n===4) tasks.push([c,'Rückpost holen']);
    tasks.push([d,item+' liefern',[a]]);
    return {title,start,who:r(2)?'Mira':'Finn',letter,reply,tasks};
  }
  function make({day=1,daily='',choices=[],seed=0,course=1,focus=0}={}) {
    const isDaily=!!daily, fixed=!isDaily&&day<=12;
    // A UTC puzzle deliberately ignores campaign score, the model, and the player's seed.
    const key=isDaily?'T'+daily:'R'+day+'-'+choices.join('')+'-'+(day<=3?'0':seed+'-'+course+'-'+focus);
    const r=random('see-v1-'+key);
    const info=fixed?story(day,choices):extraStory(r,isDaily||day%3?4:3,isDaily?null:focus);
    const stage=isDaily?10:day;
    const base=stage===12?18*60:480+30*(stage<=2?0:r(9));
    const tasks=info.tasks.map(([at,label,deps=[]])=>({at,label,deps,need:deps.reduce((v,x)=>v|1<<x,0),open:0,close:0}));
    const edges=links.map(([a,b],i)=>{
      const min=stage===1?[10,21,11,14,19,12,12,7,9,8,10,7][i]:5+r(15);
      return {a,b,min,cost:stage>=3?Math.max(1,7-Math.floor(min/3)+r(3)):0};
    });
    const m={...info,day:stage,daily,base,key,edges,tasks,limit:Infinity,budget:Infinity,
      full:tasks.reduce((v,t)=>v|1<<t.at,0),best:{time:-1},hasBudget:stage>=3};
    const difficulty=isDaily?1:course;
    if (stage>=4 && stage!==5) {
      const gate=stage===4?1:r(2);
      tasks[gate].open=16+r(20);
    }
    const cheap=solve(m,undefined,'cost'),fast=solve(m);
    if(m.hasBudget) {
      const gap=Math.max(0,fast.cost-cheap.cost);
      m.budget=cheap.cost+(gap>0?Math.floor(gap*[0.85,0.55,0.25][difficulty]):2);
    }
    let ok=solve(m);
    if(stage>=5) {
      const job=stage===5?tasks[0]:tasks[r(2)];
      const arrival=trace(m,ok.route).states.find(s=>s.job===job).time;
      job.close=arrival+3+r(7);
    }
    m.best=solve(m);
    m.limit=stage===1?35:m.best.time+(stage===2?16:[20,13,8][difficulty]+r(6));
    return m;
  }
  function advice(m,route) {
    const s=trace(m,route), possible=solve(m,route);
    if(s.ok) {
      if(s.time===m.best.time)return 'Diese Route ist zeitlich optimal.';
      const i=m.best.route.findIndex((at,k)=>at!==route[k]);
      const tip=i<0?'Lasse die letzten überflüssigen Halte weg.':'Probiere ab '+ports[m.best.route[i-1]]+' den Weg nach '+ports[m.best.route[i]]+'.';
      return 'Es geht noch '+(s.time-m.best.time)+' Min. schneller. '+tip;
    }
    if(!possible) {
      let n=route.length-1;
      while(n>1&&!solve(m,route.slice(0,n))) n--;
      return 'Mit diesem Plan klappt es nicht mehr. Gehe '+(route.length-n)+' Schritt'+(route.length-n===1?'':'e')+' zurück bis '+ports[route[n-1]]+'.';
    }
    const next=possible.route[route.length],e=edge(m,s.at,next);
    return 'Nächster sinnvoller Halt: '+ports[next]+' ('+e.min+' Min.'+(m.hasBudget?', '+e.cost+' Münzen':'')+'). Ab dort bleibt eine passende Route offen.';
  }
  return {make,edge,legal,trace,solve,advice,hash,clock,ports,links,maxLegs,branchNames};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Insel;
