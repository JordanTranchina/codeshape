# codeshape Details

This file covers controls, architecture, permissions, repository layout, and testing.

## Controls

| Control | Function |
| --- | --- |
| Narrow / Normal / Wide | Sets the line width before text wraps (36, 52, or 80 characters). |
| Select all body text (frame icon) | Selects the main text of the page and shows it, even when following is off. |
| Colors (colored lines icon) | Turns word colors on or off. |
| A− / % / A+ | Changes text size from 70% to 200%. |
| Settings (gear) | Toggles line numbers, indent guides, split long clauses, notify on new selection, and dark mode. |
| Follows your selection (switch) | When off, keeps the current text in the panel. |
| (i) | Shows the color key. |

Settings are saved in `chrome.storage.local`.

## How It Works

```text
web page                      extension
┌──────────────┐  selection  ┌───────────────┐  storage.session  ┌──────────────┐
│ content.js   │ ──────────▶ │ background.js │ ────────────────▶ │ panel.js     │
│ (every page) │   message   │ (service      │   "sel:<tabId>"   │ (side panel) │
└──────────────┘             │  worker)      │                   └──────────────┘
                             └───────────────┘
```

1. **`content.js`** runs on every page. When the selection changes (after a 250 ms pause), it converts the selection into plain text while preserving headings (`# text`), list items (`• text` / `1. text`), and paragraph breaks, then sends it to the extension.
2. **`background.js`** stores the latest selection per tab in `chrome.storage.session`, opens the side panel on icon click, and injects `content.js` into open tabs on install or update.
3. **`panel.js`** renders the active tab's text in the side panel. It splits blocks into headings, list items, and paragraphs; splits paragraphs into sentences and clauses; computes indent levels; and tags connectors, negations, numbers, names, and quotes for CSS styling.
4. **Select all body text** injects a small script into the active page, finds the main `<article>` or `<main>` container (or the element with the most paragraph text), selects it, and formats it in the panel.

## Permissions

| Permission | Purpose |
| --- | --- |
| `sidePanel` | Displays codeshape in the browser side panel. |
| `storage` | Saves per-tab selections and user settings locally. |
| `scripting`, `tabs`, `<all_urls>` | Reads the active selection when the panel opens, injects `content.js` into open tabs on install, and runs Select all body text. |

All text stays in your browser. The panel loads the Inter and JetBrains Mono fonts from Google Fonts and sends no page text to any server.

## Files

- `manifest.json`: Chrome Manifest V3 configuration.
- `icons/`: SVG source and 16, 32, 48, and 128 px PNG icons.
- `content.js`: Reads page selections and sends them to the extension.
- `background.js`: Service worker for the side panel and per-tab storage.
- `panel.html`, `panel.css`, `panel.js`: Side panel UI and text formatter.
- `prototype/index.html`: Standalone clickable prototype (kept in sync with `panel.*`).
- `test/e2e.js`: End-to-end Chromium test.
- `docs/`: Screenshots, demo video, and documentation.
- `.github/workflows/release.yml`: Auto-builds and publishes a GitHub Release ZIP on every commit to `main`.

## Development and Testing

After editing the code, click the reload button on the codeshape card in `chrome://extensions`, then reload the target tab.

To run the end-to-end test (requires Node.js, Playwright, and a Chromium build that supports extensions):

```sh
npm install -g playwright
python3 -m http.server 8765 -d test &
CHROME=/path/to/chromium NODE_PATH=$(npm root -g) node test/e2e.js
```

The test opens `test/sample.html`, clicks **Select all body text**, selects a heading and list, toggles a setting, and prints the panel lines and any errors.
