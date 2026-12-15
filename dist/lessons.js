/* Inselpost 1.2. A language-neutral route is rendered with one or two language tracks. */
'use strict';
const IslandWords=(()=>{
  const E=typeof Insel!=='undefined'?Insel:require('./engine.js');
  const P=typeof IslandPacks!=='undefined'?IslandPacks:require('./packs.js');
  const langs=['de','en','th',...P.codes], names=['Deutsch','English','ไทย',...P.names];
  const ports=[E.ports,['Post Harbour','Mill','Lighthouse','Garden','Observatory','Boatyard','Market'],
    ['ท่าไปรษณีย์','โรงโม่แป้ง','ประภาคาร','สวนดอกไม้','หอดูดาว','อู่เรือ','ตลาด'],...P.ports];
  const from=['am Posthafen','bei der Mühle','beim Leuchtturm','im Blütengarten','bei der Sternwarte','in der Werft','auf dem Markt'];
  const to=['zum Posthafen','zur Mühle','zum Leuchtturm','zum Blütengarten','zur Sternwarte','zur Werft','zum Markt'];
  const en=['the post harbour','the mill','the lighthouse','the flower garden','the observatory','the boatyard','the market'];
  // Sprite index, German headword with article, English, Thai, pickup and delivery ports.
  const items=[
    ['das Saatgut','the seeds','เมล็ดพันธุ์',1,3],
    ['der Brief','the letter','จดหมาย',0,2],
    ['die Bücher','the books','หนังสือ',6,4],
    ['der Schlüssel','the key','กุญแจ',5,1],
    ['die Lupe','the magnifying glass','แว่นขยาย',4,0],
    ['das Päckchen','the parcel','พัสดุ',0,6],
    ['die Farben','the paints','สีวาดรูป',3,5],
    ['die Noten','the sheet music','โน้ตเพลง',1,6],
    ['die Karte','the map','แผนที่',5,2],
    ['die Laterne','the lantern','ตะเกียง',2,0],
    ['das Werkzeug','the tools','เครื่องมือ',6,5],
    ['das Foto','the photo','รูปถ่าย',3,0],
    ['die Linse','the lens','เลนส์',2,4],
    ['die Wimpel','the pennants','ธงราว',1,5],
    ['das Posthorn','the post horn','แตรไปรษณีย์',0,1],
    ['die Windfahne','the weather vane','เครื่องบอกทิศทางลม',5,4],
    ['die Inselpost','the island mail','จดหมายของเกาะ',0,3],
    ['die Rückpost','the return mail','จดหมายขากลับ',6,0]
  ];
  // Original rows use columns 3 and 4 for port numbers. Always access names through word().
  const word=(k,l)=>l<3?items[k][l]:P.nouns[k][l-3][0];
  const endings=[
    ['Im Garten spriessen die ersten Pflanzen.','The first seedlings appear in the garden.','ต้นอ่อนชุดแรกเริ่มงอกในสวนแล้ว'],
    ['Finn liest den Brief und lächelt.','Finn reads the letter and smiles.','ฟินน์อ่านจดหมายแล้วยิ้ม'],
    ['Die Kinder lesen über die Sterne.','The children read about the stars.','เด็ก ๆ อ่านเรื่องดวงดาว'],
    ['Jetzt geht die Tür der Mühle auf.','Now the mill door opens.','ตอนนี้ประตูโรงโม่แป้งเปิดออกแล้ว'],
    ['Mira erkennt die kleine Schrift.','Mira can read the tiny writing.','มีราอ่านตัวหนังสือเล็ก ๆ ได้แล้ว'],
    ['Im Päckchen ist eine Spieluhr.','There is a music box in the parcel.','ในพัสดุมีกล่องดนตรี'],
    ['Das Boot bekommt einen roten Streifen.','The boat gets a red stripe.','เรือมีแถบสีแดงเพิ่มขึ้นมา'],
    ['Auf dem Markt spielt die Band.','The band is playing at the market.','วงดนตรีกำลังเล่นเพลงอยู่ที่ตลาด'],
    ['Auf der Karte findet Finn eine kleine Bucht.','Finn spots a little bay on the map.','ฟินน์เจออ่าวเล็ก ๆ บนแผนที่'],
    ['Die Laterne leuchtet am Steg.','The lantern lights up the pier.','ตะเกียงส่องแสงอยู่ที่สะพานเทียบเรือ'],
    ['Jetzt kann die Werft das Boot reparieren.','The boatyard can repair the boat now.','ตอนนี้ช่างที่อู่เรือซ่อมเรือลำนี้ได้แล้ว'],
    ['Mira hängt das Foto an die Wand.','Mira hangs the photo on the wall.','มีราแขวนรูปถ่ายไว้บนผนัง'],
    ['Durch das Fernrohr sieht man den Mond.','You can see the moon through the telescope.','เรามองเห็นดวงจันทร์ผ่านกล้องโทรทรรศน์'],
    ['Die Wimpel flattern im Wind.','The pennants flutter in the breeze.','ธงราวปลิวตามลม'],
    ['Die Leute hören das Horn bis zum Markt.','People hear the horn all the way to the market.','คนที่อยู่ไกลถึงตลาดก็ยังได้ยินเสียงแตร'],
    ['Die Windfahne zeigt nach Westen.','The weather vane points west.','เครื่องบอกทิศทางลมชี้ไปทางตะวันตก'],
    ['Im Garten öffnet die Gärtnerin die Inselpost.','The gardener opens the island mail in the garden.','ในสวน คนสวนเปิดจดหมายของเกาะ'],
    ['Die Rückpost ist wieder im Posthafen.','The return mail is back at the post harbour.','ตอนนี้จดหมายขากลับอยู่ที่ท่าไปรษณีย์อีกครั้งแล้ว']
  ];
  // Each introduction has its own context. Never infer definiteness from word order alone.
  const introductions=[
    ['das Saatgut','the seeds'],['einen Brief','a letter'],['die Bücher','the books'],
    ['einen Schlüssel','a key'],['eine Lupe','a magnifying glass'],['ein Päckchen','a parcel'],
    ['die Farben','the paints'],['die Noten','the sheet music'],['eine Karte','a map'],
    ['eine Laterne','a lantern'],['das Werkzeug','the tools'],['ein Foto','a photo'],
    ['eine Linse','a lens'],['die Wimpel','the pennants'],['das Posthorn','the post horn'],
    ['eine Windfahne','a weather vane'],['die Inselpost','the island mail'],['die Rückpost','the return mail']
  ];
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  const picture=k=>k>=16?1:k;
  // These nine missions introduce an object, then refer back to it.
  // Thai classifiers here make the reference explicit for learners. They
  // are context-specific examples, not word-for-word German articles.
  const classifiers={1:'ฉบับ',3:'ดอก',4:'อัน',5:'ห่อ',8:'แผ่น',9:'ดวง',11:'ใบ',12:'ชิ้น',15:'เครื่อง'};
  const definite=k=>items[k][0].replace(/^der /,'den ');
  function reference(k){
    const unit=classifiers[k];
    if(!unit)return null;
    const [,e,h]=items[k], [newDE,newEN]=introductions[k];
    const knownDE=definite(k),relative=knownDE.split(' ')[0];
    const firstTH=h+unit+'หนึ่ง',sameTH=h+unit+'นั้น';
    return {
      first:[newDE,newEN,firstTH,...P.nouns[k].map(x=>x[1])],same:[knownDE,e,sameTH,...P.nouns[k].map(x=>x[2])],
      notes:[
        ['Wir erwähnen '+newDE+' zum ersten Mal.','We mention '+newEN+' for the first time.','เราพูดถึง'+firstTH+'เป็นครั้งแรก',...P.notes[0]],
        ['Jetzt meinen wir '+knownDE+', '+relative+' du abgeholt hast.','Now we mean '+e+' you picked up.','ตอนนี้เราหมายถึง'+h+unit+'ที่คุณไปรับมา',...P.notes[1]]
      ]
    };
  }
  function sentences(k,l,full=false){
    const [,e,h,a,b]=items[k],acc=definite(k);
    if(l>=3)return P.lesson(k,l-3,full,a,b);
    const [first,other]=introductions[k];
    if(l===2){
      const ref=reference(k);
      const pickup='ไปรับ'+(ref?ref.first[2]:h);
      const delivery='นำ'+(ref?ref.same[2]:h)+'ไปส่ง';
      return full?[pickup+'ที่'+ports[2][a],delivery+'ที่'+ports[2][b]]:[pickup,delivery];
    }
    if(full&&l===0)return ['Hol '+first+' '+from[a]+' ab.','Bring '+acc+' '+to[b]+'.'];
    if(full)return ['Pick up '+other+' at '+en[a]+'.','Take '+e+' to '+en[b]+'.'];
    if(l===0)return [cap(first)+(k===1||k===5?' abholen':' holen'),
      cap(acc)+(k===1?' zustellen':[0,5,10,12].includes(k)?' liefern':' bringen')];
    return ['Pick up '+other,(k===1||k===0||k===5?'Deliver ':'Bring ')+e];
  }
  function lesson(n) {
    if(!Number.isInteger(n)||n<0||n>=items.length)throw Error('lesson');
    const [g,,,a,b]=items[n],m=E.make({day:1});
    const start=[0,6,5].find(p=>p!==a&&p!==b);
    m.start=start;m.lesson=n;m.key='L'+n;m.who=n%2?'Finn':'Mira';
    m.tasks=[{at:a,deps:[],need:0,open:0,close:0,label:'',kind:'load',cargo:picture(n)},
             {at:b,deps:[a],need:1<<a,open:0,close:0,label:'',kind:'unload',cargo:picture(n)}];
    m.full=(1<<a)|(1<<b);m.limit=Infinity;
    m.best=E.solve(m);m.limit=m.best.time+22;
    return m;
  }

  // EN, TH, sprite number or icon, effect on the ship's cargo.
  const jobs={
    'Brief abholen':['Pick up the letter','ไปรับจดหมายฉบับนั้น',1,'load'],
    'Brief zustellen':['Deliver the letter','นำจดหมายฉบับนั้นไปส่ง',1,'unload'],
    'Lupe holen':['Collect the magnifier','ไปรับแว่นขยาย',4,'load'],
    'Hafenbuch holen':['Collect the port log','ไปรับสมุดบันทึกของท่าเรือ',2,'load'],
    'Karte entziffern':['Decipher the map','อ่านแผนที่ที่เลือนรางให้ออก',8,'use'],
    'Stegplan holen':['Collect the pier plan','ไปรับแผนผังสะพานเทียบเรือ',8,'load'],
    'Hecke vermessen':['Measure the hedge','วัดขนาดแนวรั้วพุ่มไม้','Ruler','use'],
    'Finn berichten':['Report to Finn','รายงานให้ฟินน์ทราบ',8,'use'],
    'Sternenglas holen':['Collect the star glass','ไปรับกระจกลายดาว',12,'load'],
    'Blütenglas holen':['Collect the flower glass','ไปรับกระจกลายดอกไม้',12,'load'],
    'Halterung holen':['Collect a bracket','ไปรับตัวยึดชิ้นหนึ่ง','Wrench','load'],
    'Lampe testen':['Test the lantern','ทดสอบตะเกียง',9,'use'],
    'Eilbrief zustellen':['Deliver express mail','นำจดหมายด่วนไปส่ง',1,'unload'],
    'Schlüssel holen':['Collect the key','ไปรับกุญแจ',3,'load'],
    'Lager öffnen':['Open the storehouse','เปิดห้องเก็บของ',3,'use'],
    'Werkzeug holen':['Pick up the tools','ไปรับเครื่องมือ',10,'load'],
    'Scharnier holen':['Get a hinge','ไปรับบานพับตัวหนึ่ง','DoorOpen','load'],
    'Kiste öffnen':['Open the chest','เปิดหีบ',5,'use'],
    'Foto zeigen':['Show the photo','เอารูปถ่ายให้ดู',11,'use'],
    'Film abholen':['Collect the film','ไปรับฟิล์ม','Film','load'],
    'Film entwickeln':['Develop the film','ล้างฟิล์ม','Film','use'],
    'Wimpel abholen':['Collect the pennants','ไปรับธงราว',13,'load'],
    'Komitee informieren':['Tell the committee','แจ้งให้คณะกรรมการทราบ','MessageCircle','use'],
    'Boot schmücken':['Decorate the boat','ตกแต่งเรือ',13,'use'],
    'Blaue Folie holen':['Collect blue film','ไปรับแผ่นใสสีน้ำเงิน','Layers','load'],
    'Rote Folie holen':['Collect red film','ไปรับแผ่นใสสีแดง','Layers','load'],
    'Folien verteilen':['Hand out the film','แจกแผ่นใส','Layers','use'],
    'Mühlenvers holen':['Collect the mill verse','ไปรับเนื้อเพลงท่อนของโรงโม่แป้ง',7,'load'],
    'Werftvers holen':['Collect the boatyard verse','ไปรับเนื้อเพลงท่อนของอู่เรือ',7,'load'],
    'Gartenvers holen':['Collect the garden verse','ไปรับเนื้อเพลงท่อนของสวน',7,'load'],
    'Sternvers holen':['Collect the star verse','ไปรับเนื้อเพลงท่อนดวงดาว',7,'load'],
    'Lied proben':['Rehearse the song','ซ้อมร้องเพลง',7,'use'],
    'Linse holen':['Pick up a lens','ไปรับเลนส์ชิ้นหนึ่ง',12,'load'],
    'Linse liefern':['Deliver the lens','นำเลนส์ชิ้นนั้นไปส่ง',12,'unload'],
    'Ostposten rufen':['Call the east station','เรียกจุดส่งสัญญาณฝั่งตะวันออกทางวิทยุ','Radio','use'],
    'Westposten rufen':['Call the west station','เรียกจุดส่งสัญญาณฝั่งตะวันตกทางวิทยุ','Radio','use'],
    'Westflagge liefern':['Deliver the west flag','นำธงฝั่งตะวันตกไปส่ง',13,'unload'],
    'Ostflagge liefern':['Deliver the east flag','นำธงฝั่งตะวันออกไปส่ง',13,'unload'],
    'Posthorn holen':['Collect the post horn','ไปรับแตรไปรษณีย์',14,'load'],
    'Fest eröffnen':['Open the festival','เปิดงานเทศกาล',14,'use'],
    'Inselpost bringen':['Deliver the island mail','นำจดหมายของเกาะไปส่ง',1,'unload'],
    'Rückpost holen':['Pick up return mail','ไปรับจดหมายขากลับ',1,'load']
  };
  for(const [g,e,h,n] of [['Päckchen','the parcel','พัสดุ',5],['Windfahne','the weather vane','เครื่องบอกทิศทางลม',15],
    ['Saatgut','the seeds','เมล็ดพันธุ์',0],['Bücher','the books','หนังสือ',2],['Farben','the paints','สีวาดรูป',6],
    ['Einladung','the invitation','บัตรเชิญ',1],['Bauplan','the plan','แบบแปลน',8],['Noten','the sheet music','โน้ตเพลง',7]]){
    jobs[g+' holen']=['Pick up '+e,'ไปรับ'+h,n,'load'];
    jobs[g+' liefern']=['Deliver '+e,'นำ'+h+'ไปส่ง',n,'unload'];
  }
  const german={
    'Brief abholen':'Den Brief abholen','Brief zustellen':'Den Brief zustellen',
    'Lupe holen':'Die Lupe holen','Hafenbuch holen':'Das Hafenbuch holen','Karte entziffern':'Die Karte entziffern',
    'Stegplan holen':'Den Stegplan holen','Hecke vermessen':'Die Hecke vermessen','Finn berichten':'Finn berichten',
    'Sternenglas holen':'Das Sternenglas holen','Blütenglas holen':'Das Blütenglas holen','Halterung holen':'Eine Halterung holen',
    'Lampe testen':'Die Lampe testen','Eilbrief zustellen':'Den Eilbrief zustellen','Schlüssel holen':'Den Schlüssel holen','Lager öffnen':'Das Lager öffnen',
    'Werkzeug holen':'Das Werkzeug holen','Scharnier holen':'Ein Scharnier holen','Kiste öffnen':'Die Kiste öffnen',
    'Foto zeigen':'Das Foto zeigen','Film abholen':'Den Film abholen','Film entwickeln':'Den Film entwickeln',
    'Wimpel abholen':'Die Wimpel abholen','Komitee informieren':'Das Komitee informieren','Boot schmücken':'Das Boot schmücken',
    'Blaue Folie holen':'Die blaue Folie holen','Rote Folie holen':'Die rote Folie holen','Folien verteilen':'Die Folien verteilen',
    'Mühlenvers holen':'Den Mühlenvers holen','Werftvers holen':'Den Werftvers holen','Gartenvers holen':'Den Gartenvers holen',
    'Sternvers holen':'Den Sternvers holen','Lied proben':'Das Lied proben','Linse holen':'Eine Linse holen','Linse liefern':'Die Linse liefern',
    'Ostposten rufen':'Den Ostposten rufen','Westposten rufen':'Den Westposten rufen',
    'Westflagge liefern':'Die Westflagge liefern','Ostflagge liefern':'Die Ostflagge liefern','Posthorn holen':'Das Posthorn holen',
    'Fest eröffnen':'Das Fest eröffnen','Inselpost bringen':'Die Inselpost bringen','Rückpost holen':'Die Rückpost holen'
  };
  for(const [name,article] of Object.entries({Päckchen:'Das',Windfahne:'Die',Saatgut:'Das',Bücher:'Die',Farben:'Die',Einladung:'Die',Bauplan:'Den',Noten:'Die'}))
    for(const verb of ['holen','liefern'])german[name+' '+verb]=article+' '+name+' '+verb;
  // Story titles remain stable identifiers. Localisation does not touch the random generator.
  const story={
    'Das erste Licht':[
      ['The first light','A letter for Captain Finn is waiting at the mill. He has waited years for it. Can you take it to the lighthouse?',
       'Finn unfolds the letter. “My younger sister is coming to the Festival of Lights! We will need all seven lanterns.”'],
      ['แสงแรก','ที่โรงโม่แป้งมีจดหมายถึงกัปตันฟินน์อยู่ฉบับหนึ่ง เขารอจดหมายฉบับนี้มาหลายปีแล้ว ช่วยนำไปส่งที่ประภาคารได้ไหม',
       'ฟินน์คลี่จดหมายออก “น้องสาวของฉันจะมางานเทศกาลแสงไฟ! ถ้าอย่างนั้นเราต้องใช้ตะเกียงทั้งเจ็ดดวงเลย”']],
    'Die blasse Karte':[
      ['The faded map','My younger sister sent a map. The ink has almost faded. Bring the magnifying glass and the old port log to the market.',
       'Under the magnifying glass you spot seven little stars. One is right in the middle of the lake.'],
      ['แผนที่สีจาง','น้องสาวของฉันส่งแผนที่มาด้วย หมึกจางจนแทบมองไม่เห็นแล้ว ไปรับแว่นขยายกับสมุดบันทึกเล่มเก่าของท่าเรือ แล้วมาเจอกันที่ตลาดนะ',
       'เมื่อส่องด้วยแว่นขยายก็เห็นดาวดวงเล็ก ๆ เจ็ดดวง ดวงหนึ่งอยู่กลางน้ำพอดี']],
    'Zwei Spuren':[
      ['Two clues','We have only a few coins. The boatyard has a plan of the old pier. The hedge is still growing in the garden.',
       'Both clues point to the same bay. Finn lets you decide where to look next.'],
      ['สองเบาะแส','เรามีเงินค่าเดินทางแค่ไม่กี่เหรียญ คนที่อู่เรือรู้ว่าสะพานเทียบเรือจมอยู่ที่ไหน ส่วนรั้วพุ่มไม้เก่าก็ยังขึ้นอยู่ในสวน',
       'แนวสะพานเทียบเรือกับแนวรั้วพุ่มไม้ชี้ไปที่อ่าวเดียวกัน ฟินน์ให้คุณเลือกว่าจะไปค้นหาต่อที่ไหน']],
    'Blütenlicht':[
      ['Flower light','We found an empty lantern under the hedge. Bring the flower glass. The workshop opens a little later.',
       'A golden fish appears on the glass. Together the lamps will make a picture.'],
      ['แสงดอกไม้','มีตะเกียงเปล่าอยู่ใต้รั้วพุ่มไม้ ไปรับกระจกลายดอกไม้มาทดสอบตะเกียงกันเถอะ โรงซ่อมจะเปิดช้ากว่าปกติเล็กน้อย',
       'รูปปลาสีทองปรากฏบนกระจก ถ้าเราหาตะเกียงเจอครบทุกดวง ก็จะได้ภาพที่สมบูรณ์']],
    'Sternenglas':[
      ['Starlight','We found an empty lantern under the telescope. Bring the star glass. The workshop opens a little later.',
       'A golden fish appears on the glass. Together the lamps will make a picture.'],
      ['กระจกลายดาว','มีตะเกียงเปล่าอยู่ใต้กล้องโทรทรรศน์ ไปรับกระจกลายดาวมาทดสอบตะเกียงกันเถอะ โรงซ่อมจะเปิดช้ากว่าปกติเล็กน้อย',
       'รูปปลาสีทองปรากฏบนกระจก ถ้าเราหาตะเกียงเจอครบทุกดวง ก็จะได้ภาพที่สมบูรณ์']],
    'Der frühe Bote':[
      ['Express mail','The letter must reach the harbour before the ferry leaves. We need the key to the lantern storehouse too.',
       'Three lanterns hang under a sail. The gardener has been using another as a watering can.'],
      ['ผู้ส่งสารยามเช้า','ซองจดหมายซองหนึ่งต้องไปถึงท่าเรือก่อนเรือข้ามฟากออก ขากลับเรายังต้องไปรับกุญแจห้องเก็บตะเกียงด้วย',
       'มีตะเกียงสามดวงแขวนอยู่ใต้ผ้าใบเรือ คนสวนเคยใช้ตะเกียงดวงที่สี่เป็นบัวรดน้ำ']],
    'Ein langer Schatten':[
      ['A long shadow','The tower casts a shadow on an old chest. The villagers have tools and a matching hinge.',
       'Inside are the sixth lantern and an old photograph. Someone in the picture is holding the seventh.'],
      ['เงาทอดยาว','เงาของยอดหอคอยทอดลงบนหีบเก่าใบหนึ่ง ชาวบ้านมีเครื่องมือกับบานพับที่ใช้กับหีบใบนี้ได้พอดี',
       'ในหีบมีตะเกียงดวงที่หกกับรูปถ่ายตอนอำลา คนหนึ่งในรูปถือตะเกียงดวงที่เจ็ดอยู่']],
    'Das Gartenfoto':[
      ['The garden photo','The photographer is only here for a short visit. Show her the photo and get the film for the darkroom.',
       'The picture shows Finn’s younger sister Liv with a lantern on a little mail boat.'],
      ['ภาพถ่ายในสวน','ช่างภาพคนนี้มาเยี่ยมเราแค่ช่วงสั้น ๆ เอารูปถ่ายให้เธอดูแล้วไปรับฟิล์มเก่ามา ก่อนที่เราจะนำไปล้างในห้องมืด',
       'รูปถ่ายใบใหม่เป็นภาพลิฟ น้องสาวของฟินน์ กำลังถือตะเกียงอยู่บนเรือไปรษณีย์ลำจิ๋ว']],
    'Die letzte Laterne':[
      ['The last lantern','Liv is bringing the last lantern. Collect the pennants and tell the committee. Then take everything to the boatyard.',
       'The pennants dance in the wind. A white sail comes closer. Liv waves from the bow.'],
      ['ตะเกียงดวงสุดท้าย','ลิฟเขียนมาบอกว่าจะนำตะเกียงดวงสุดท้ายมาด้วย ไปรับธงราว แจ้งให้คณะกรรมการต้อนรับทราบ แล้วนำทุกอย่างไปที่อู่เรือ',
       'ธงราวพลิ้วไหวตามลม ใบเรือสีขาวใกล้เข้ามาแล้ว ลิฟยืนโบกมืออยู่ที่หัวเรือ']],
    'Sieben Farben':[
      ['Seven colours','All the lamps have the same colour. Liv remembers some coloured film. Two rolls will be enough for every boat.',
       'Each lantern paints a different stripe on the water. All we need now is the pattern.'],
      ['เจ็ดสี','ตะเกียงทุกดวงส่องแสงเหมือนกันหมดเลย! ลิฟนึกถึงแผ่นใสสีต่าง ๆ แผ่นใสจากสองแห่งก็เพียงพอสำหรับเรือทั้งขบวน',
       'ที่ท่าเรือ แสงตะเกียงแต่ละดวงทอดเป็นริ้วต่างกันบนผิวน้ำ เหลือเพียงจัดริ้วแสงให้เป็นลวดลาย']],
    'Der alte Reim':[
      ['An old rhyme','Each family knows a verse of the festival song. Collect the verses and rehearse together at the market.',
       'The last line says, “Look down at the lake from the sky.” Now Liv knows where to stand.'],
      ['คำคล้องจองเก่า','แต่ละครอบครัวจำเนื้อเพลงเก่าในงานเทศกาลได้ครอบครัวละหนึ่งบรรทัด ไปรวบรวมเนื้อเพลงแต่ละท่อนแล้วให้คนที่ตลาดนำมารวมเป็นเพลงเดียวกัน',
       'บรรทัดสุดท้ายเขียนว่า “มองจากฟ้าลงมายังทะเลสาบ” ตอนนี้ลิฟรู้แล้วว่าเราต้องยืนตรงไหน']],
    'Blick von oben':[
      ['From above','The telescope needs a new lens. While Finn fits it, we can radio both signal stations.',
       'Through the telescope Liv sees a giant seagull. The mail boat is its missing wingtip.'],
      ['มองจากด้านบน','กล้องโทรทรรศน์ต้องใช้เลนส์ใหม่ ระหว่างที่ฟินน์ติดตั้งเลนส์ เราติดต่อจุดส่งสัญญาณทั้งสองแห่งทางวิทยุไปก่อนได้',
       'ลิฟมองผ่านกล้องโทรทรรศน์เห็นเค้าโครงของนกนางนวลตัวมหึมา เรือไปรษณีย์คือปลายปีกส่วนที่ขาดไป']],
    'Das Lichterfest':[
      ['Festival of Lights','The last voyage before the festival! Deliver the flags and bring my post horn to the lighthouse. Liv is waiting for us.',
       'Seven lights float above the lake like a gull. Finn and Liv play the old song. The first festival postcard is waiting for you.'],
      ['เทศกาลแสงไฟ','เที่ยวสุดท้ายก่อนเริ่มงาน! นำธงสัญญาณผืนเล็ก ๆ ไปแจก แล้วเอาแตรไปรษณีย์ของฉันไปที่ประภาคาร ลิฟรอเราอยู่ที่นั่น',
       'แสงไฟเจ็ดดวงลอยอยู่เหนือทะเลสาบเป็นรูปนกนางนวล ฟินน์กับลิฟเล่นเพลงเก่า โปสการ์ดใบแรกจากงานรอคุณอยู่ในตู้จดหมายแล้ว']],
    'Post aus der Ferne':[
      ['Mail from afar','The island choir has sent us its first record. We get to deliver the very first copy.','On the way back you hear the song across the water.'],
      ['จดหมายจากแดนไกล','คณะนักร้องประสานเสียงของเกาะส่งแผ่นเสียงชุดแรกออกมาแล้ว ดีจังที่เราได้นำแผ่นแรกไปส่งด้วยตัวเอง',
       'แค่ตอนขากลับคุณก็ได้ยินเสียงเพลงลอยข้ามน้ำมาแล้ว']],
    'Frischer Wind':[
      ['A fresh breeze','Our young weather watchers have built a weather vane. It needs a good place to stand.','A red tin fish now shows which way the wind blows.'],
      ['สายลมสดชื่น','กลุ่มนักสังเกตอากาศที่อายุน้อยที่สุดในหมู่เกาะสร้างเครื่องบอกทิศทางลมขึ้นมา ตอนนี้ยังขาดแค่ที่เหมาะ ๆ สำหรับติดตั้ง',
       'ตอนนี้ปลาสีแดงที่ทำจากแผ่นโลหะบอกให้รู้ว่าลมพัดมาจากทิศตะวันตก']],
    'Kleine Wunder':[
      ['Tiny wonders','The children are collecting seeds for their island garden. They want to plant the first pots today.','They put a wooden spoon in each pot and write a name on it.'],
      ['สิ่งมหัศจรรย์เล็ก ๆ','เด็ก ๆ กำลังรวบรวมเมล็ดพันธุ์สำหรับสวนเล็ก ๆ ของตัวเองบนเกาะ วันนี้จะเริ่มปลูกในกระถางชุดแรก',
       'เด็ก ๆ ปักช้อนไม้ไว้ในกระถางละหนึ่งคันเพื่อใช้เป็นป้ายชื่อ']],
    'Die Wanderbücherei':[
      ['Floating library','New books for the floating library! Someone hid a recipe in one of them.','Tomorrow there will be apple cake in the reading room.'],
      ['ห้องสมุดเคลื่อนที่','ห้องสมุดลอยน้ำของเรากำลังจะได้หนังสือเพิ่ม มีคนซ่อนสูตรอาหารไว้ในหนังสือเล่มหนึ่ง',
       'พรุ่งนี้ที่ห้องอ่านหนังสือจะมีเค้กแอปเปิลที่ทำตามสูตรที่เพิ่งหาเจอ']],
    'Farben vom See':[
      ['Lake colours','An artist wants to paint the lake in every kind of weather. She needs three shades of blue.','The water on her postcard is the same colour as your boat.'],
      ['สีสันของทะเลสาบ','จิตรกรหญิงคนหนึ่งอยากวาดทะเลสาบในทุกสภาพอากาศ เธอยังขาดสีน้ำเงินอีกสามเฉดที่เลือกไว้',
       'เธอยื่นโปสการ์ดที่วาดเสร็จแล้วให้คุณดู น้ำในภาพมีสีเดียวกับเรือของคุณพอดี']],
    'Ein freier Platz':[
      ['One spare seat','There is one seat left at the island picnic. Can you deliver the last invitation in time?','Friends are waiting at the pier. That spare seat was for you.'],
      ['ที่นั่งว่างหนึ่งที่','งานปิกนิกบนเกาะยังมีที่ว่างอีกหนึ่งที่ เรือของคุณอาจนำบัตรเชิญใบสุดท้ายไปส่งได้ทันเวลา',
       'มีคนกลุ่มเล็ก ๆ รออยู่ที่สะพานเทียบเรือ ที่ว่างนั้นเป็นที่ของคุณ']],
    'Das Papierboot':[
      ['The paper boat','A club is planning a paper boat race. The folding instructions are on their way today.','The first paper boat is floating beside your bow.'],
      ['เรือกระดาษ','ชมรมแห่งหนึ่งกำลังวางแผนจัดแข่งเรือกระดาษพับ วันนี้จะส่งคู่มือพับเรือออกไป',
       'เรือกระดาษลำแรกกำลังลอยโคลงเคลงอยู่ข้างหัวเรือของคุณแล้ว']],
    'Abendkonzert':[
      ['Evening concert','The last page of the music was missing at rehearsal. Today everyone wants to hear how the piece ends.','A gull joins in on the last chord. The audience asks for more.'],
      ['คอนเสิร์ตยามเย็น','ตอนซ้อม โน้ตเพลงหน้าสุดท้ายหายไป วันนี้ทุกคนอยากฟังว่าเพลงจะจบอย่างไร',
       'พอถึงคอร์ดสุดท้าย นกนางนวลก็ร้องคลอขึ้นมา ผู้ชมขอให้เล่นต่ออีกหน่อย']]
  };
  story['Das Himmelsfoto']=story['Das Gartenfoto'].map(([_,letter,reply],i)=>[i?'ภาพถ่ายท้องฟ้า':'The sky photo',letter,reply]);
  const storiesByName=new Map(Object.keys(story).map((name,i)=>[name,P.scenes[i]]));
  const tasksByName=new Map(Object.keys(jobs).map((name,i)=>[name,P.tasks[i]]));
  function local(m,l,full=false){
    const learn=m.lesson!==undefined;
    let title=m.title,letter=m.letter,reply=m.reply;
    if(learn){
      title=word(m.lesson,l);letter=sentences(m.lesson,l,full).join(l===6?'':' ');
      reply=l<3?endings[m.lesson][l]:P.endings[m.lesson][l-3];
    }else if(l>=3){
      [title,letter,reply]=storiesByName.get(m.title)[l-3];
      if(m.title==='Das Lichterfest')reply+=(l===6?'':' ')+P.finale[Number(m.reply.includes('Sternschnuppen'))][l-3];
    }else if(l!==0) {
      [title,letter,reply]=story[m.title][l-1];
      if(m.title==='Das Lichterfest')reply+=m.reply.includes('Sternschnuppen')?
        (l===1?' Shooting stars cross the sky.':' ดาวตกพาดผ่านท้องฟ้าเหนือหอดูดาว'):
        (l===1?' Rose petals drift between the boats.':' กลีบกุหลาบลอยไปบนผิวน้ำระหว่างเรือ');
    }
    const tasks=m.tasks.map((t,i)=>{
      if(learn)return {...t,label:sentences(m.lesson,l,full)[i]};
      const [english,thai,cargo,kind]=jobs[t.label];
      return {...t,cargo,kind,label:l<3?[german[t.label],english,thai][l]:tasksByName.get(t.label)[l-3]};
    });
    return {...m,title,letter,reply,tasks};
  }
  function conditions(task,base,missing,wait,l) {
    const parts=[];
    // Both bounds are inclusive in the route engine.
    if(task.open)parts.push(l>=3?P.format(l-3,6,E.clock(base+task.open)):['ab ','from ','ตั้งแต่ '][l]+E.clock(base+task.open));
    if(task.close)parts.push(l>=3?P.format(l-3,7,E.clock(base+task.close)):['bis ','by ','ไม่เกิน '][l]+E.clock(base+task.close));
    if(missing.length){
      const via=missing.map(k=>ports[l][k]).join(l===2?'และ':' + ');
      parts.push(l>=3?P.format(l-3,2,via):['Zuerst '+via,'First '+via,'ต้องไปที่'+via+'ก่อน'][l]);
    }
    if(wait)parts.push(l>=3?P.format(l-3,8,wait):['Warten '+wait+' Min.','Wait '+wait+' min','รอ '+wait+' นาที'][l]);
    return parts.join(' · ');
  }
  function aboard(m,trace) {
    const cargo=[];
    for(const task of m.tasks)if(task.kind==='unload'&&!task.need)cargo.push({at:-1-task.at,cargo:task.cargo});
    for(const s of trace.states)if(s.job){
      const t=s.job;
      if(t.kind==='load')cargo.push(t);
      else if(t.kind==='unload'&&!t.need){
        const i=cargo.findIndex(x=>x.at===-1-t.at);
        if(i>=0)cargo.splice(i,1);
      }
      if(t.need)for(let i=cargo.length-1;i>=0;i--)if(t.deps.includes(cargo[i].at))cargo.splice(i,1);
    }
    return cargo.map(t=>t.cargo);
  }
  function lines(m,l,full=false){
    if(m.lesson!==undefined)return sentences(m.lesson,l,full);
    const localised=local(m,l);
    return [localised.letter,...localised.tasks.map(t=>l===6?ports[l][t.at]+'。'+t.label+'。':ports[l][t.at]+'. '+t.label+'.')];
  }
  return {word,conditions,picture,langs,names,ports,items,endings,lesson,local,lines,aboard,sentences,reference,story,jobs};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=IslandWords;
