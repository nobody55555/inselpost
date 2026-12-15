/* Inselpost 1.2 · every row is Serbian, Czech, Macedonian, Japanese, European Portuguese, Spanish.
   A missing field is a build error. Keep cases, counters and prepositions in the translated data. */
'use strict';
const IslandPacks=(()=>{
 const codes=['sr','cs','mk','ja','pt','es'];
 const names=['Српски','Čeština','Македонски','日本語','Português','Español'];
 function rows(s,count){
   const list=s.trim().split('\n').map(line=>line.split('|'));
   if(list.length!==count||list.some(r=>r.length!==6||r.some(x=>!x)))throw Error('Language data '+list.length+' / '+count+': '+list.find(r=>r.length!==6));
   return list;
 }
 const byLanguage=r=>codes.map((_,i)=>r.map(a=>a[i]));
 const ports=byLanguage(rows(`
Поштанска лука|Poštovní přístav|Поштенско пристаниште|郵便港|Porto do Correio|Puerto Postal
Млин|Mlýn|Мелница|風車小屋|Moinho|Molino
Светионик|Maják|Светилник|灯台|Farol|Faro
Цветни врт|Květná zahrada|Цветна градина|花園|Jardim das Flores|Jardín Floral
Опсерваторија|Hvězdárna|Опсерваторија|天文台|Observatório|Observatorio
Бродоградилиште|Loděnice|Бродоградилиште|造船所|Estaleiro|Astillero
Пијаца|Tržiště|Пазар|市場|Mercado|Mercado
`,7));
 const at=byLanguage(rows(`
у поштанској луци|v poštovním přístavu|во поштенското пристаниште|郵便港で|no porto do correio|en el puerto postal
у млину|ve mlýně|во мелницата|風車小屋で|no moinho|en el molino
код светионика|u majáku|кај светилникот|灯台で|no farol|en el faro
у цветном врту|v květné zahradě|во цветната градина|花園で|no jardim das flores|en el jardín floral
у опсерваторији|na hvězdárně|во опсерваторијата|天文台で|no observatório|en el observatorio
у бродоградилишту|v loděnici|во бродоградилиштето|造船所で|no estaleiro|en el astillero
на пијаци|na tržišti|на пазарот|市場で|no mercado|en el mercado
`,7));
 const to=byLanguage(rows(`
у поштанску луку|do poštovního přístavu|до поштенското пристаниште|郵便港に|ao porto do correio|al puerto postal
у млин|do mlýna|до мелницата|風車小屋に|ao moinho|al molino
до светионика|k majáku|до светилникот|灯台に|ao farol|al faro
у цветни врт|do květné zahrady|до цветната градина|花園に|ao jardim das flores|al jardín floral
у опсерваторију|na hvězdárnu|до опсерваторијата|天文台に|ao observatório|al observatorio
у бродоградилиште|do loděnice|до бродоградилиштето|造船所に|ao estaleiro|al astillero
на пијацу|na tržiště|до пазарот|市場に|ao mercado|al mercado
`,7));
 // lemma / first object / known object. Fields after the lemma are contextual.
 const nouns=rows(`
семе|osivo|семе/семето/семето|種|as sementes|las semillas
писмо/једно писмо/то писмо|dopis/jeden dopis/ten dopis|писмо/едно писмо/писмото|手紙/手紙を一通/その手紙|a carta/uma carta/a carta|la carta/una carta/la carta
књиге|knihy|книги/книгите/книгите|本|os livros|los libros
кључ/један кључ/тај кључ|klíč/jeden klíč/ten klíč|клуч/еден клуч/клучот|鍵/鍵を一つ/その鍵|a chave/uma chave/a chave|la llave/una llave/la llave
лупа/једну лупу/ту лупу|lupa/jednu lupu/tu lupu|лупа/една лупа/лупата|虫眼鏡/虫眼鏡を一つ/その虫眼鏡|a lupa/uma lupa/a lupa|la lupa/una lupa/la lupa
пакетић/један пакетић/тај пакетић|balíček/jeden balíček/ten balíček|пакетче/едно пакетче/пакетчето|小包/小包を一つ/その小包|a encomenda/uma encomenda/a encomenda|el paquete/un paquete/el paquete
боје|barvy|бои/боите/боите|絵の具|as tintas|las pinturas
ноте|noty|ноти/нотите/нотите|楽譜|a partitura|la partitura
мапа/једну мапу/ту мапу|mapa/jednu mapu/tu mapu|карта/една карта/картата|地図/地図を一枚/その地図|o mapa/um mapa/o mapa|el mapa/un mapa/el mapa
фењер/један фењер/тај фењер|lucerna/jednu lucernu/tu lucernu|фенер/еден фенер/фенерот|ランタン/ランタンを一つ/そのランタン|a lanterna/uma lanterna/a lanterna|el farolillo/un farolillo/el farolillo
алат|nářadí|алат/алатот/алатот|工具|as ferramentas|las herramientas
фотографија/једну фотографију/ту фотографију|fotografie/jednu fotografii/tu fotografii|фотографија/една фотографија/фотографијата|写真/写真を一枚/その写真|a fotografia/uma fotografia/a fotografia|la foto/una foto/la foto
сочиво/једно сочиво/то сочиво|čočka/jednu čočku/tu čočku|леќа/една леќа/леќата|レンズ/レンズを一枚/そのレンズ|a lente/uma lente/a lente|la lente/una lente/la lente
заставице|praporky|знаменца/знаменцата/знаменцата|飾り旗|as bandeirolas|los banderines
поштански рог|poštovní trubka/poštovní trubku/poštovní trubku|поштенски рог/поштенскиот рог/поштенскиот рог|郵便ラッパ|a corneta do correio|la corneta de postillón
ветроказ/један ветроказ/тај ветроказ|korouhvička/jednu korouhvičku/tu korouhvičku|ветроказ/еден ветроказ/ветроказот|風見鶏/風見鶏を一つ/その風見鶏|o cata-vento/um cata-vento/o cata-vento|la veleta/una veleta/la veleta
острвска пошта/острвску пошту/острвску пошту|ostrovní pošta/ostrovní poštu/ostrovní poštu|островска пошта/островската пошта/островската пошта|島の郵便物|o correio da ilha|el correo de la isla
повратна пошта/повратну пошту/повратну пошту|zpáteční pošta/zpáteční poštu/zpáteční poštu|повратна пошта/повратната пошта/повратната пошта|帰りの便の郵便物|o correio de regresso|el correo de vuelta
`,18).map(r=>r.map(cell=>{const [a,b=a,c=a]=cell.split('/');return [a,b,c]}));
 const endings=rows(`
У врту ничу прве биљке.|V zahradě klíčí první rostlinky.|Во градината никнуваат првите растенија.|庭に最初の芽が出ました。|No jardim brotam as primeiras plantas.|En el jardín brotan las primeras plantas.
Фин чита писмо и смешка се.|Finn čte dopis a usmívá se.|Фин го чита писмото и се насмевнува.|フィンは手紙を読んでほほえみます。|O Finn lê a carta e sorri.|Finn lee la carta y sonríe.
Деца читају о звездама.|Děti čtou o hvězdách.|Децата читаат за ѕвездите.|子どもたちは星の本を読んでいます。|As crianças leem sobre as estrelas.|Los niños leen sobre las estrellas.
Врата млина се сада отварају.|Dveře mlýna se teď otevírají.|Сега се отвора вратата на мелницата.|風車小屋の扉が開きます。|Agora a porta do moinho abre-se.|Ahora se abre la puerta del molino.
Мира може да прочита ситна слова.|Mira přečte drobné písmo.|Мира ги чита ситните букви.|ミラには小さな文字が読めます。|A Mira consegue ler as letras pequenas.|Mira consigue leer la letra pequeña.
У пакетићу је музичка кутија.|V balíčku je hrací skříňka.|Во пакетчето има музичка кутија.|小包にはオルゴールが入っています。|A encomenda traz uma caixa de música.|En el paquete hay una caja de música.
Чамац добија црвену пругу.|Na lodi přibude červený pruh.|Чамецот добива црвена лента.|船に赤い線が引かれます。|O barco ganha uma risca vermelha.|El barco luce una franja roja.
На пијаци свира бенд.|Na tržišti hraje kapela.|На пазарот свири бенд.|市場でバンドが演奏しています。|A banda toca no mercado.|La banda toca en el mercado.
Фин налази мали залив на мапи.|Finn najde na mapě malou zátoku.|Фин наоѓа мал залив на картата.|フィンは地図で小さな入り江を見つけます。|O Finn encontra uma pequena baía no mapa.|Finn encuentra una pequeña bahía en el mapa.
Фењер светли на молу.|Na molu svítí lucerna.|Фенерот свети на кејот.|桟橋でランタンが光っています。|A lanterna brilha no cais.|El farolillo brilla en el muelle.
Сада у бродоградилишту могу да поправе чамац.|V loděnici teď mohou loď opravit.|Сега во бродоградилиштето можат да го поправат чамецот.|造船所で船を修理できるようになりました。|Já podem reparar o barco no estaleiro.|Ya pueden reparar el barco en el astillero.
Мира качи фотографију на зид.|Mira věší fotografii na zeď.|Мира ја закачува фотографијата на ѕидот.|ミラは写真を壁に飾ります。|A Mira pendura a fotografia na parede.|Mira cuelga la foto en la pared.
Кроз телескоп се види Месец.|Dalekohledem je vidět Měsíc.|Низ телескопот се гледа Месечината.|望遠鏡で月が見えます。|Vê-se a Lua pelo telescópio.|La Luna se ve por el telescopio.
Заставице лепршају на ветру.|Praporky vlají ve větru.|Знаменцата се веат на ветрот.|飾り旗が風になびいています。|As bandeirolas ondulam ao vento.|Los banderines ondean al viento.
Рог се чује све до пијаце.|Troubení je slyšet až na tržišti.|Рогот се слуша дури до пазарот.|ラッパの音が市場まで聞こえます。|O som da corneta ouve-se até ao mercado.|El sonido de la corneta llega hasta el mercado.
Ветроказ показује ка западу.|Korouhvička ukazuje na západ.|Ветроказот покажува кон запад.|風見鶏は西を向いています。|O cata-vento aponta para oeste.|La veleta apunta al oeste.
Баштованка отвара острвску пошту у врту.|Zahradnice otevírá v zahradě ostrovní poštu.|Градинарката ја отвора островската пошта во градината.|庭で庭師が島の郵便物を開けます。|A jardineira abre o correio da ilha no jardim.|La jardinera abre el correo de la isla en el jardín.
Повратна пошта је опет у поштанској луци.|Zpáteční pošta je zase v poštovním přístavu.|Повратната пошта е повторно во поштенското пристаниште.|帰りの便の郵便物が郵便港に戻りました。|O correio de regresso já voltou ao porto do correio.|El correo de vuelta ya está en el puerto postal.
`,18);
 const clitics=['го','го','ги','го','ја','го','ги','ги','ја','го','го','ја','ја','ги','го','го','ја','ја'];
 function lesson(k,l,full,a,b){
   const [,one,same]=nouns[k][l],src=full?' '+at[l][a]:'',dst=full?' '+to[l][b]:'';
   const mk=clitics[k];
   const pair=[
    ['Преузми '+one+src,'Однеси '+same+dst],
    [(full?'Vyzvedni ':'Vyzvednout ')+one+src,(full?'Dones ':'Doručit ')+same+dst],
    ['Земи '+(one===same?mk+' ':'')+one+src,'Однеси '+mk+' '+same+dst],
    [(full?at[l][a]:'')+one+(one.includes('を')?'':'を')+(full?'受け取ってください':'受け取る'),same+'を'+(full?to[l][b]+'届けてください':'届ける')],
    [(full?'Vai buscar ':'Ir buscar ')+one+src,(full?'Leva ':'Entregar ')+same+dst],
    [(full?'Recoge ':'Recoger ')+one+src,(full?'Lleva ':'Entregar ')+same+dst]
   ][l];
   return full?pair.map(t=>t+(l===3?'。':'.')):pair;
 }
 const notes=rows(`
Овај предмет помињемо први пут.|O tomto předmětu mluvíme poprvé.|Овој предмет го споменуваме првпат.|ここで初めてこの品物が登場します。|É a primeira vez que falamos deste objeto.|Es la primera vez que hablamos de este objeto.
Сада је реч о истом предмету који је преузет.|Teď jde o tentýž předmět jako při vyzvednutí.|Сега станува збор за истиот предмет што го зеде.|今度は、さっき受け取ったその品物のことです。|Agora falamos do mesmo objeto que foste buscar.|Ahora hablamos del mismo objeto que has recogido.
`,2);
 const tasks=rows(`
Преузми то писмо|Vyzvednout ten dopis|Земи го писмото|その手紙を受け取る|Ir buscar a carta|Recoger la carta
Достави то писмо|Doručit ten dopis|Достави го писмото|その手紙を届ける|Entregar a carta|Entregar la carta
Преузми лупу|Vyzvednout lupu|Земи ја лупата|虫眼鏡を受け取る|Ir buscar a lupa|Recoger la lupa
Преузми лучки дневник|Vyzvednout přístavní knihu|Земи го пристанишниот дневник|港の記録簿を受け取る|Ir buscar o livro do porto|Recoger el registro del puerto
Одгонетни мапу|Rozluštit mapu|Одгатни ја картата|地図を読み解く|Decifrar o mapa|Descifrar el mapa
Преузми план мола|Vyzvednout plán mola|Земи го планот на кејот|桟橋の図面を受け取る|Ir buscar a planta do cais|Recoger el plano del muelle
Измери живу ограду|Změřit živý plot|Измери ја живата ограда|生け垣を測る|Medir a sebe|Medir el seto
Обавести Фина|Podat zprávu Finnovi|Извести го Фин|フィンに報告する|Informar o Finn|Informar a Finn
Преузми стакло са звездом|Vyzvednout sklo s hvězdou|Земи го стаклото со ѕвезда|星のガラスを受け取る|Ir buscar o vidro com uma estrela|Recoger el cristal con una estrella
Преузми стакло са цветом|Vyzvednout sklo s květinou|Земи го стаклото со цвет|花のガラスを受け取る|Ir buscar o vidro com uma flor|Recoger el cristal con una flor
Набави носач|Obstarat držák|Земи држач|留め具を手に入れる|Obter um suporte|Conseguir un soporte
Испробај лампу|Vyzkoušet lampu|Испробај ја ламбата|ランプを試す|Testar a lâmpada|Probar la lámpara
Достави хитно писмо|Doručit expresní dopis|Достави го итното писмо|速達の手紙を届ける|Entregar a carta urgente|Entregar la carta urgente
Преузми кључ|Vyzvednout klíč|Земи го клучот|鍵を受け取る|Ir buscar a chave|Recoger la llave
Отвори складиште|Otevřít sklad|Отвори го магацинот|倉庫を開ける|Abrir o armazém|Abrir el almacén
Преузми алат|Vyzvednout nářadí|Земи го алатот|工具を受け取る|Ir buscar as ferramentas|Recoger las herramientas
Набави шарку|Obstarat pant|Земи шарка|ちょうつがいを手に入れる|Obter uma dobradiça|Conseguir una bisagra
Отвори сандук|Otevřít truhlu|Отвори го сандакот|箱を開ける|Abrir a arca|Abrir el cofre
Покажи фотографију|Ukázat fotografii|Покажи ја фотографијата|写真を見せる|Mostrar a fotografia|Enseñar la foto
Преузми филм|Vyzvednout film|Земи го филмот|フィルムを受け取る|Ir buscar o rolo|Recoger el carrete
Развиј филм|Vyvolat film|Развиј го филмот|フィルムを現像する|Revelar o rolo|Revelar el carrete
Преузми заставице|Vyzvednout praporky|Земи ги знаменцата|飾り旗を受け取る|Ir buscar as bandeirolas|Recoger los banderines
Обавести одбор|Informovat výbor|Извести го одборот|委員会に知らせる|Avisar a comissão|Avisar al comité
Украси чамац|Ozdobit loď|Украси го чамецот|船を飾る|Enfeitar o barco|Decorar el barco
Преузми плаву фолију|Vyzvednout modrou fólii|Земи ја сината фолија|青いフィルムを受け取る|Ir buscar a película azul|Recoger la lámina azul
Преузми црвену фолију|Vyzvednout červenou fólii|Земи ја црвената фолија|赤いフィルムを受け取る|Ir buscar a película vermelha|Recoger la lámina roja
Подели фолије|Rozdat fólie|Подели ги фолиите|フィルムを配る|Distribuir as películas|Repartir las láminas
Преузми строфу из млина|Vyzvednout sloku z mlýna|Земи ја строфата од мелницата|風車小屋の歌詞を受け取る|Ir buscar a estrofe do moinho|Recoger la estrofa del molino
Преузми строфу из бродоградилишта|Vyzvednout sloku z loděnice|Земи ја строфата од бродоградилиштето|造船所の歌詞を受け取る|Ir buscar a estrofe do estaleiro|Recoger la estrofa del astillero
Преузми строфу из врта|Vyzvednout sloku ze zahrady|Земи ја строфата од градината|花園の歌詞を受け取る|Ir buscar a estrofe do jardim|Recoger la estrofa del jardín
Преузми строфу о звездама|Vyzvednout sloku o hvězdách|Земи ја строфата за ѕвездите|星の歌詞を受け取る|Ir buscar a estrofe das estrelas|Recoger la estrofa de las estrellas
Увежбај песму|Nacvičit píseň|Извежбај ја песната|歌を練習する|Ensaiar a canção|Ensayar la canción
Преузми једно сочиво|Vyzvednout jednu čočku|Земи една леќа|レンズを一枚受け取る|Ir buscar uma lente|Recoger una lente
Достави то сочиво|Doručit tu čočku|Достави ја леќата|そのレンズを届ける|Entregar a lente|Entregar la lente
Позови источну станицу|Zavolat na východní stanici|Повикај ја источната станица|東の信号所に連絡する|Contactar o posto leste|Llamar al puesto este
Позови западну станицу|Zavolat na západní stanici|Повикај ја западната станица|西の信号所に連絡する|Contactar o posto oeste|Llamar al puesto oeste
Достави западну заставу|Doručit západní vlajku|Достави го западното знаме|西の旗を届ける|Entregar a bandeira oeste|Entregar la bandera oeste
Достави источну заставу|Doručit východní vlajku|Достави го источното знаме|東の旗を届ける|Entregar a bandeira leste|Entregar la bandera este
Преузми поштански рог|Vyzvednout poštovní trubku|Земи го поштенскиот рог|郵便ラッパを受け取る|Ir buscar a corneta do correio|Recoger la corneta de postillón
Отвори свечаност|Zahájit slavnost|Отвори ја прославата|祭りを始める|Inaugurar a festa|Inaugurar la fiesta
Однеси острвску пошту|Doručit ostrovní poštu|Однеси ја островската пошта|島の郵便物を届ける|Entregar o correio da ilha|Entregar el correo de la isla
Преузми повратну пошту|Vyzvednout zpáteční poštu|Земи ја повратната пошта|帰りの便の郵便物を受け取る|Ir buscar o correio de regresso|Recoger el correo de vuelta
`,42);
 const freight=rows(`
пакетић|balíček|го пакетчето|小包|a encomenda|el paquete
ветроказ|korouhvičku|го ветроказот|風見鶏|o cata-vento|la veleta
семе|osivo|го семето|種|as sementes|las semillas
књиге|knihy|ги книгите|本|os livros|los libros
боје|barvy|ги боите|絵の具|as tintas|las pinturas
позивницу|pozvánku|ја поканата|招待状|o convite|la invitación
нацрт|plán|го планот|設計図|a planta|el plano
ноте|noty|ги нотите|楽譜|a partitura|la partitura
`,8);
 for(const obj of freight)for(const put of [false,true]){
   const verbs=put?['Достави ','Doručit ','Достави ','を届ける','Entregar ','Entregar ']:['Преузми ','Vyzvednout ','Земи ','を受け取る','Ir buscar ','Recoger '];
   tasks.push(obj.map((s,l)=>l===3?s+verbs[l]:verbs[l]+s));
 }
 const ui=rows(`
мин|min|мин|分|min|min
новчића|mincí|монети|枚|moedas|monedas
Празник светлости|Slavnost světel|Празник на светлината|光の祭り|Festa das Luzes|Fiesta de las Luces
Реч|Slovo|Збор|単語|Palavra|Palabra
Данас|Denní trasa|Денес|今日の航路|Rota diária|Ruta diaria
Дан|Den|Ден|日|Dia|Día
Острвска тура|Okruh ostrovy|Островска тура|島巡り|Volta às ilhas|Ruta por las islas
Тренутна станица|Aktuální zastávka|Тековна станица|現在地|Paragem atual|Parada actual
Потребно је успутно стајање|Je nutná mezizastávka|Потребна е попатна станица|経由地が必要です|É preciso fazer uma escala|Hace falta una escala
Минути|Minuty|Минути|分|Minutos|Minutos
Цена|Cena|Цена|料金|Custo|Coste
На броду|Na palubě|На брод|積み込み済み|A bordo|A bordo
Достављено|Doručeno|Доставено|配達済み|Entregue|Entregado
Стоп|Stop|Стоп|停止|Parar|Parar
Слушај|Přehrát|Слушај|読み上げ|Ouvir|Escuchar
Изабери глас за овај језик у подешавањима.|V nastavení vyber hlas pro tento jazyk.|Избери глас за овој јазик во поставките.|言語設定でこの言語の音声を選んでください。|Escolhe uma voz para este idioma nas definições.|Elige una voz para este idioma en los ajustes.
Нема одговарајућег гласа.|Chybí vhodný hlas.|Нема соодветен глас.|対応する音声がありません。|Não há voz compatível.|No hay una voz compatible.
Провери подешавања звука.|Zkontroluj nastavení zvuku.|Провери го звукот.|音声設定を確認してください。|Verifica o som.|Comprueba el sonido.
Брзина говора|Rychlost řeči|Брзина на говор|読み上げ速度|Velocidade de leitura|Velocidad de lectura
Језици и гласови|Jazyky a hlasy|Јазици и гласови|言語と音声|Idiomas e vozes|Idiomas y voces
Речи|Slova|Зборови|単語帳|Palavras|Palabras
Чуј радњу|Přehrát pokyn|Слушни ја задачата|指示を聞く|Ouvir instrução|Escuchar instrucción
Управница луке|Správkyně přístavu|Управничка на пристаништето|港の管理人|Capitã do porto|Capitana del puerto
Чувар светионика|Strážce majáku|Чувар на светилникот|灯台守|Faroleiro|Farero
Радио-пошта|Radiová zpráva|Радиопорака|無線便|Mensagem de rádio|Mensaje de radio
Задатак|Úkol|Задача|依頼|Missão|Misión
На путу…|Na cestě…|На пат…|航行中…|A navegar…|En ruta…
Изабери прву станицу на карти.|Vyber první zastávku na mapě.|Избери ја првата станица на картата.|地図で最初の寄港地を選んでください。|Escolhe a primeira paragem no mapa.|Elige la primera parada en el mapa.
Прати испрекидану линију.|Sleduj přerušovanou čáru.|Следи ја испрекинатата линија.|点線に沿って進んでください。|Segue uma linha tracejada.|Sigue una línea discontinua.
Трајање|Doba plavby|Време|所要時間|Duração|Duración
Буџет|Rozpočet|Буџет|予算|Orçamento|Presupuesto
Најкасније|Nejpozději|Најдоцна|到着期限|Até às|Hora límite
Твоја рута|Tvoje trasa|Твојата рута|航路|A tua rota|Tu ruta
Назад|Zpět|Назад|戻す|Voltar|Deshacer
Обриши руту|Smazat trasu|Избриши ја рутата|航路を消す|Limpar rota|Borrar ruta
Савет|Tip|Совет|ヒント|Dica|Pista
На путу|Na cestě|На пат|航行中|A navegar|En ruta
Исплови|Vyplout|Исплови|出航|Partir|Zarpar
Провери план|Ověřit plán|Провери го планот|計画を確認|Ver plano|Revisar plan
Станица|Vybrat cíl|Станица|寄港地を選ぶ|Paragem|Parada
Кашњење ·|Pozdní příjezd ·|Доцнење ·|遅れ ·|Atraso ·|Retraso ·
Прекорачен буџет.|Překročen rozpočet.|Надминат буџет.|予算を超えました。|Orçamento excedido.|Presupuesto superado.
Време је истекло.|Čas vypršel.|Времето истече.|制限時間を超えました。|O tempo esgotou-se.|Se ha agotado el tiempo.
Скрати руту.|Zkrať trasu.|Скрати ја рутата.|航路を短くしてください。|Encurta a rota.|Acorta la ruta.
Искључи звук|Vypnout zvuky|Исклучи звук|効果音を切る|Desligar sons|Silenciar efectos
Укључи звук|Zapnout zvuky|Вклучи звук|効果音をつける|Ligar sons|Activar efectos
Језици|Jazyky|Јазици|語学|Idiomas|Idiomas
Прича|Příběh|Приказна|物語|História|Historia
Дневник|Deník|Дневник|航海日誌|Diário|Diario
Пристани|Přistát|Пристани|接岸|Atracar|Atracar
Помоћ|Nápověda|Помош|遊び方|Ajuda|Ayuda
Подешавања|Nastavení|Поставки|設定|Definições|Ajustes
Карта острва|Mapa ostrovů|Карта на островите|島の地図|Mapa das ilhas|Mapa de las islas
Изабери луку|Vybrat přístav|Избери пристаниште|港を選ぶ|Escolher porto|Elegir puerto
План руте|Plán trasy|План на рутата|航路の計画|Planear rota|Planificar ruta
Начини игре|Herní režimy|Начини на игра|ゲームモード|Modos de jogo|Modos de juego
Звезде и дневник|Hvězdy a deník|Ѕвезди и дневник|星と航海日誌|Estrelas e diário|Estrellas y diario
Звезде|Hvězdy|Ѕвезди|星|Estrelas|Estrellas
Чување није доступно.|Ukládání není dostupné.|Зачувувањето е оневозможено.|保存できません。|Não é possível guardar.|No se puede guardar.
Дневна рута решена. Важи најбољи резултат.|Denní trasa splněna. Platí nejlepší výsledek.|Дневната рута е решена. Важи најдобриот резултат.|今日の航路は達成済みです。最高記録が残ります。|Rota diária concluída. Conta o melhor resultado.|Ruta diaria resuelta. Cuenta el mejor resultado.
Већ си овде.|Už jsi tady.|Веќе си тука.|すでにここにいます。|Já estás aqui.|Ya estás aquí.
или|nebo|или|または|ou|o
Највише 14 деоница.|Nejvýše 14 úseků.|Најмногу 14 делници.|最大14区間です。|Máximo de 14 etapas.|Máximo de 14 etapas.
Затвори|Zavřít|Затвори|閉じる|Fechar|Cerrar
Време је најбоље могуће.|Máš nejlepší možný čas.|Времето е најдобро можно.|最短時間です。|O teu tempo é o melhor possível.|Has logrado el mejor tiempo posible.
Можеш још да уштедиш време.|Ještě můžeš ušetřit čas.|Можеш да заштедиш време.|もっと早く着けます。|Ainda podes poupar tempo.|Aún puedes ahorrar tiempo.
Предлог за следећу станицу|Doporučená zastávka|Предлог за следна станица|おすすめの寄港地|Paragem sugerida|Parada sugerida
Врати се ·|Vrať se ·|Врати се ·|ここまで戻る ·|Volta até ·|Vuelve a ·
Навигација|Navigace|Навигација|案内|Navegação|Navegación
Савет са мола|Tip z mola|Совет од кејот|桟橋からのヒント|Dica do cais|Pista del muelle
Прикажи најбржу руту|Ukázat nejrychlejší trasu|Покажи ја најбрзата рута|最短航路を表示|Mostrar a rota mais rápida|Mostrar la ruta más rápida
Настави планирање|Plánovat dál|Планирај понатаму|計画を続ける|Continuar a planear|Seguir planificando
Прво реши друге задатке|Nejdřív splň další úkoly|Прво заврши ги другите задачи|先に別の用事があります|Falta outra tarefa|Falta otra tarea
Успутна станица|Mezizastávka|Попатна станица|経由地|Escala|Escala
Полазак ·|Odjezd ·|Поаѓање ·|出発地 ·|Partida ·|Salida ·
Следећа станица|Další zastávka|Следна станица|次の寄港地|Próxima paragem|Próxima parada
Прва пловидба|První plavba|Прва пловидба|初航海|Primeira viagem|Primer viaje
Заврши једну вожњу|Dokončit plavbu|Заврши едно патување|航海を終える|Concluir uma viagem|Completar un viaje
Пун погодак|Na jedničku|Полн погодок|お見事|Em cheio|En el blanco
Освоји три звезде|Získat tři hvězdy|Освој три ѕвезди|星を3つ獲得|Ganhar três estrelas|Ganar tres estrellas
Штедиша|Šetřílek|Штедливост|節約上手|Poupança|Ahorro
Стигни с вишком новчића|Doplout se zbytkem peněz|Пристигни со преостанати монети|お金を残して到着|Chegar com moedas de sobra|Llegar con monedas de sobra
Осећај за време|Načasování|Чувство за време|時間の達人|Boa gestão do tempo|Buen ritmo
Планирај према радном времену|Počítat s otevírací dobou|Планирај според работното време|営業時間を考えて計画|Ter em conta os horários|Tener en cuenta los horarios
Дневна пошта|Denní pošta|Дневна пошта|今日の郵便|Correio diário|Correo diario
Реши дневну руту|Vyřešit denní trasu|Реши ја дневната рута|今日の航路を達成|Resolver a rota diária|Resolver la ruta diaria
Рачун напамет|Počítání zpaměti|Ментална аритметика|暗算|Cálculo mental|Cálculo mental
Реши рачунски задатак|Vyřešit příklad|Реши математичка задача|計算問題に正解|Resolver um cálculo|Resolver un cálculo
Заврши причу|Dokončit příběh|Заврши ја приказната|物語を終える|Concluir a história|Completar la historia
Тачан рачун!|Správně!|Точно!|正解です！|Certo!|¡Correcto!
Провери рачун|Zkontroluj výpočet|Провери ја пресметката|計算を確認|Confere o cálculo|Comprueba el cálculo
Рачун из живота · по избору|Praktické počty · dobrovolné|Секојдневна математика · по избор|暮らしの算数・任意|Cálculo prático · opcional|Cálculo práctico · opcional
Која слика одговара?|Který obrázek se hodí?|Која слика одговара?|合う絵はどれ？|Qual é a imagem certa?|¿Qué imagen corresponde?
Слушај|Poslechnout|Слушај|聞く|Ouvir|Escuchar
Изабери слику или настави.|Vyber obrázek nebo pokračuj.|Избери слика или продолжи.|絵を選ぶか次に進んでください。|Escolhe uma imagem ou continua.|Elige una imagen o continúa.
Покушај с другом сликом.|Zkus jiný obrázek.|Обиди се со друга слика.|別の絵を選んでみよう。|Tenta outra imagem.|Prueba con otra imagen.
Можеш уштедети време.|Můžeš ušetřit čas.|Можеш да заштедиш време.|もっと早く着けます。|Podes poupar tempo.|Puedes ahorrar tiempo.
Упореди руте|Porovnat trasy|Спореди рути|航路を比較|Comparar rotas|Comparar rutas
Ово је најбржи долазак.|To je nejlepší možný čas.|Ова е најбрзото пристигнување.|最短時間で到着しました。|É a chegada mais rápida possível.|Es la llegada más rápida posible.
Речник|Slovní zásoba|Речник|単語帳|Vocabulário|Vocabulario
Следећа реч|Další slovo|Следен збор|次の単語|Palavra seguinte|Siguiente palabra
На причу|K příběhu|Кон приказната|物語へ|Ir para a história|Ir a la historia
Настави|Pokračovat|Продолжи|続ける|Continuar|Continuar
Изабери пут|Vybrat cestu|Избери пат|道を選ぶ|Escolher caminho|Elegir camino
Следећи дан|Další den|Следен ден|翌日へ|Dia seguinte|Día siguiente
Празник је почео!|Slavnost začala!|Прославата почна!|祭りが始まりました！|Começou a festa!|¡Empieza la fiesta!
Савршена рута!|Dokonalá trasa!|Совршена рута!|完璧な航路！|Rota perfeita!|¡Ruta perfecta!
Пошта је стигла!|Pošta doručena!|Поштата е доставена!|配達完了！|Correio entregue!|¡Correo entregado!
мин резерве|min rezervy|мин резерва|分の余裕|min de folga|min de margen
Чекање|Čekání|Чекање|待ち時間|Espera|Espera
преосталих новчића|mincí zbývá|преостанати монети|枚残り|moedas de sobra|monedas de sobra
Нове марке|Nové známky|Нови марки|新しい切手|Novos selos|Nuevos sellos
Копирај дневни резултат|Kopírovat denní výsledek|Копирај го дневниот резултат|今日の結果をコピー|Copiar resultado diário|Copiar resultado diario
Понови|Znovu|Повтори|もう一度|Repetir|Repetir
Претражи цветни врт|Hledat v květné zahradě|Барај во цветната градина|花園で探す|Procurar no jardim das flores|Buscar en el jardín floral
Претражи опсерваторију|Hledat na hvězdárně|Барај во опсерваторијата|天文台で探す|Procurar no observatório|Buscar en el observatorio
Сусрет у врту|Setkání v zahradě|Средба во градината|花園で会う|Encontro no jardim|Encuentro en el jardín
Сусрет код млина|Setkání u mlýna|Средба кај мелницата|風車小屋で会う|Encontro no moinho|Encuentro en el molino
Строфа из врта|Sloka ze zahrady|Строфа од градината|花園の歌詞|Uma estrofe do jardim|Una estrofa del jardín
Строфа из опсерваторије|Sloka z hvězdárny|Строфа од опсерваторијата|天文台の歌詞|Uma estrofe do observatório|Una estrofa del observatorio
Твоја прича|Tvůj příběh|Твојата приказна|あなたの物語|A tua história|Tu historia
Који траг пратиш?|Kterou stopu zvolíš?|Која трага ќе ја следиш?|どの手がかりを追う？|Que pista vais seguir?|¿Qué pista vas a seguir?
Твој избор утиче на следећи задатак.|Volba ovlivní další úkol.|Изборот влијае на следната задача.|選択で次の依頼が変わります。|A tua escolha afeta a missão seguinte.|Tu elección influye en la próxima misión.
Резултати|Výsledky|Резултати|結果へ|Resultados|Resultados
мин резерве|min rezervy|мин резерва|分の余裕|min de folga|min de margen
Резултат је копиран.|Výsledek zkopírován.|Резултатот е копиран.|コピーしました。|Resultado copiado.|Resultado copiado.
За копирање|Ke zkopírování|За копирање|コピー用|Para copiar|Para copiar
Сликом бираш вожњу. Квачица значи да је слика тачно одабрана.|Obrázkem zvolíš plavbu. Fajfka označuje správně vyřešenou otázku.|Избери слика за патување. Штиклата значи точен одговор.|絵を選ぶと練習が始まります。正解した絵にはチェックが付きます。|Escolhe uma imagem para viajar. O visto indica uma resposta certa.|Elige una imagen para viajar. La marca indica una respuesta correcta.
На карту|Na mapu|Кон картата|地図へ|Mapa|Mapa
Сакупљено|Získáno|Собрано|獲得済み|Obtido|Conseguido
Реч|Slovo|Збор|単語|Palavra|Palabra
Твој дневник|Tvůj deník|Твојот дневник|航海日誌|O teu diário|Tu diario
Вожње|Plavby|Патувања|航海|Viagens|Viajes
Тачни рачуни|Správné výpočty|Точни пресметки|計算の正解数|Cálculos certos|Cálculos correctos
Мој речник|Moje slovíčka|Мојот речник|私の単語帳|O meu vocabulário|Mi vocabulario
Марке|Známky|Марки|切手|Selos|Sellos
Последње вожње|Poslední plavby|Неодамнешни патувања|最近の航海|Últimas viagens|Últimos viajes
Овде ће се појавити прва вожња.|Tady uvidíš svou první plavbu.|Тука ќе се појави првото патување.|ここに最初の航海が表示されます。|A tua primeira viagem aparecerá aqui.|Aquí aparecerá tu primer viaje.
Прво превозиш семе. Саслушај задатак и изабери млин на карти. Затим преко пијаце стигни у цветни врт.|Začínáš s osivem. Poslechni si úkol a vyber na mapě mlýn. Pak pluj přes tržiště do květné zahrady.|Почнуваш со семето. Слушни ја задачата и избери ја мелницата на картата. Потоа оди преку пазарот до цветната градина.|最初は種を運びます。依頼を聞き、地図で風車小屋を選びます。次に市場を経由して花園へ向かいます。|Começas com as sementes. Ouve a missão e escolhe o moinho no mapa. Segue pelo mercado até ao jardim das flores.|Empiezas con las semillas. Escucha la misión y elige el molino en el mapa. Pasa por el mercado para llegar al jardín floral.
Изабери језик, превод и глас. Сваку реченицу можеш слушати засебно. У речнику слика отвара вежбу.|Vyber jazyk, překlad a hlas. Každou větu si můžeš pustit zvlášť. Obrázek ve slovníku otevře cvičení.|Избери јазик, превод и глас. Слушај ја секоја реченица посебно. Сликите во речникот ги отвораат вежбите.|言語、翻訳、音声を選べます。一文ずつ聞けます。単語帳の絵を押すと練習に移ります。|Escolhe o idioma, a tradução e a voz. Podes ouvir cada frase. No vocabulário, toca numa imagem para praticar.|Elige idioma, traducción y voz. Puedes escuchar cada frase por separado. Toca una imagen del vocabulario para practicar.
Испрекидане линије повезују луке. Бројеви су минути, а новчићи су цена. Можеш назад. Имаш времена за размишљање.|Přerušované čáry spojují přístavy. Čísla značí minuty, mince cenu. Můžeš se vracet. Na přemýšlení máš dost času.|Испрекинатите линии ги поврзуваат пристаништата. Броевите се минути, монетите се трошок. Можеш да се вратиш. Има време за размислување.|点線は港を結びます。数字は所要時間（分）、コインは料金です。引き返すこともできます。ゆっくり考えてください。|As linhas tracejadas ligam portos. Os números indicam minutos e as moedas o custo. Podes voltar atrás. Pensa com calma.|Las líneas discontinuas unen puertos. Los números indican minutos y las monedas el coste. Puedes volver atrás. Piensa sin prisas.
Поштуј редослед задатака. На отварање чекаш аутоматски. Чекање улази у време путовања. Највише 14 деоница.|Dodrž pořadí úkolů. Na otevření počkáš automaticky. Čekání se počítá do času plavby. Nejvýše 14 úseků.|Почитувај го редоследот. Пред отворањето чекаш автоматски. Чекањето се смета во времето на патување. Најмногу 14 делници.|順番を守りましょう。開店前に着くと自動で待ちます。待ち時間も所要時間に含まれます。最大14区間です。|Respeita a ordem das tarefas. Esperas automaticamente pela abertura. A espera conta para o tempo de viagem. Máximo de 14 etapas.|Respeta el orden de las tareas. Si llegas antes de la apertura, esperas automáticamente. La espera cuenta. Máximo de 14 etapas.
Кад је план спреман, исплови. За најбоље време добијаш три звезде, до пет минута више две, иначе једну за решен задатак. Нова рута у 00:00 UTC.|Až bude plán hotový, vypluj. Nejlepší čas znamená tři hvězdy, do pěti minut navíc dvě, jinak za splnění jednu. Nová trasa v 00:00 UTC.|Кога планот е готов, исплови. Најбрзо носи три ѕвезди, до пет минути повеќе две, инаку една за успешна рута. Нова рута во 00:00 UTC.|準備ができたら出航。最短なら星3個、5分以内の遅れなら2個、それ以外の成功は1個です。毎日00:00 UTCに更新されます。|Quando estiver tudo pronto, parte. O melhor tempo vale três estrelas, até cinco minutos a mais valem duas e as outras viagens concluídas valem uma. Nova rota às 00:00 UTC.|Cuando esté todo listo, zarpa. El mejor tiempo da tres estrellas, hasta cinco minutos más dan dos y las demás rutas resueltas dan una. Nueva ruta a las 00:00 UTC.
Добро дошли на брод|Vítej na palubě|Добре дојде на бродот|ようこそ|Boas-vindas a bordo|Te damos la bienvenida
Јасно|Rozumím|Јасно|わかりました|Entendi|Entendido
Аутоматски · локално|Automaticky · offline|Автоматски · локално|自動・端末内|Automático · local|Automático · local
Уграђено · локално|Vestavěné · offline|Вградено · локално|内蔵・オフライン|Integrada · local|Integrada · local
Уређај|Zařízení|Уред|端末|Dispositivo|Dispositivo
Онлајн|Online|Онлајн|オンライン|Online|En línea
Језик игре|Jazyk hry|Јазик на играта|ゲームの言語|Idioma do jogo|Idioma del juego
Превод|Překlad|Превод|翻訳|Tradução|Traducción
Искљ.|Vyp.|Искл.|なし|Desativado|Desactivado
Учење|Učení|Учење|語学|Aprender|Aprender
Кратки задаци|Krátké pokyny|Кратки задачи|短い指示|Instruções curtas|Órdenes breves
Целе реченице|Celé věty|Цели реченици|文で表示|Frases completas|Frases completas
Глас|Hlas|Глас|音声|Voz|Voz
Користи се глас уређаја. Онлајн глас може да пошаље текст добављачу.|Používá se hlas zařízení. Online hlas může odeslat text poskytovateli.|Се користи глас од уредот. Онлајн гласот може да испрати текст до давателот.|端末の音声を使います。オンライン音声は提供元に文章を送る場合があります。|Usa-se a voz do dispositivo. Uma voz online pode enviar o texto ao fornecedor.|Se usa la voz del dispositivo. Una voz en línea puede enviar el texto al proveedor.
Користи се глас уређаја. Онлајн глас може да пошаље текст добављачу.|Používá se hlas zařízení. Online hlas může odeslat text poskytovateli.|Се користи глас од уредот. Онлајн гласот може да испрати текст до давателот.|端末の音声を使います。オンライン音声は提供元に文章を送る場合があります。|Usa-se a voz do dispositivo. Uma voz online pode enviar o texto ao fornecedor.|Se usa la voz del dispositivo. Una voz en línea puede enviar el texto al proveedor.
Нема локалног гласа за овај језик.|Pro tento jazyk chybí místní hlas.|Нема локален глас за овој јазик.|この言語の端末音声がありません。|Não há voz local para este idioma.|No hay voz local para este idioma.
Испробај|Vyzkoušet|Проба|試聴|Testar|Probar
Готово|Hotovo|Готово|完了|Concluir|Listo
Укљ.|Zap.|Вкл.|あり|Sim|Sí
Звуци|Zvuky|Звуци|効果音|Sons|Sonidos
Одвојено од читања.|Nezávisle na čtení.|Одделно од читањето.|読み上げとは別です。|Separados da leitura.|Independientes de la lectura.
Мање кретања|Méně pohybu|Помалку движење|動きを減らす|Reduzir movimento|Reducir movimiento
Одмах заврши вожњу.|Dokončit plavbu ihned.|Заврши веднаш.|すぐに到着します。|Concluir logo a viagem.|Completar el viaje al instante.
Локална радио-пошта|Místní rádiové zprávy|Локални радиопораки|ローカルの無線便|Mensagens de rádio locais|Mensajes de radio locales
Додатна писма на немачком само у причи.|Další dopisy v němčině jen v příběhu.|Дополнителни писма на германски само во приказната.|物語限定の追加の手紙はドイツ語です。|Cartas extra em alemão só na história.|Cartas extra en alemán solo en la historia.
Локална игра|Místní režim|Локален режим|ローカルモード|Modo local|Modo local
Напредак остаје у овом прегледачу.|Postup zůstává v tomto prohlížeči.|Напредокот останува во прелистувачот.|記録はこのブラウザに保存されます。|O progresso fica neste navegador.|El progreso se guarda en este navegador.
Чување није доступно.|Ukládání vypnuto.|Зачувувањето е исклучено.|保存できません。|Gravação desativada.|Guardado desactivado.
Обриши напредак|Smazat postup|Избриши напредок|記録を消す|Apagar progresso|Borrar progreso
Илустрације уз ВИ|Ilustrace s AI|Илустрации со ВИ|AIイラスト|Ilustrações com IA|Ilustraciones con IA
Испочетка|Nový začátek|Нов почеток|やり直し|Recomeçar|Reiniciar
Обрисати све вожње?|Smazat všechny plavby?|Да се избришат сите патувања?|すべての航海を消しますか？|Apagar todas as viagens?|¿Borrar todos los viajes?
Губиш сав напредак у овој верзији.|Přijdeš o celý postup v této verzi.|Ќе го изгубиш целиот напредок од оваа верзија.|このバージョンの記録がすべて消えます。|Vais perder todo o progresso nesta versão.|Perderás todo el progreso de esta versión.
Откажи|Zrušit|Откажи|キャンセル|Cancelar|Cancelar
Обриши|Smazat|Избриши|削除|Apagar|Borrar
`,178);
 const keys=["Min.", "Münzen", "Lichterfest", "Wort", "Tagesroute", "Tag", "Inselrunde", "Aktueller Halt", "Zwischenhalt nötig", "Minuten", "Kosten", "An Bord", "Zugestellt", "Stopp", "Vorlesen", "Für diesen Text fehlt eine Stimme. Wähle unter «Sprachen» eine Stimme oder öffne die Vollversion.", "Keine passende Stimme. Wähle unter Sprachen eine Stimme für Thai.", "Ton nicht verfügbar. Prüfe die Audiowiedergabe.", "Sprechtempo", "Sprachen und Stimmen", "Wörter", "Handlung anhören", "Hafenmeisterin", "Leuchtturmwärter", "Funkpost", "Auftrag", "Unterwegs …", "Wähle den ersten Halt auf der Karte.", "Folge einer gestrichelten Linie.", "Reisezeit", "Budget", "Spätestens", "Deine Route", "Zurück", "Route leeren", "Tipp", "Unterwegs", "Ablegen", "Plan prüfen", "Halt wählen", "Zu spät in ", "Budget überschritten.", "Zeitlimit überschritten.", "Kürze deine Route.", "Klänge aus", "Klänge ein", "Sprachreise", "Reise", "Logbuch", "Anlegen", "Spielhilfe", "Einstellungen", "Inselkarte", "Hafen wählen", "Routenplanung", "Spielmodi", "Sterne und Logbuch", "Sterne", "Lokaler Speicher deaktiviert.", "Tagesroute gelöst. Dein Bestwert zählt.", "Du bist schon hier.", " oder ", "Höchstens 14 Etappen.", "Schliessen", "Deine Zeit ist optimal.", "Du kannst noch Zeit sparen.", "Nächster sinnvoller Halt", "Gehe zurück bis ", "Navigation", "Ein Tipp vom Steg", "Eine optimale Route zeigen", "Weiterplanen", "Voraussetzung fehlt", "Zwischenhalt", "Ab ", "Nächster Halt", "Jungfernfahrt", "Eine Tour abschliessen", "Auf den Punkt", "Drei Sterne erreichen", "Sparfuchs", "Mit Restbudget ankommen", "Zeitgefühl", "Mit Öffnungszeiten planen", "Tagespost", "Eine Tagesroute lösen", "Kopfrechnen", "Eine Rechenfrage lösen", "Geschichte abschliessen", "Richtig gerechnet!", "Zum Nachrechnen", "Im Alltag · freiwillig", "Welches Bild passt?", "Anhören", "Wähle ein Bild oder gehe direkt weiter.", "Das ist ein anderes Bild. Versuch es noch einmal.", "Du kannst Zeit sparen.", "Route vergleichen", "Das ist die schnellste mögliche Ankunft.", "Wortschatz", "Nächstes Wort", "Zur Reise", "Weiterspielen", "Weg wählen", "Nächster Tag", "Fest eröffnet!", "Perfekte Route!", "Post zugestellt!", "Min. Reserve", "Wartezeit ", "Münzen übrig", "Neue Briefmarken", "Tagesergebnis kopieren", "Noch mal", "Suche im Blütengarten", "Suche in der Sternwarte", "Treffen im Garten", "Treffen an der Mühle", "Eine Strophe aus dem Garten", "Eine Strophe von der Sternwarte", "Deine Geschichte", "Welcher Spur folgst du?", "Deine Wahl beeinflusst den nächsten Auftrag.", "Zur Auswertung", "Min. Puffer", "Ergebnis kopiert.", "Zum Kopieren", "Wähle ein Bild für eine Fahrt. Ein Haken steht für eine gelöste Bildfrage.", "Zur Karte", "Gesammelt", "Wort", "Dein Logbuch", "Touren", "Rechenfragen richtig", "Mein Wortschatz", "Briefmarken", "Letzte Fahrten", "Hier erscheint deine erste Fahrt.", "Sprachreise startet mit dem Saatgut. Höre den Auftrag an und wähle die Mühle auf der Karte. Wähle danach einen Weg über den Markt zum Blütengarten.", "Wähle unter Sprachen eine Lernsprache, die Übersetzung und die Stimme. Du kannst jeden Satz einzeln hören. Im Wortschatz öffnet ein Bild die passende Übung.", "Gestrichelte Linien verbinden die Häfen. Die Zahlen zeigen die Fahrzeit in Minuten, Münzen die Kosten. Du darfst zurückfahren. Es gibt keinen Zeitdruck beim Nachdenken.", "Erledige die Aufgaben in der nötigen Reihenfolge. Vor der Öffnung wartest du automatisch. Warten zählt zur Reisezeit. Maximal 14 Etappen.", "Wenn alles passt, wähle «Ablegen». Die beste Zeit bringt drei Sterne. Brauchst du bis zu fünf Minuten länger, gibt es zwei Sterne. Bei mehr als fünf Minuten Rückstand erhältst du für die gelöste Aufgabe einen Stern. Das Tagesrätsel wechselt um 00:00 UTC.", "Willkommen an Bord", "Alles klar", "Automatisch · offline", "Eingebettet · offline", "Gerät", "Online", "Spielsprache", "Übersetzung", "Aus", "Sprachreise", "Kurzaufträge", "Ganze Sätze", "Stimme", "Die Sprachreise enthält deutsche und englische Aufnahmen. Reise, Tagesroute und Thai nutzen Stimmen des Geräts. Online-Stimmen können Text an den Anbieter senden.", "Automatisch nutzt lokale Stimmen. Deutsch und Englisch haben zusätzlich eingebettete Aufnahmen. Online-Stimmen können den Text an ihren Anbieter senden.", "Keine lokale Thai-Stimme gefunden.", "Probe", "Fertig", "Ein", "Klänge", "Unabhängig vom Vorlesen.", "Weniger Bewegung", "Fahrten sofort abschliessen.", "Lokale Funkpost", "Deutsche Zusatzbriefe nur in der Reise.", "Lokaler Modus", "Dein Spielstand bleibt in diesem Browser.", "Speichern deaktiviert.", "Spielstand löschen", "KI-Illustrationen", "Neustart", "Alle Fahrten löschen?", "Du verlierst alle Fortschritte in dieser Version.", "Abbrechen", "Löschen"];
 // Story rows are title / message / ending. Variants share text only when the original does.
 const scenes=rows(`
Прво светло/У млину је писмо за капетана Фина. Чека га годинама. Носиш ли га до светионика?/Фин отвара писмо. „Моја млађа сестра долази на Празник светлости! Треба нам свих седам фењера.”|První světlo/Ve mlýně leží dopis pro kapitána Finna. Čeká na něj roky. Dovezeš ho k majáku?/Finn rozloží dopis. „Má mladší sestra přijede na slavnost světel! Potřebujeme všech sedm luceren.“|Првата светлина/Во мелницата има писмо за капетанот Фин. Го чека со години. Ќе го однесеш ли до светилникот?/Фин го отвора писмото. „Мојата помала сестра доаѓа на празникот! Ни требаат сите седум фенери.“|最初の光/風車小屋にフィン船長宛ての手紙があります。何年も待っていた手紙です。灯台まで届けてくれますか？/フィンは手紙を開きます。「妹が光の祭りに来るよ！ランタンが七つ全部必要だね」|A primeira luz/Há uma carta para o capitão Finn no moinho. Ele espera por ela há anos. Leva-a ao farol, por favor./O Finn abre a carta. «A minha irmã mais nova vem à Festa das Luzes! Precisamos das sete lanternas.»|La primera luz/En el molino hay una carta para el capitán Finn. Lleva años esperándola. ¿La llevas al faro?/Finn abre la carta. «¡Mi hermana pequeña viene a la Fiesta de las Luces! Necesitaremos los siete farolillos».
Избледела мапа/Моја млађа сестра послала је и мапу. Мастило је избледело. Узми лупу и стари лучки дневник па се видимо на пијаци./Под лупом се види седам звездица. Једна је насред воде.|Vybledlá mapa/Mladší sestra přiložila mapu. Inkoust vybledl. Vyzvedni lupu a starou přístavní knihu. Sejdeme se na tržišti./Pod lupou se objeví sedm hvězdiček. Jedna je uprostřed vody.|Избледената карта/Мојата помала сестра испрати и карта. Мастилото избледело. Земи ги лупата и стариот пристаништен дневник. Се гледаме на пазарот./Под лупата се гледаат седум ѕвездички. Една е среде водата.|色あせた地図/妹が地図も送ってくれました。インクが消えかけています。虫眼鏡と港の古い記録簿を受け取って、市場で会いましょう。/虫眼鏡で見ると小さな星が七つ。一つは水面の真ん中にあります。|O mapa desbotado/A minha irmã mais nova enviou um mapa quase apagado. Vai buscar a lupa e o velho livro do porto. Encontramo-nos no mercado./Com a lupa vês sete estrelinhas. Uma fica no meio da água.|El mapa descolorido/Mi hermana pequeña ha enviado un mapa casi borrado. Recoge la lupa y el antiguo registro del puerto. Nos vemos en el mercado./Con la lupa ves siete estrellas diminutas. Una está en medio del agua.
Два трага/Имамо мало новчића. У бродоградилишту знају где је потонули мол. У врту расте стара жива ограда./Оба трага воде до истог залива. Фин ти препушта избор где да наставиш.|Dvě stopy/Máme jen pár mincí. V loděnici znají potopené molo, v zahradě ještě roste živý plot./Obě stopy vedou ke stejné zátoce. Finn tě nechá vybrat další místo.|Две траги/Имаме малку монети. Во бродоградилиштето знаат каде е потонатиот кеј. Во градината сè уште расте живата ограда./Двете траги водат до истиот залив. Фин ти остава да одбереш каде понатаму.|二つの手がかり/使えるコインはわずかです。造船所の人は沈んだ桟橋を知っています。花園には古い生け垣があります。/どちらも同じ入り江を指しています。次に探す場所はフィンがあなたに任せました。|Duas pistas/Temos poucas moedas. No estaleiro conhecem o cais submerso. A velha sebe ainda cresce no jardim./As pistas apontam para a mesma baía. O Finn deixa-te escolher onde procurar.|Dos pistas/Tenemos pocas monedas. En el astillero conocen el muelle hundido. El viejo seto sigue en el jardín./Las dos pistas apuntan a la misma bahía. Finn te deja elegir dónde buscar.
Цветна светлост/Испод живе ограде био је празан фењер. Донеси стакло са цветом за пробу. Радионица се отвара касније./На стаклу се појављује златна риба. Све лампе заједно чине слику.|Květinové světlo/Pod živým plotem byla prázdná lucerna. Přines na zkoušku sklo s květinou. Dílna otevře později./Na skle se objeví zlatá ryba. Všechny lampy dohromady vytvoří obraz.|Цветна светлина/Под живата ограда имаше празен фенер. Донеси го стаклото со цвет за проба. Работилницата отвора подоцна./На стаклото се појавува златна риба. Сите ламби заедно даваат цела слика.|花の光/生け垣の下に空のランタンがありました。テスト用に花のガラスを持ってきてください。工房は少し遅く開きます。/ガラスに金色の魚が現れました。全部のランプがそろえば一枚の絵になります。|Luz de flor/Havia uma lanterna vazia debaixo da sebe. Traz o vidro com uma flor para o teste. A oficina abre mais tarde./Aparece um peixe dourado no vidro. Juntas, as lâmpadas vão formar uma imagem.|Luz de flor/Había un farolillo vacío bajo el seto. Trae el cristal con una flor para la prueba. El taller abre más tarde./En el cristal aparece un pez dorado. Juntas, las lámparas formarán una imagen.
Звездано стакло/Испод телескопа био је празан фењер. Донеси стакло са звездом за пробу. Радионица се отвара касније./=|Hvězdné sklo/Pod dalekohledem byla prázdná lucerna. Přines na zkoušku sklo s hvězdou. Dílna otevře později./=|Ѕвездено стакло/Под телескопот имаше празен фенер. Донеси го стаклото со ѕвезда за проба. Работилницата отвора подоцна./=|星のガラス/望遠鏡の下に空のランタンがありました。テスト用に星のガラスを持ってきてください。工房は少し遅く開きます。/=|Vidro de estrela/Havia uma lanterna vazia debaixo do telescópio. Traz o vidro com uma estrela para o teste. A oficina abre mais tarde./=|Cristal de estrella/Había un farolillo vacío bajo el telescopio. Trae el cristal con una estrella para la prueba. El taller abre más tarde./=
Рани гласник/Коверат мора да стигне у луку пре поласка трајекта. У повратку нам треба кључ складишта фењера./Три лампе висе испод једра. Четвртом је баштованка заливала цвеће.|Ranní posel/Obálka musí do přístavu před odjezdem přívozu. Cestou zpět potřebujeme klíč ke skladu luceren./Tři lampy visí pod plachtou. Čtvrtou zahradnice používala jako konev.|Ран гласник/Пликот мора да стигне пред да тргне траектот. На враќање ни треба клучот од магацинот за фенери./Три ламби висат под едро. Со четвртата градинарката ги полевала цвеќињата.|朝の使者/フェリーが出る前に封筒を港へ届けます。帰りにランタン倉庫の鍵も必要です。/帆の下にランプが三つ。四つ目は庭師がじょうろにしていました。|O mensageiro madrugador/O envelope tem de chegar ao porto antes de partir o ferry. No regresso precisamos da chave do armazém das lanternas./Há três lâmpadas sob uma vela. A jardineira usou uma quarta como regador.|El mensajero madrugador/El sobre debe llegar al puerto antes de que salga el ferry. A la vuelta necesitamos la llave del almacén de los farolillos./Hay tres lámparas bajo una vela. La jardinera usaba la cuarta como regadera.
Дуга сенка/Сенка врха куле пада на стари сандук. Мештани имају алат и одговарајућу шарку./Унутра су шести фењер и фотографија с растанка. Неко на слици држи седми.|Dlouhý stín/Stín špičky věže padá na starou truhlu. Vesničané mají nářadí a vhodný pant./Uvnitř je šestá lucerna a fotografie z loučení. Někdo na snímku drží sedmou.|Долга сенка/Сенката од врвот на кулата паѓа врз стар сандак. Селаните имаат алат и соодветна шарка./Внатре се шестиот фенер и фотографија од разделбата. Некој на неа го држи седмиот.|長い影/塔の先の影が古い箱に落ちます。村の人が工具とぴったりのちょうつがいを持っています。/箱には六つ目のランタンと別れの写真。写真の中の人が七つ目を持っています。|Uma longa sombra/A sombra da torre cai numa arca antiga. Na aldeia há ferramentas e uma dobradiça à medida./Dentro estão a sexta lanterna e uma fotografia de despedida. Alguém na foto segura a sétima.|Una sombra larga/La sombra de la torre cae sobre un viejo cofre. En el pueblo hay herramientas y una bisagra a medida./Dentro hay un sexto farolillo y una foto de despedida. Alguien en la foto sostiene el séptimo.
Фотографија врта/Фотографкиња је ту накратко. Покажи јој слику и узми стари филм да га развијемо у мрачној комори./На новој слици Лив, Финова млађа сестра, држи фењер у малом поштанском чамцу.|Fotka ze zahrady/Fotografka je tu jen na chvíli. Ukaž jí fotku a vyzvedni starý film. Vyvoláme ho v temné komoře./Na nové fotce drží Finnova mladší sestra Liv lucernu na malé poštovní lodi.|Фотографија од градината/Фотографката е тука накратко. Покажи ѝ ја сликата и земи го стариот филм за да го развиеме во темната комора./На новата слика Лив, помалата сестра на Фин, држи фенер во мало поштенско чамче.|庭の写真/写真家の滞在は短いです。写真を見せて古いフィルムを受け取り、暗室で現像しましょう。/新しい写真には小さな郵便船でランタンを持つフィンの妹リヴが写っています。|A foto do jardim/A fotógrafa fica pouco tempo. Mostra-lhe a fotografia e vai buscar o rolo antigo para o revelarmos na câmara escura./A nova foto mostra a Liv, irmã mais nova do Finn, com uma lanterna num pequeno barco do correio.|La foto del jardín/La fotógrafa estará poco tiempo. Enséñale la foto y recoge el carrete antiguo para revelarlo en el cuarto oscuro./La nueva foto muestra a Liv, la hermana pequeña de Finn, con un farolillo en un barquito de correos.
Последњи фењер/Лив пише да доноси последњи фењер. Узми заставице, обавести одбор за дочек и однеси све у бродоградилиште./Заставице лепршају. Ближи се бело једро. Лив маше с прамца.|Poslední lucerna/Liv píše, že veze poslední lucernu. Vyzvedni praporky, informuj uvítací výbor a vše odvez do loděnice./Praporky vlají. Blíží se bílá plachta. Liv mává z přídě.|Последниот фенер/Лив пишува дека го носи последниот фенер. Земи ги знаменцата, извести го одборот за пречек и однеси сè во бродоградилиштето./Знаменцата се веат. Се приближува бело едро. Лив мавта од предниот дел на бродот.|最後のランタン/リヴが最後のランタンを持ってくると書いてきました。飾り旗を受け取り、歓迎委員会に知らせて、全部を造船所へ運びましょう。/旗が風に踊り、白い帆が近づきます。リヴが船首から手を振っています。|A última lanterna/A Liv escreve que traz a última lanterna. Recolhe as bandeirolas, avisa a comissão de boas-vindas e leva tudo ao estaleiro./As bandeirolas dançam ao vento. Aproxima-se uma vela branca. A Liv acena da proa.|El último farolillo/Liv escribe que trae el último farolillo. Recoge los banderines, avisa al comité de bienvenida y llévalo todo al astillero./Los banderines bailan al viento. Se acerca una vela blanca. Liv saluda desde la proa.
Седам боја/Све лампе светле исто! Лив се сетила фолија у боји. Две залихе су довољне за све чамце./Сваки фењер црта другачију пругу на води. Недостаје само шара.|Sedm barev/Všechny lampy svítí stejně! Liv si vzpomněla na barevné fólie. Dvě zásoby stačí pro celou flotilu./Každá lucerna kreslí na vodu jiný pruh. Chybí jen vzor.|Седум бои/Сите ламби светат исто! Лив се сети на обоените фолии. Залихите од две места ќе стигнат за сите чамци./Секој фенер остава различна светла трага на водата. Недостига само шарата.|七つの色/ランプが全部同じ色です！リヴが色付きフィルムを思い出しました。二か所の在庫で船全部に足ります。/ランタンが水面にそれぞれ違う光の筋を描きます。あとは模様だけです。|Sete cores/As lâmpadas brilham todas por igual! A Liv lembrou-se das películas coloridas. As reservas de dois locais chegam para a frota./Cada lanterna pinta uma risca diferente na água. Só falta o padrão.|Siete colores/¡Todas las lámparas brillan igual! Liv recuerda las láminas de colores. Las reservas de dos sitios bastan para la flota./Cada farolillo pinta una franja distinta en el agua. Solo falta el dibujo.
Стара рима/Свака породица зна стих старе песме. Сакупи строфе да их на пијаци споје у песму./Последњи стих гласи „С неба погледај језеро”. Лив сада зна где треба да станемо.|Starý rým/Každá rodina zná verš staré slavnostní písně. Sesbírej sloky, ať je na tržišti spojí v píseň./Poslední verš zní „Pohlédni z nebe na jezero“. Liv už ví, kde máme stát.|Стара рима/Секое семејство знае стих од старата песна. Собери ги строфите за да ги спојат на пазарот./Последниот стих гласи „Погледни го езерото од небото“. Сега Лив знае каде да застанеме.|古い韻/どの家族も昔の祭りの歌を一行ずつ知っています。歌詞を集め、市場で一曲にまとめてもらいましょう。/最後の歌詞は「空から湖を見下ろして」。リヴには立つ場所が分かりました。|A velha rima/Cada família sabe um verso da velha canção da festa. Recolhe as estrofes para as juntarem no mercado./O último verso diz «Do céu, olha para o lago». A Liv já sabe onde devemos ficar.|La vieja rima/Cada familia sabe un verso de la antigua canción de la fiesta. Recoge las estrofas para que las unan en el mercado./El último verso dice «Mira el lago desde el cielo». Liv ya sabe dónde debemos situarnos.
Поглед одозго/Телескопу треба ново сочиво. Док га Фин поставља, можемо радиом позвати обе станице./Лив кроз телескоп види обрис огромног галеба. Поштански чамац је врх крила који недостаје.|Pohled shora/Dalekohled potřebuje novou čočku. Než ji Finn nasadí, zavoláme vysílačkou na obě stanice./Liv vidí dalekohledem obrys obrovského racka. Poštovní loď je chybějící špička křídla.|Поглед одозгора/На телескопот му треба нова леќа. Додека Фин ја мести, можеме да ги повикаме двете станици преку радио./Лив низ телескопот гледа облик на огромен галеб. Поштенскиот чамец е врвот на крилото што недостига.|上からの眺め/望遠鏡に新しいレンズが必要です。フィンが取り付ける間に二つの信号所に無線で連絡しましょう。/リヴが望遠鏡をのぞくと巨大なカモメの輪郭が見えます。欠けている翼の先が郵便船です。|Vista de cima/O telescópio precisa de uma lente nova. Enquanto o Finn a instala, podemos chamar os dois postos por rádio./Pelo telescópio, a Liv vê o contorno de uma gaivota enorme. O barco do correio é a ponta da asa que faltava.|Vista desde arriba/El telescopio necesita una lente nueva. Mientras Finn la instala, podemos llamar por radio a los dos puestos./Liv ve por el telescopio la silueta de una gaviota enorme. El barco de correos es la punta del ala que faltaba.
Празник светлости/Последња вожња пре празника! Раздели сигналне заставице и донеси мој поштански рог до светионика. Лив нас чека./Седам светала лебди над језером у облику галеба. Фин и Лив свирају стару песму. Прва разгледница је у твом сандучету.|Slavnost světel/Poslední plavba před slavností! Rozvez vlajky a přivez mou poštovní trubku k majáku. Liv nás čeká./Sedm světel se vznáší nad jezerem jako racek. Finn a Liv hrají starou píseň. Ve schránce už máš první pohlednici.|Празник на светлината/Последно патување пред прославата! Подели ги сигналните знамиња и донеси го мојот поштенски рог до светилникот. Лив нè чека./Седум светла лебдат над езерото како галеб. Фин и Лив ја свират старата песна. Првата разгледница е во твоето сандаче.|光の祭り/祭りの前の最後の航海です！信号旗を配って、僕の郵便ラッパを灯台に届けてください。リヴが待っています。/七つの光がカモメのように湖に浮かびます。フィンとリヴが昔の歌を演奏します。郵便受けに祭りの最初の絵はがきが届きました。|Festa das Luzes/Última viagem antes da festa! Distribui as bandeiras de sinalização e traz a minha corneta ao farol. A Liv espera por nós./Sete luzes pairam sobre o lago como uma gaivota. O Finn e a Liv tocam a canção antiga. O primeiro postal está na tua caixa de correio.|Fiesta de las Luces/¡Último viaje antes de la fiesta! Reparte las banderas de señales y trae mi corneta al faro. Liv nos espera./Siete luces flotan sobre el lago como una gaviota. Finn y Liv tocan la antigua canción. La primera postal está en tu buzón.
Пошта издалека/Острвски хор је послао прву плочу. Ми носимо први примерак!/У повратку песма допире преко воде.|Pošta z dálky/Ostrovní sbor poslal svou první desku. První kus vezeme my!/Na zpáteční cestě zní píseň přes vodu.|Пошта од далеку/Островскиот хор ја испрати првата плоча. Ние го носиме првиот примерок!/На враќање песната се слуша преку водата.|遠くからの便り/島の合唱団が初めてのレコードを発送しました。最初の一枚を届けられてうれしいです。/帰りにはもう水の向こうから歌が聞こえます。|Correio de longe/O coro da ilha enviou o seu primeiro disco. Vamos entregar o primeiro exemplar!/No regresso, ouves a canção do outro lado da água.|Correo de lejos/El coro de la isla ha enviado su primer disco. ¡Nos toca entregar el primer ejemplar!/A la vuelta ya oyes la canción al otro lado del agua.
Свеж ветар/Млади метеоролози направили су ветроказ. Треба му добро место./Црвена лимена риба показује западни ветар.|Čerstvý vítr/Mladí meteorologové vyrobili korouhvičku. Potřebuje vhodné místo./Červená plechová ryba ukazuje západní vítr.|Свеж ветер/Младите метеоролози направија ветроказ. Му треба добро место./Црвена лимена риба покажува дека ветерот дува од запад.|新しい風/島の若い気象観測チームが風見を作りました。置き場所を探しています。/赤いブリキの魚が西風を示しています。|Vento fresco/Os jovens meteorologistas fizeram um cata-vento. Falta um bom lugar para o instalar./Um peixe vermelho de lata indica vento de oeste.|Viento fresco/Los jóvenes meteorólogos han hecho una veleta. Falta un buen sitio para instalarla./Un pez rojo de hojalata señala el viento del oeste.
Мала чуда/Деца сакупљају семе за свој острвски врт. Данас саде у прве саксије./У сваку саксију стављају дрвену кашику као ознаку.|Malé zázraky/Děti sbírají osivo pro ostrovní zahrádku. Dnes osázejí první květináče./Do každého zapíchnou dřevěnou lžíci jako jmenovku.|Мали чуда/Децата собираат семе за својата островска градина. Денес ги садат првите саксии./Во секоја саксија ставаат дрвена лажица со име.|小さな奇跡/子どもたちは島の小さな庭のために種を集めています。今日は最初の鉢に植えます。/名札の代わりに鉢ごとに木のスプーンを立てます。|Pequenas maravilhas/As crianças juntam sementes para o seu jardim na ilha. Hoje vão plantar nos primeiros vasos./Em cada vaso põem uma colher de pau com o nome da planta.|Pequeñas maravillas/Los niños reúnen semillas para su jardín de la isla. Hoy plantan las primeras macetas./En cada maceta ponen una cuchara de madera con el nombre de la planta.
Путујућа библиотека/Нове књиге стижу у пловећу библиотеку. У једној је скривен рецепт./Сутра ће у читаоници бити колача од јабука по том рецепту.|Putovní knihovna/Plovoucí knihovna dostává nové knihy. V jedné je ukrytý recept./Zítra bude v čítárně podle toho receptu jablečný koláč.|Патувачка библиотека/Пристигнуваат книги за пловечката библиотека. Во една е скриен рецепт./Утре во читалницата ќе има колач со јаболка според тој рецепт.|移動図書館/水上図書館に本が届きます。その中の一冊にレシピが隠してあります。/明日の読書室のおやつはそのレシピのリンゴケーキです。|Biblioteca itinerante/Chegam livros para a biblioteca flutuante. Alguém escondeu uma receita num deles./Amanhã há bolo de maçã na sala de leitura, feito com a receita encontrada.|Biblioteca ambulante/Llegan libros para la biblioteca flotante. Alguien escondió una receta en uno de ellos./Mañana habrá tarta de manzana en la sala de lectura gracias a esa receta.
Боје језера/Сликарка жели да слика језеро по сваком времену. Недостају јој три нијансе плаве./Показује ти разгледницу. Вода је боје твог чамца.|Barvy jezera/Malířka chce malovat jezero za každého počasí. Chybí jí tři odstíny modré./Na hotové pohlednici má voda barvu tvé lodi.|Боите на езерото/Сликарката сака да го слика езерото во секакво време. Ѝ недостигаат три нијанси на сина боја./На разгледницата водата има иста боја како твојот чамец.|湖の色/画家がいろいろな天気の湖を描きたいそうです。あと三色の青が必要です。/完成した絵はがきの水はあなたの船と同じ色です。|Cores do lago/Uma pintora quer pintar o lago com todo o tipo de tempo. Faltam-lhe três tons de azul./Mostra-te o postal pronto. A água tem a cor do teu barco.|Colores del lago/Una pintora quiere pintar el lago con cualquier tiempo. Le faltan tres tonos de azul./Te muestra la postal terminada. El agua tiene el color de tu barco.
Слободно место/На излету има још једно место. Хоће ли последња позивница стићи на време?/На молу чека мало друштво. Место је било за тебе.|Volné místo/Na ostrovním pikniku je ještě místo. Stihneš doručit poslední pozvánku?/Na molu čeká skupinka lidí. Místo bylo pro tebe.|Слободно место/На островскиот пикник има уште едно место. Ќе стигне ли последната покана на време?/На кејот чека мало друштво. Местото беше за тебе.|空いている席/島のピクニックに一席空きがあります。最後の招待状を間に合うように届けられますか？/桟橋で仲間が待っています。空席はあなたのためでした。|Um lugar livre/Há um lugar livre no piquenique da ilha. Consegues entregar o último convite a tempo?/Um grupo espera no cais. O lugar era para ti.|Un sitio libre/Queda un sitio en el pícnic de la isla. ¿Puedes entregar la última invitación a tiempo?/Un grupo espera en el muelle. El sitio era para ti.
Папирни чамац/Удружење планира трку папирних чамаца. Упутство за савијање креће данас./Први папирни чамац се љуља поред твог прамца.|Papírová loďka/Spolek chystá závod papírových loděk. Návod na skládání dnes vyráží na cestu./První papírová loďka se houpe vedle tvé přídě.|Хартиен чамец/Здружение планира трка со хартиени чамци. Упатството за виткање тргнува денес./Првото хартиено чамче плови покрај твојот чамец.|紙の船/クラブが折り紙の船の競争を計画しています。折り方の図を今日発送します。/最初の紙の船が船首の横で揺れています。|Barco de papel/Uma associação organiza uma corrida de barcos de papel. As instruções de dobragem seguem hoje./O primeiro barco de papel baloiça ao lado da proa.|El barco de papel/Un club prepara una carrera de barcos de papel. Hoy se envían las instrucciones para doblarlos./El primer barco de papel se mece junto a tu proa.
Вечерњи концерт/На проби је недостајала последња страница нота. Данас сви желе да чују крај./Галеб се придружује последњем акорду. Публика тражи бис.|Večerní koncert/Na zkoušce chyběla poslední strana not. Dnes chtějí všichni slyšet konec./Při posledním akordu se přidá racek. Publikum žádá přídavek.|Вечерен концерт/На пробата недостигаше последната страница од нотите. Денес сите сакаат да го слушнат крајот./На последниот акорд се придружува галеб. Публиката бара бис.|夕べの演奏会/練習では楽譜の最後のページがありませんでした。今日はみんなが曲の結末を楽しみにしています。/最後の和音にカモメが声を合わせます。客席からアンコールの声が上がります。|Concerto ao anoitecer/No ensaio faltava a última página da partitura. Hoje todos querem ouvir o final./Uma gaivota junta-se ao acorde final. O público pede bis.|Concierto al atardecer/En el ensayo faltaba la última página de la partitura. Hoy todos quieren oír el final./Una gaviota se suma al último acorde. El público pide otra pieza.
Фотографија неба/=/=|Fotka oblohy/=/=|Фотографија од небото/=/=|空の写真/=/=|A foto do céu/=/=|La foto del cielo/=/=
`,22).map(r=>r.map(v=>v.split('/')));
 for(let l=0;l<6;l++){
   scenes[4][l][2]=scenes[3][l][2];
   scenes[21][l]=[scenes[21][l][0],...scenes[7][l].slice(1)];
 }
 const finale=rows(`
Латице ружа плутају између чамаца.|Mezi loděmi plují okvětní lístky růží.|Ливчиња од рози пловат меѓу чамците.|船の間にバラの花びらが漂います。|Pétalas de rosa flutuam entre os barcos.|Pétalos de rosa flotan entre los barcos.
Звезде падалице прелећу преко опсерваторије.|Nad hvězdárnou padají hvězdy.|Над опсерваторијата паѓаат ѕвезди.|天文台の上を流れ星が通ります。|Estrelas cadentes passam sobre o observatório.|Pasan estrellas fugaces sobre el observatorio.
`,2);
 const dynamic=rows(`
Прочитај реченицу {0}|Přehrát větu {0}|Прочитај ја реченицата {0}|{0}番の文を聞く|Ouvir a frase {0}|Escuchar la frase {0}
Готово! Резерва {0} мин.|Hotovo! Rezerva {0} min.|Готово! Резерва {0} мин.|完了！あと{0}分あります。|Pronto! Sobram {0} min.|¡Listo! Sobran {0} min.
Прво · {0}|Nejdřív · {0}|Прво · {0}|先に{0}へ|Primeiro · {0}|Primero · {0}
Стижеш у {0}. Воз креће у {1}. До станице има {2} мин пешке. Колико минута остаје?|Přijíždíš v {0}. Vlak jede v {1}. Pěšky na nádraží je to {2} min. Kolik minut zbývá?|Пристигнуваш во {0}. Возот тргнува во {1}. Пеш до станицата има {2} мин. Колку минути остануваат?|到着は{0}、列車の発車は{1}です。駅まで{2}分歩くと、何分余りますか？|Chegas às {0}. O comboio parte às {1}. Andas {2} min até à estação. Quantos minutos sobram?|Llegas a las {0}. El tren sale a las {1}. Caminas {2} min hasta la estación. ¿Cuántos minutos sobran?
Достава кошта 3 франка плус 2 по деоници. Колико за {0} деоница?|Kurýr účtuje 3 franky a 2 za každý úsek. Kolik stojí trasa o {0} úsecích?|Доставата чини 3 франци и уште 2 за секоја делница. Колку чини за {0} делници?|基本料金3フラン、1区間ごとに2フランです。{0}区間ではいくらですか？|A entrega custa 3 francos mais 2 por etapa. Quanto custam {0} etapas?|El envío cuesta 3 francos más 2 por etapa. ¿Cuánto cuestan {0} etapas?
Састанак је у {0}. Пут траје {1} мин. Када треба поћи за долазак 10 мин раније?|Schůzka je v {0}. Cesta trvá {1} min. Kdy musíš vyrazit, aby zbývalo 10 min?|Состанокот е во {0}. Патот трае {1} мин. Кога да тргнеш за да стигнеш 10 мин порано?|約束は{0}です。移動に{1}分かかります。10分前に着くには何時に出発しますか？|Tens um encontro às {0}. A viagem demora {1} min. Quando deves sair para chegar 10 min antes?|Tienes una cita a las {0}. El viaje dura {1} min. ¿Cuándo debes salir para llegar 10 min antes?
од {0}|od {0}|од {0}|{0}から|a partir das {0}|desde las {0}
до {0}|do {0}|до {0}|{0}まで|até às {0}|hasta las {0}
Чекање {0} мин|Čekání {0} min|Чекање {0} мин|{0}分待ち|Espera de {0} min|Espera de {0} min
`,9);
 const format=(l,k,...a)=>dynamic[k][l].replace(/\{(\d+)\}/g,(_,n)=>a[n]);
 const map=new Map(keys.map((x,i)=>[x,ui[i]]));
 function label(l,d){const cell=map.get(d)?.[l];if(!cell)throw Error('Missing UI '+d);return (d.startsWith(' ')?' ':'')+cell+(d.endsWith(' ')?' ':'')}
 return {codes,names,ports,nouns,lesson,notes,endings,tasks,scenes,finale,format,keys,label};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=IslandPacks;
