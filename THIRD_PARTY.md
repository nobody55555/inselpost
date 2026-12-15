# Credits and third-party notices

The [MIT licence](LICENSE) covers the original Inselpost code. The following components retain their own copyright and licence notices. Keep those notices with redistributions.

| Component | Where it is used | Licence and attribution |
| --- | --- | --- |
| [Lato](https://www.latofonts.com/) | Regular and Black text faces in the full game | [SIL Open Font License 1.1](dist/assets/LICENSE-lato.txt) |
| [Quicksand](https://github.com/andrew-paglinawan/QuicksandFamily) | Bold headings and labels | [SIL Open Font License 1.1](dist/assets/LICENSE-quicksand.txt) |
| [Noto Sans Thai](https://github.com/notofonts/thai) | Thai text in the game and learning companion | [SIL Open Font License 1.1 and original package notices](dist/assets/LICENSE-Thai.txt) |
| [Noto Sans CJK JP](https://github.com/notofonts/noto-cjk) | `IslandJP.woff2`, a horizontal subset of the Japanese face in version 2.004 | [SIL Open Font License 1.1 and subset details](dist/assets/LICENSE-Japanese.txt) |
| [Lucide](https://lucide.dev/) including icons derived from [Feather](https://feathericons.com/) | SVG paths in `dist/icons.js` | [ISC and MIT notices](dist/assets/LICENSE-Icons.txt) |

The compact edition uses WOFF2 versions of Quicksand and Noto Sans Thai. Both game HTML builds embed the notices in a credits template. The standalone reading companion includes the Thai font notice.

## Artwork and sound

The lake map, portraits, post boat and cargo illustrations were generated for this game with generative AI. They are bundled in `see.webp`, `post.webp` and `cargo.webp`. The same illustrations are used at reduced resolution in the compact edition. Screenshots show the game as rendered in a browser.

The German and English audio clips are synthetic speech generated from the game's own scripts using [eSpeak NG](https://github.com/espeak-ng/espeak-ng) and encoded with [LAME](https://lame.sourceforge.io/). The files contain MP3 output. The synthesis engine, encoder, voice databases and model weights are separate tools and are not distributed in this project. Browser voices are supplied by the user's device or selected speech provider.

HarfBuzz and WOFF2 are optional build tools for the bundled font files. Sharp is only needed to resize the source images. The game uses plain JavaScript in the browser.
