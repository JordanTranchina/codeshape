# codeshape

codeshape is a Chrome extension. It shows the text that you select on a web page as if it were formatted code.
It is for readers with ADHD, who can find long paragraphs hard to follow.

The idea and the look come from [codeshape](https://codeshape.vercel.app/) by Josh Oynick ([@oynickj](https://x.com/oynickj)). This extension brings it to any web page. See [Thanks](#thanks).

codeshape is free for all to use, under the [MIT License](LICENSE). If it helps you, you can buy me a coffee:

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/jordantranchina)

![codeshape demo: select text on a page and the side panel shows it as code](docs/demo.gif)

[Watch the demo as a video (MP4)](docs/demo.mp4)

## What it does

- **One idea on each line.** Each sentence starts a new line. Each clause goes on its own line below it, with an indent.
- **Indents show what belongs together.** A clause that starts with "in", "of", "to" and similar words gets one more indent.
- **Lists stay in order.** A heading shows as plain text. Its list items show below it, with one indent and no bullets.
- **Color on the small words that change the meaning.** Connectors (and, but, because) are purple. Negations (not, never, without) are pink. Numbers are orange, names are blue, and quotes are green. Click the (i) button for the color key.
- **Fold a sentence.** Click the arrow next to a line number to hide the rest of that sentence.
- **It follows your selection.** Select new text and the panel changes at once. A short message tells you, with **Turn off** and **Stop notifying** buttons.
- **Select all body text.** One click selects the main text of the page and shows it. codeshape skips menus, headers and footers.
- **Private.** The text stays in your browser. codeshape does not send it to a server.

## Screenshots

| Select a paragraph | Select a heading and its list |
| --- | --- |
| ![A paragraph shown one clause per line](docs/02-paragraph.png) | ![The heading with its items indented below it](docs/03-list.png) |

| Select all body text | Empty panel |
| --- | --- |
| ![The whole article in the panel](docs/04-body.png) | ![The empty panel with the Select all body text button](docs/01-empty.png) |

| Settings (light mode) | Color key |
| --- | --- |
| ![Settings menu with rounded checkboxes](docs/06-light.png) | ![The color key](docs/07-colors.png) |

## Install (developer mode)

1. Download this repository (Code > Download ZIP, then unzip), or clone it.
2. Open `chrome://extensions` in Chrome. (Dia, Edge, Brave and Arc work too, on their own extensions page.)
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `codeshape` folder.
5. Click the codeshape icon in the toolbar, or press **Alt+Shift+C**. The side panel opens on the right.
6. Select text on any page, or click **Select all body text**.

After you change the code, click the reload button on the codeshape card in `chrome://extensions`, then reload the page.

## The controls

| Control | What it does |
| --- | --- |
| Narrow / Normal / Wide | Sets the line width before text wraps (36, 52 or 80 characters). |
| Select all body text (frame icon) | Selects the main text of the page and shows it. It works when following is off too. |
| Colors (colored lines icon) | Turns word colors on or off. |
| A− / % / A+ | Makes the text smaller or larger (70% to 200%). |
| Settings (gear) | Line numbers, indent guides, split long clauses, notify on new selection, dark mode. |
| Follows your selection (switch) | When off, the panel keeps the current text. |
| (i) | Shows the color key. |

codeshape keeps your settings in `chrome.storage.local`.

## How it works

```
web page                      extension
┌──────────────┐  selection  ┌───────────────┐  storage.session  ┌──────────────┐
│ content.js   │ ──────────▶ │ background.js │ ────────────────▶ │ panel.js     │
│ (every page) │   message   │ (service      │   "sel:<tabId>"   │ (side panel) │
└──────────────┘             │  worker)      │                   └──────────────┘
                             └───────────────┘
```

1. **`content.js`** runs on every page. When the selection changes (with a 250 ms wait), it turns the selection into plain text. It keeps the structure: headings become `# text`, list items become `• text` or `1. text`, and paragraphs are split by blank lines. Then it sends the text to the extension.
2. **`background.js`** (the service worker) saves the text in `chrome.storage.session`, one key for each tab. It also makes the toolbar icon open the side panel. When you install or update the extension, it adds `content.js` to tabs that are already open, so you do not have to reload them.
3. **`panel.js`** (the side panel) shows the text for the active tab. When it opens, it reads the live selection from the page with `chrome.scripting`. After that, it updates when the stored text changes or when you change tabs, if following is on.
4. **The formatter** in `panel.js`:
   - splits the text into blocks: headings, list items and paragraphs;
   - splits each paragraph into sentences (it knows that "Dr." does not end a sentence);
   - splits each sentence into clauses at commas, colons and semicolons, and before connector words;
   - gives each clause an indent level;
   - marks each word as a connector, negation, number, name or quote, so that CSS can color it.
5. **Select all body text** runs a small script in the page. It finds the element whose paragraphs hold the most text, widens it to the nearest `<article>` or `<main>`, selects it, and reads it the same way as a normal selection.

### Permissions

| Permission | Why |
| --- | --- |
| `sidePanel` | Shows codeshape in Chrome's right-hand side panel. |
| `storage` | Keeps the selection for each tab, and your settings. |
| `scripting`, `tabs`, host access to all sites | Reads the selection from the page when the panel opens, adds the content script to open tabs, and runs Select all body text. Chrome shows this as "Read and change your data on all websites". |

The panel loads the Inter and JetBrains Mono fonts from Google Fonts. It sends no page text.

## Files

- `manifest.json`: Manifest V3 settings.
- `content.js`: turns the page selection into text and sends it to the extension.
- `background.js`: opens the side panel, stores the selection for each tab, and adds the content script to open tabs.
- `panel.html`, `panel.css`, `panel.js`: the side panel and the formatter. They use the same code as the prototype, so change both together.
- `prototype/index.html`: a clickable prototype in one HTML file, with a sample article. Open it in any browser.
- `test/e2e.js`: an end-to-end test. It loads the extension in Chromium and checks the panel output.
- `docs/`: the screenshots and the demo video.

## Test

The test needs Node.js, Playwright and a Chromium build that can load extensions.

```sh
npm install -g playwright
python3 -m http.server 8765 -d test &
CHROME=/path/to/chromium NODE_PATH=$(npm root -g) node test/e2e.js
```

It opens `test/sample.html`, clicks Select all body text, selects a heading and its list, toggles a setting, and prints the panel lines and any errors.

## Design and prototype

- Design canvas: https://claude.ai/artifact/V4pWSe4pK5v5J7uY6zWS9a
- Clickable prototype: https://claude.ai/artifact/YCeUDYXrWSNXcbq278BMTL

## Thanks

A big thank you to **Josh Oynick** ([@oynickj](https://x.com/oynickj)). Josh made the original [codeshape](https://codeshape.vercel.app/) web app, where you paste in text and read it in code format. This extension is built on that idea and that look. Josh's post: [x.com/oynickj/status/2128269100728074352](https://x.com/oynickj/status/2128269100728074352)

> "paste in blocks of text, read in code format"

Thank you also to **Nate McGrady** ([@natemcgrady](https://x.com/natemcgrady)). Nate's post, which Josh's post quotes, said that reading large paragraphs is hard with ADHD, but reading hundreds of lines of code is easy. That started the idea.

The Settings menu in the extension also credits Josh, with a link to the post.

## Support

codeshape is free. If it helps you, you can support it here:

[![Buy me a coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/jordantranchina)

The same link is at the bottom of the Settings (gear) menu in the extension.

## License

[MIT](LICENSE). Copyright (c) 2026 Jordan Tranchina. You can use, change and share codeshape for free.
