<p align="center">
  <img src="icons/icon128.png" alt="codeshape logo" width="72" height="72">
</p>

<h1 align="center">codeshape</h1>

<p align="center">
  A Chrome side panel extension that formats selected web text like code — one clause per line, indented, with color on key words. Built for readers with ADHD.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/codeshape/poneoeppapjjpkkbclgcjbccldgkddhf">Chrome Web Store</a> ·
  <a href="https://github.com/JordanTranchina/codeshape/releases/latest">GitHub Releases</a> ·
  <a href="docs/DETAILS.md">Controls &amp; architecture</a> ·
  <a href="PRIVACY.md">Privacy</a>
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/codeshape/poneoeppapjjpkkbclgcjbccldgkddhf">
    <img src="https://img.shields.io/badge/Chrome%20Web%20Store-Install-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Install from Chrome Web Store">
  </a>
  <a href="https://buymeacoffee.com/jordantranchina">
    <img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee">
  </a>
</p>

![codeshape demo: select text on a page and the side panel shows it as code](docs/demo.gif)

[Watch the demo as a video (MP4)](docs/demo.mp4)

## Highlights

- **One clause per line** with indents that show structure and folding on any sentence.
- **Color on meaning words**: connectors (purple), negations (pink), numbers (orange), names (blue), and quotes (green).
- **Live selection or one-click body text**: follows your selection automatically, or grabs the whole article while skipping menus and footers.
- **Private by default**: all formatting runs locally in your browser.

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

## Install

**Chrome Web Store (recommended):** Install directly from the [Chrome Web Store](https://chromewebstore.google.com/detail/codeshape/poneoeppapjjpkkbclgcjbccldgkddhf) (works in Chrome, Dia, Edge, Brave, and Arc). Then click the codeshape icon in your toolbar (or press **Alt+Shift+C**) and select text on any page.

**Manual / developer mode:**
1. Download the latest ZIP from [GitHub Releases](https://github.com/JordanTranchina/codeshape/releases/latest) and unzip it (or clone this repo).
2. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and pick the unzipped folder.

See [docs/DETAILS.md](docs/DETAILS.md) for controls, permissions, architecture, and running tests.

## Credits & License

Based on [codeshape](https://codeshape.vercel.app/) by **Josh Oynick** ([@oynickj](https://x.com/oynickj), [original post](https://x.com/oynickj/status/2128269100728074352)), inspired by **Nate McGrady** ([@natemcgrady](https://x.com/natemcgrady)).

[MIT License](LICENSE) — Copyright (c) 2026 Jordan Tranchina.
