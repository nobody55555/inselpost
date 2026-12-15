# Contributing to Inselpost

Start with a small, reproducible example. For a broken route, include the mode, mission or UTC date, chosen stops, arrival time and budget. For a display or audio issue, include browser, operating system, selected languages, voice type and viewport size. Omit personal data, saved game contents, access credentials and private server details.

## Run the game

Open `dist/index.html` directly, or run `python3 server.py` and browse to <http://127.0.0.1:8765/>. The static game is self-contained. The Python server uses only the standard library and binds to loopback.

## Project map

- `dist/engine.js` generates routes and computes the optimum. Keep puzzle rules independent of language.
- `dist/game.js` handles the map, loading and unloading, local saves and the game interface. `dist/theme.css` contains the responsive layout.
- `dist/lessons.js` and `dist/packs.js` hold the learning and story data. The existing language indices are stored in saved games. Preserve their order.
- `dist/thai.js` uses a local dictionary and complete segmentation. It leaves unknown phrases blank. Check the tone, vowel length and meaning in context.
- `dist/voices.js` handles playback. The two `spoken.js` files contain generated recordings. Edit the source sentences and regenerate the clips when wording changes.
- `tools/review.cjs` builds the German–Thai learning companion directly from the game data.

## Help with a translation

Give the original sentence, the proposed sentence, the language and the scene. State the concrete difference. Does the player collect a new item or deliver the same one? Who sent it, which port receives it, and is the deadline inclusive? Check short and long instructions, the reply after delivery and the picture prompt. Include the matching counter or case where appropriate. A back-translation is useful as a clue. Please also check the original scene.

For the map, try a narrow phone viewport and a laptop viewport. Remember keyboard controls, reduced motion, long translations and devices without matching voices. Include a test for a reproducible bug. Keep additions usable offline and retain all licence notices.

## Tests and builds

Use Python 3.10+ and Node.js 20+ with full ICU data. The core tests need no npm packages. From the project root, run the following.

```sh
node tests/engine.js
node tests/ui.js
node tests/languages.js
node tools/review.cjs
node tests/de-th.js
python3 -B tests/server_test.py
python3 -B build.py --compact
python3 -B build.py
node tests/start.js Inselpost-Kompakt.html Inselpost-Sprachreise.html
python3 -B tools/package.py
```

The last command creates a static site in `_site/` and three versioned downloads plus checksums in `release/`. It copies only public game assets into the website. For local testing, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory _site`. To run the optional browser test with Chrome installed, use a temporary dependency directory or a clean checkout.

```sh
npm install --no-save --no-package-lock --ignore-scripts playwright-core@1.57.0
node tests/browser.cjs http://127.0.0.1:8000/
```

The browser test uses fresh desktop and touch contexts and local files with networking disabled. The argument is a game directory with a trailing slash. Use `CHROME_PATH` to select a different Chromium-based executable. Screenshots land in `test-results/`. Mobile emulation checks layout and touch interaction. Real phone audio and speaker quality still need human listening.

To regenerate optional assets, use `python3 tools/voices.py` and `python3 tools/voices.py --compact` on Linux with eSpeak NG, LAME and Node.js. The compact images are built by `node tools/compact_images.cjs` with Sharp installed. If new Japanese text adds characters, run `python3 tools/font_subset.py /path/to/NotoSansCJK-Regular.ttc` with the matching Noto CJK face, HarfBuzz subset and WOFF2 1.0.2. Check the [notices](THIRD_PARTY.md) for redistribution terms.

## Optional story messages

The Python bridge can request a short German letter during Story. Start a compatible local chat-completions server separately. Use the port and model ID it advertises. The following example assumes a loopback listener on port 8080. Substitute the actual ID for `local-model`.

```sh
python3 server.py --llm-port 8080 --model local-model --probe
python3 server.py --llm-port 8080 --model local-model
```

If the service needs authentication, pass `--key-file` with a path to a text file outside the checkout. Never embed credentials in the client, public directory, issues or logs. The probe sends a fictional mission. Normal requests send a bounded set of game values, use `/v1/chat/completions` and expect a structured reply with `post`, `kurs` and `fracht`. The built-in story continues if a request fails. Model output can be unsuitable for learners. Review the model and the responses before classroom use.

## Submitting work

Open a focused pull request with a description of the change and the tests you ran. Supply attribution and permission for new assets. Code contributions should be compatible with the project's MIT licence.
