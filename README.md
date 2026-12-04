# codeshape

A Chrome extension that shows the text you select as if it were formatted code.
It is for readers with ADHD who find long paragraphs hard to follow.

- One sentence starts each block. Clauses go on their own lines, indented.
- Connector words (and, but, because) are purple. Negations (not, never) are pink.
- Numbers are orange, names are blue, quotes are green.
- Everything runs in your browser. No text is sent anywhere.

## Install (developer mode)

1. Open `chrome://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select this folder.
4. Click the codeshape icon (or press Alt+Shift+C). A side panel opens on the right.
5. Select text on any page. The panel shows it as code, and it changes each time you select new text.

## Files

- `manifest.json`: Manifest V3 config with a side panel. A content script runs on all pages so the panel can follow each new selection. Chrome shows this as "Read your data on all websites".
- `content.js`: sends the page selection to the extension when it changes.
- `background.js`: opens the side panel on icon click and keeps the last selection per tab.
- `formatter.js`: pure functions that split prose into lines and tokens.
- `panel.html`, `panel.css`, `panel.js`: the side panel UI.

## Design and prototype

- Design canvas: https://claude.ai/artifact/V4pWSe4pK5v5J7uY6zWS9a
- Clickable prototype: `prototype/index.html` (open it in a browser), also at https://claude.ai/artifact/YCeUDYXrWSNXcbq278BMTL
