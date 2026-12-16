# Language of Love

Two synchronized views of the pink word flower.

## Recording inventory

The 576 × 1024 recording runs at 30 fps for 25.03 seconds. All times below are approximate.

| Time | Visible elements and changes |
| --- | --- |
| Throughout | Near-black background. Rounded preview window, red/yellow/green dots, Language_of_Love – React · Three.js title, localhost:5173 at right. Dark star field, pink and mint text, small monospaced labels and large white counters. |
| 0–2 s | Dispersed translations move toward the middle. The sentence count goes from 1,344 to 12,398 of 22,186. The language total is already 117 of 117. |
| 2–5 s | A pink bud gathers above a green stem. About 20,035 sentences at 4 seconds. |
| 5–9 s | Layered petals unfold and spread beyond the sides of the frame. The camera rises toward the center. The count passes 21,747 and then 22,093. |
| 9–16 s | Leaf detail and large multilingual phrases cross the foreground. The flower stays behind them. The count reaches 22,186 around 11 seconds. |
| 16–23 s | The view passes the stem and returns to a rotating open bloom against stars. |
| 23–25 s | Pullback to the full flower with three leaves. The counters fade and the quote appears in italic serif type. “Love has no language, yet every language knows how to express it.” |
| Under the scene | Fine progress line, colored bud / stem / bloom / quote indicators and elapsed time. Centered two-line caption with the rounded 22,000 figure. |
| Lower panel | Three file names with a pink active underline. The JSON view types translations, advances line numbers, highlights the current line and shows a blinking caret. The last line summarizes 117 languages, 22,186 sentences and one flower. Status strip shows live, JSON, UTF-8 and line/column. |
| Audio | Music and vocals are audible. No visible audio controls or evidence identifying the audio source inside the original page. |

No route changes, links, account screens, forms, submit buttons, pointer actions, dialogs, or network transactions are visible. The window dots and status labels are decorative. Only the language tab is shown selected.

## Original and Interactive

Original opens with the uploaded recording in its 9:16 frame. It uses the supplied MP4, with a transcoded WebM fallback. The text, timeline and editor inside that recording are pixels. Use the separate controls below the picture to play, seek, enable sound and zoom. The recording starts muted. Zooming pauses playback. Drag when enlarged and press the percentage to reset. Reduced motion opens on the final frame.

Interactive switches at the same playback time to a Canvas reconstruction. It draws 22,186 message placements using the local 117-entry dataset. This view has selectable phrases, a simulated editor and clickable source tabs. The reconstruction approximates the reference geometry, camera and translation order. Source edits only change this view. Both modes use the recording as the clock and soundtrack, so keep the media files in place.

The app uses native HTML, CSS and JS modules. No external data service is required. Node builds the static bundle and serves it locally with byte-range support.

## Source tree

    .
    ├── .dockerignore
    ├── .env.example
    ├── .gitignore
    ├── Dockerfile
    ├── README.md
    ├── build.js
    ├── package.json
    ├── server.js
    ├── src/
    │   ├── app.js
    │   ├── index.html
    │   ├── languageData.json
    │   ├── model.js
    │   ├── petalCoordinates.js
    │   ├── reader.js
    │   ├── original.mp4
    │   ├── original.webm
    │   ├── style.css
    │   ├── wordShaders.js
    │   └── zoom.js
    └── test/
        ├── flower.test.js
        ├── reader.test.js
        └── zoom.test.js

The build generates dist/ with a copy of every src/ file plus settings.json. The portable package omits the private hosting identifier.

## Run and test

1. Install Node.js 24 with npm and unzip the package. Open a terminal in the directory containing package.json. No package installation is needed.
2. Optionally copy .env.example to .env. AUTOPLAY accepts true or false. PIXEL_RATIO accepts 1 through 3. Both apply at build time. PORT controls the local server and defaults to 5173. Settings are public so keep secrets out.
3. Run npm test. Tests check language records, invalid inputs, editor output, stage boundaries, recorded milestones and geometry.
4. Run npm run build. This regenerates dist/ and validates the data before copying.
5. Run npm start and visit http://127.0.0.1:5173/ using the configured port. Opening index.html directly will prevent module and data loading. Rebuild after editing src/ and refresh the browser. Ctrl+C stops the server.
6. Check pause, seeking at 2, 8, 12 and 25 seconds, music, file switching, replay, keyboard focus and reduced motion. Test a narrow phone and a desktop. For slower phones set PIXEL_RATIO=1 and rebuild.

## Deploy

1. Run npm test and npm run build from the source directory.
2. Upload the contents of dist/ to an HTTPS static host, preserving filenames and serving JS files as JavaScript. On a Git-based static host set the build command to npm run build and output directory to dist. The local Node server is for development.
3. Alternatively run docker build -t language-of-love . and docker run --rm -p 8080:80 language-of-love, then open http://localhost:8080/. Use --build-arg AUTOPLAY=false or --build-arg PIXEL_RATIO=1 with docker build to change defaults. The Docker build runs the tests before copying the static bundle into Nginx.
4. Verify playback and audio in the deployed browser. Check device performance and font coverage before public release.

## Fidelity limits and follow-up

| Gap | How to close it |
| --- | --- |
| Compression and scrolling obscure some language entries. Translations, language order and variants are reconstructed. | Replace the data with the original export or have fluent speakers review the text. Some forms depend on gender and context. |
| Fonts, mobile breakpoints and desktop framing are unknown. System fonts may lack some scripts. | Supply licensed fonts with the required glyph coverage, design tokens and additional viewport recordings. |
| Hidden tabs, behavior after 25 seconds and backend behavior are unseen. | Verify against the live site or source and API contract before introducing other routes or persistence. |
| Music might have been added in editing. | Confirm public-use rights or replace both videos with cleared 25-second versions before distribution. |
| Frame rate depends on hardware and browser. | Profile on target devices and consider GPU instancing if required. |

## Read a phrase in Interactive

Tap or click a word on the flower, stem, flying text or close-up. The scene pauses and a ring marks your selection. The panel below the playback controls shows the language and full phrase. Select another location to update it. The caption, counters, quote and editor rows can also be selected. Play or seek to clear the selection.

With keyboard focus on the flower, use arrow keys to move the ring, Shift plus an arrow for fine movement, Enter or Space to select and Escape to clear. The reader announces changes to assistive technology.

The renderer records the oriented bounds of each phrase each frame. The topmost phrase wins where bounds overlap. A near miss within 2 CSS pixels for mouse or 5 for touch selects the closest phrase. Empty areas show “No text here”. This works on whole phrase bounds, including spaces between letters.

