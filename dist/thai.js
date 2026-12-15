/* Latin reading aid for the fixed Thai text. No online service, no letter-by-letter guess.
   Spelling: plain/à/â/á/ǎ = mid/low/falling/high/rising. Double steady vowels are long.
   Multi-vowel sounds (ia, ʉa, ua) are shown as a unit. A missing segmentation returns no hint. */
'use strict';
const ThaiReading=(()=>{
 const source=`
ไป pai ที่ thîi รับ ráp ส่ง sòng นำ nam หนึ่ง nʉ̀ng เรือ rʉa จดหมาย jòt-mǎai เรา rao มา maa ของ khɔ̌ɔng ดวง duang ตะเกียง tà-kiang ถึง thʉ̌ng อยู่ yùu แล้ว lɛ́ɛo นี้ níi นั้น nán เป็น pen คุณ khun ไปรษณีย์ prai-sà-nii แรก rɛ̂ɛk ใน nai ตอน tɔɔn เครื่อง khrʉ̂ang มี mii สี sǐi ลม lom ท่า thâa เพลง phleeng ใบ bai สวน sǔan แผ่น phɛ̀n ดาว daao รูปถ่าย rûup-thàai บอก bɔ̀ɔk จะ jà ให้ hâi โรง roong อู่ ùu แผนที่ phɛ̌ɛn-thîi แสง sɛ̌ɛng ธง thong คน khon ทิศทาง thít-thaang ตลาด tà-làat ครั้ง khráng แว่นขยาย wɛ̂n-khà-yǎai ได้ dâai พัสดุ phát-sà-dù รูป rûup บน bon เกาะ kɔ̀ โม่ môo แป้ง pɛ̂ɛng ดู duu ฉบับ chà-bàp พูด phûut หมาย mǎai หนังสือ nǎng-sʉ̌ʉ กุญแจ kun-jɛɛ เลนส์ len เก่า kào จาก jàak ดอกไม้ dòok-máai ออก ɔ̀ɔk ราว raao ขากลับ khǎa-klàp งาน ngaan ประภาคาร prà-phaa-khaan ฟินน์ fin เปิด pə̀ət เล็ก lék วาด wâat ชิ้น chín แตร trɛɛ ก็ kɔ̂ɔ ยัง yang เจ็ด jèt น้ำ náam ว่า wâa ลิฟ líp สุดท้าย sùt-tháai ลอย lɔɔi หอ hɔ̌ɔ เมล็ด má-lét พันธุ์ phan ดอก dòok อัน an ห่อ hɔ̀ɔ โน้ต nóot กำลัง kam-lang เครื่องมือ khrʉ̂ang-mʉʉ ตะวัน tà-wan รอ rɔɔ กับ kàp กระจก krà-jòk เนื้อเพลง nʉ́a-phleeng ทะเลสาบ thá-lee-sàap อ่าน àan เล่น lên สะพาน sà-phaan เทียบ thîap มอง mɔɔng ไฟ fai ต้อง tɔ̂ng ใช้ chái ด้วย dûai กัน kan ลาย laai ทุก thúk ใส sǎi ท่อน thɔ̂n นก nók นางนวล naang-nuan ตัว tua ขึ้น khʉ̂n เจอ jəə ไว้ wái เห็น hěn กล้อง klɔ̂ng โทรทรรศน์ thoo-rá-thát ทาง thaang ตก tòk อีก ìik เทศกาล thêet-sà-kaan แค่ khɛ̂ɛ รั้ว rúa พุ่มไม้ phûm-máai ภาพ phâap ก่อน kɔ̀ɔn ห้อง hɔ̂ng หีบ hìip สัญญาณ sǎn-yaan เหนือ nʉ̌a โปสการ์ด póos-káat ฝั่ง fàng ชุด chút เริ่ม rə̂əm เด็ก dèk แดง dɛɛng ส่อง sɔ̀ng ซ่อม sɔ̂m ลำ lam ผ่าน phàan ตาม taam เสียง sǐang น้อง nɔ́ɔng สาว sǎao ฉัน chǎn ทั้ง tháng พอดี phɔɔ-dii สอง sɔ̌ɔng เงิน ngən รู้ rúu แนว nɛɛo หา hǎa ใต้ tâai ทดสอบ thót-sɔ̀ɔp ทอด thɔ̂ɔt เอา ao เธอ thəə ฟิล์ม fiim คณะ khá-ná แห่ง hɛ̀ng สำหรับ sǎm-ràp แต่ละ tɛ̀ɛ-lá ฟ้า fáa จุด jùt วิทยุ wít-thá-yú ขาด khàat ตู้ tûu ร้อง rɔ́ɔng วัน wan ว่าง wâang บัตร bàt เชิญ chəən กระดาษ krà-dàat มีรา mii-raa ดนตรี don-trii เพิ่ม phə̂əm อ่าว àao ช่าง châang แขวน khwɛ̌ɛn ไกล klai ได้ยิน dâi-yin ชี้ chíi ถ้า thâa อย่าง yàang เลย ləəi จาง jaang ไม่ mâi สมุด sà-mùt บันทึก ban-thʉ́k เล่ม lêm ส่วน sùan เดียวกัน diao-kan เลือก lʉ̂ak ต่อ tɔ̀ɔ เปล่า plào เถอะ thə̀ ช้า cháa กว่า kwàa ปกติ pòk-kà-tì เล็กน้อย lék-nɔ́ɔi ปลา plaa ผู้ phûu ยาม yaam ซอง sɔɔng ข้าม khâam เก็บ kèp สาม sǎam เงา ngao ลง long บานพับ baan-pháp ถือ thʉ̌ʉ ภาพถ่าย phâap-thàai ล้าง láang ใหม่ mài เขียน khǐan แจ้ง jɛ̂ɛng กรรมการ kam-má-kaan ทราบ sâap ยืน yʉʉn หัว hǔa ต่าง tàang ริ้ว ríu ผิว phǐu จัด jàt ครอบครัว khrɔ̂ɔp-khrua ละ lá บรรทัด ban-thát รวบรวม rûap-ruam ระหว่าง rá-wàang ติดตั้ง tìt-tâng แจก jɛ̀ɛk นัก nák ตัวเอง tua-eeng กลุ่ม klùm อากาศ aa-kàat ทำ tham กระถาง krà-thǎang ห้องสมุด hɔ̂ng-sà-mùt สูตร sùut อยาก yàak พับ pháp ซ้อม sɔ́ɔm ท้อง thɔ́ɔng เรียก rîak แบบแปลน bɛ̀ɛp-plɛɛn ต้น tôn อ่อน ɔ̀ɔn งอก ngɔ̂ɔk ยิ้ม yím เรื่อง rʉ̂ang ประตู prà-tuu กล่อง klɔ̀ng แถบ thɛ̀ɛp วง wong ผนัง phà-nǎng จันทร์ jan ปลิว pliu กัปตัน kàp-tan เขา khǎo หลาย lǎai ปี pii ช่วย chûai ไหม mǎi คลี่ khlîi หมึก mʉ̀k จน jon แทบ thɛ̂ɛp นะ ná เมื่อ mʉ̂a กลาง klaang เบาะแส bɔ̀-sɛ̌ɛ ค่า khâa เดินทาง dəən-thaang กี่ kìi เหรียญ rǐan จม jom ค้น khón ทอง thɔɔng ปรากฏ praa-kòt ครบ khróp สมบูรณ์ sǒm-buun สาร sǎan เช้า cháao ฟาก fâak ผ้าใบ phâa-bai เคย khəəi สี่ sìi บัว bua รด rót ยาว yaao ยอด yɔ̂ɔt หอคอย hɔ̌ɔ-khɔɔi ชาว chaao บ้าน bâan หก hòk อำลา am-laa เยี่ยม yîam ช่วง chûang สั้น sân มืด mʉ̂ʉt จิ๋ว jǐu ต้อนรับ tɔ̂ɔn-ráp พลิ้ว phlíu ไหว wǎi ขาว khǎao ใกล้ klâi เข้า khâo โบก bòok มือ mʉʉ เหมือน mʉ̌an หมด mòt นึก nʉ́k เพียงพอ phiang-phɔɔ ขบวน khà-buan เหลือ lʉ̌a เพียง phiang ลวดลาย lûat-laai คำ kham คล้อง khlɔ́ɔng จอง jɔɔng จำ jam รวม ruam ตรง trong ไหน nǎi ด้าน dâan ติดต่อ tìt-tɔ̀ɔ เค้าโครง kháo-khroong มหึมา má-hʉ̀-maa คือ khʉʉ ปลาย plaai ปีก pìik เที่ยว thîao ผืน phʉ̌ʉn นั่น nân แดน dɛɛn ประสาน prà-sǎan แผ่นเสียง phɛ̀n-sǐang ดี dii จัง jang สาย sǎai สดชื่น sòt-chʉ̂ʉn สังเกต sǎng-kèet อายุ aa-yú น้อย nɔ́ɔi ที่สุด thîi-sùt หมู่ mùu สร้าง sâang เหมาะ mɔ̀ โลหะ loo-hà พัด phát ทิศ thít สิ่ง sìng มหัศจรรย์ má-hàt-sà-jan ปลูก plùuk ปัก pàk ช้อน chɔ́ɔn ไม้ máai คัน khan เพื่อ phʉ̂a ป้าย pâai ชื่อ chʉ̂ʉ เคลื่อนที่ khlʉ̂an-thîi ซ่อน sɔ̂ɔn อาหาร aa-hǎan พรุ่งนี้ phrûng-níi เค้ก khéek แอปเปิล ɛ́p-pə̂n เพิ่ง phə̂ng สัน sǎn จิตรกร jìt-trà-kɔɔn หญิง yǐng สภาพ sà-phâap เฉด chèet ยื่น yʉ̂ʉn เสร็จ sèt เดียว diao ที่นั่ง thîi-nâng ปิกนิก pík-ník อาจ àat ทัน than เวลา wee-laa ชมรม chom-rom วาง waang แผน phɛ̌ɛn แข่ง khɛ̀ng คู่มือ khûu-mʉʉ โคลงเคลง khloong-khleeng ข้าง khâang คอนเสิร์ต khɔn-sə̀ət เย็น yen หน้า nâa หาย hǎai ฟัง fang จบ jòp อย่างไร yàang-rai พอ phɔɔ คอร์ด khɔ̀ɔt คลอ khlɔɔ ชม chom ขอ khɔ̌ɔ หน่อย nɔ̀i เลือนราง lʉan-raang แผนผัง phɛ̌ɛn-phǎng วัด wát ขนาด khà-nàat รายงาน raai-ngaan ยึด yʉ́t ด่วน dùan ตกแต่ง tòk-tɛ̀ng กลีบ klìip กุหลาบ kù-làap ดาวตก daao-tòk พาด phâat
ป่า pàa ม้า máa หมา mǎa ท่าไปรษณีย์ thâa-prai-sà-nii โรงโม่แป้ง roong-môo-pɛ̂ɛng สวนดอกไม้ sǔan-dòok-máai หอดูดาว hɔ̌ɔ-duu-daao อู่เรือ ùu-rʉa เมล็ดพันธุ์ má-lét-phan สีวาดรูป sǐi-wâat-rûup โน้ตเพลง nóot-phleeng ธงราว thong-raao แตรไปรษณีย์ trɛɛ-prai-sà-nii ทิศทางลม thít-thaang-lom ตั้งแต่ tâng-tɛ̀ɛ เกิน kəən และ lɛ́ นาที naa-thii ขั้น khân ตอนนี้ tɔɔn-níi ตอนแรก tɔɔn-rɛ̂ɛk ขึ้นเรือ khʉ̂n-rʉa ส่งแล้ว sòng-lɛ́ɛo
`;
 const words=source.trim().split(/\s+/u),lex=new Map();
 for(let i=0;i<words.length;i+=2){
   if(!words[i+1]||lex.has(words[i]))throw Error('Thai reading dictionary · '+words[i]);
   lex.set(words[i],words[i+1]);
 }
 const longest=Math.max(...Array.from(lex.keys(),k=>k.length)),cache=new Map();
 function segment(word){
   if(cache.has(word))return cache.get(word);
   const found=Array(word.length+1).fill(null);found[word.length]=[];
   for(let i=word.length-1;i>=0;i--){
     for(let j=Math.min(i+longest,word.length);j>i;j--){
       if(!found[j])continue;
       const key=word.slice(i,j),s=lex.get(key);
       if(s){found[i]=[s,...found[j]];break}
     }
   }
   if(cache.size>1200)cache.clear();
   cache.set(word,found[0]);return found[0];
 }
 function read(text){
   if(!text||!/[ก-๙]/.test(text))return '';
   const result=[];
   for(const token of text.match(/[ก-๙]+|[0-9]+(?::[0-9]+)?|[·!?…]/gu)||[]){
     if(token==='ๆ'){if(result.length)result.push(result.at(-1));continue}
     if(!/[ก-๙]/.test(token)){result.push(token);continue}
     const parts=segment(token);
     if(!parts)return '';
     result.push(...parts);
   }
   return result.join(' ').replace(/ ([!?…])/g,'$1');
 }
 return {read,segment};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ThaiReading;
