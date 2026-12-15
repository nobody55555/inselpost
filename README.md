# Inselpost

## [▶ Play now](https://nobody55555.github.io/inselpost/)

[Compact game](https://nobody55555.github.io/inselpost/compact/) · [Deutsch ↔ ไทย](https://nobody55555.github.io/inselpost/de-th/) · [Download v1.2.0](https://github.com/nobody55555/inselpost/releases/tag/v1.2.0)

Deliver mail across seven islands and learn a language along the way. Each trip gives you a reason to read a sentence, listen to it and decide where to steer. Take as long as you like to think. Only sailing and waiting at a port use up time on the game clock.

[![A post boat at the mill with seeds on board, the island map and bilingual delivery instructions](screenshots/voyage.jpg)](https://nobody55555.github.io/inselpost/)

**[Deutsch · Jetzt spielen](https://nobody55555.github.io/inselpost/)**  
Wähle die Mühle, dann den Markt und den Blütengarten. Sobald das Saatgut an Bord ist, wechselt der Auftrag von «holen» zu «liefern». Über **DE + TH** kannst du die Sprachen tauschen und die Thai-Lautschrift einblenden.

**[ไทย · เริ่มเล่น](https://nobody55555.github.io/inselpost/)**  
เลือกโรงโม่แป้งเพื่อรับเมล็ดพันธุ์ แล้วแวะที่ตลาดก่อนนำเมล็ดพันธุ์ไปส่งที่สวนดอกไม้ กด **DE + TH** แล้วเลือก **ไทย** เป็นภาษาหลัก หรือใช้ปุ่ม **⇄** เพื่อสลับภาษาหลักกับคำแปล

## Your first delivery

1. The game starts in German with Thai translations. Open **DE + TH** and choose **English** under **Spielsprache** to switch the interface and missions to English. Pick a second language or turn translations off.
2. Choose **Mill → Market → Garden**. The sack moves onto your boat at the mill and stays on board at the market. The first delivery takes 25 game minutes. Try undoing a stop with **Z**.
3. Set sail and watch the route play out. Pick the matching picture on arrival. Your vocabulary checklist tracks each learning language separately.

**Learn** has 18 picture missions. **Story** follows Mira and Finn through 12 chapters with branching choices and island tours after the festival. **Daily** gives everyone the same puzzle for the UTC date. Compare journey time, spending and minutes left. A short maths question turns the trip into a practical problem such as catching a train.

## One letter, two instructions

The first instruction introduces a letter. By the second instruction you know which one you are carrying. In the first story chapter Mira has already mentioned the letter, so German starts with *den Brief* there.

| Action | German | Thai | Reading aid |
| --- | --- | --- | --- |
| Collect | Einen Brief abholen | ไปรับจดหมายฉบับหนึ่ง | pai ráp jòt-mǎai chà-bàp nʉ̀ng |
| Deliver | Den Brief zustellen | นำจดหมายฉบับนั้นไปส่ง | nam jòt-mǎai chà-bàp nán pai sòng |

Thai uses a classifier with the noun here. The choice depends on the object and the context. Try **Brief**, **จดหมาย** or **jot maai** in the [searchable learning companion](https://nobody55555.github.io/inselpost/de-th/) to find the complete example.

<p align="center">
  <img src="screenshots/letter.jpg" width="345" alt="The letter mission in a phone-sized viewport with Thai reading aids below the two instructions">
</p>

## Nine languages in either direction

German · English · Thai · Serbian (Cyrillic) · Czech · Macedonian (Cyrillic) · Japanese · Portuguese (Portugal) · Spanish (Spain)

Pair any two, swap them mid-trip with **⇄**, or read in one language. Switch between short instructions and complete sentences. The map, cargo and remaining time carry over when you change languages.

When Thai is on either side, switch on the pronunciation guide next to the mission. The five tone examples in the language menu are **maa** มา (mid, come), **pàa** ป่า (low, forest), **bâan** บ้าน (falling, house), **máa** ม้า (high, horse) and **mǎa** หมา (rising, dog). Doubled simple vowels indicate length. The Latin spelling is a learner's approximation. It covers the fixed learning texts and stories, with a local dictionary that leaves unknown phrases blank.

## Choose an edition

| Edition | What you get | Offline use |
| --- | --- | --- |
| [Full game](https://nobody55555.github.io/inselpost/) | All modes, original artwork and 556 German and English audio clips | [Download the ZIP](https://github.com/nobody55555/inselpost/releases/download/v1.2.0/Inselpost-Vollversion-1.2.zip), extract it and open `Inselpost/dist/index.html` |
| [Compact game](https://nobody55555.github.io/inselpost/compact/) | All modes, smaller graphics and 180 German and English clips for Learn | [Save the HTML file](https://github.com/nobody55555/inselpost/releases/download/v1.2.0/Inselpost-Kompakt-1.2.html) and open it directly |
| [German–Thai companion](https://nobody55555.github.io/inselpost/de-th/) | 486 searchable pairs, including menu labels. 313 rows have reading aids. Contains story spoilers | [Save the companion](https://github.com/nobody55555/inselpost/releases/download/v1.2.0/Inselpost-DE-TH-1.2.html) for offline search and printing |

Verify the downloads with [SHA256SUMS.txt](https://github.com/nobody55555/inselpost/releases/download/v1.2.0/SHA256SUMS.txt). The two games share progress on the same web origin. A downloaded file, another browser or a different port can have a separate save. Browser data deletion can remove progress. Storage for local files depends on your browser.

**Listening.** Use the speaker buttons to play a line or the whole mission at normal or slower speed. The Web Speech API offers voices installed on your device. German and English have the recorded fallbacks listed above. The other languages require a matching voice for speech. The text, reading aids and puzzles work without one. Automatic selection uses local voices. Choosing an online voice explicitly may send text to its provider.

## Run or self-host

Copy the contents of [dist/](dist/) to any static web server, including a subdirectory. All game assets use relative paths. No install, account, API key, analytics or model server is needed. To try the project locally with Python 3.10 or later, run the following from the project root.

```sh
python3 server.py
```

Open [localhost on port 8765](http://127.0.0.1:8765/). The optional [local model bridge](CONTRIBUTING.md#optional-story-messages) can add short German radio messages to Story. It is disabled by default and absent from GitHub Pages.

## Make a change

- [How to contribute](CONTRIBUTING.md) covers translations, assets, tests and builds.
- [Release history](CHANGELOG.md) describes the changes in 1.2.
- [MIT](LICENSE) covers the original code. See [credits and third-party notices](THIRD_PARTY.md) for fonts, icons, artwork and generated speech.
