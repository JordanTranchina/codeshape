# Chrome Web Store Listing — codeshape

> Last Updated: 2026-12-14
> Store URL: https://chromewebstore.google.com/detail/codeshape/poneoeppapjjpkkbclgcjbccldgkddhf
> Extension ID: `poneoeppapjjpkkbclgcjbccldgkddhf`

## First-Time Publishing Steps (Chrome Developer Account)

1. Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) and sign in with your Google account.
2. Pay the one-time **$5 USD** developer registration fee and verify your contact email on the **Account** tab.
3. Click **New Item** and upload the latest `codeshape-v*.zip` from [GitHub Releases](https://github.com/JordanTranchina/codeshape/releases/latest) (it already excludes `docs/`, `test/`, `prototype/`, `.git/`, and `CHROMEWEBSTORE.md`).
4. Copy and paste the fields below into **Store listing**, **Privacy**, and **Distribution**, upload the 128×128 icon and screenshots, and click **Submit for review**.

---

## Store Listing

**Extension Name**
codeshape

**Short Description** (97 / 132 chars)
Read selected web text like formatted code: one clause per line, indents, and colored key words.

**Detailed Description**
codeshape turns dense web paragraphs into clean, scannable lines in your browser side panel — built for readers with ADHD who find formatted code easier to follow than walls of text.

Key features:
One clause per line with visual indentation that shows how ideas belong together
Sentence folding so you can collapse and focus on one thought at a time
Color highlighting on words that steer meaning: connectors (and, but, because), negations (not, never, without), numbers, names, and quotes
Live selection following that updates the panel as you highlight text, with a switch to pause any time
One-click "Select all body text" that grabs the main article while skipping menus, headers, and footers
Adjustable line width (Narrow, Normal, Wide), text size (70% to 200%), line numbers, indent guides, and Dark / Light mode

How to use:
1. Click the codeshape icon in your toolbar (or press Alt+Shift+C) to open the side panel.
2. Highlight any paragraph or list on a web page — it appears in the panel right away.
3. Or click "Select all body text" to read the whole article in code format.

Privacy:
All text formatting happens locally inside your browser. codeshape never sends your page text or browsing history to any server.

Credits & support:
Free and open source under the MIT License. Based on codeshape by Josh Oynick. Questions or bug reports: https://github.com/JordanTranchina/codeshape/issues

**Category**
Accessibility

**Single Purpose**
Format text selected on web pages like indented, color-coded source code inside the Chrome side panel to make long paragraphs easier to read.

**Primary Language**
English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
| --- | --- | --- | --- |
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 PNG | ✅ Ready | `docs/02-paragraph.png` |
| Screenshot 2 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `docs/03-list.png` |
| Screenshot 3 [RECOMMENDED] | 1280×800 PNG | ✅ Ready | `docs/04-body.png` |
| Screenshot 4 | 1280×800 PNG | ✅ Ready | `docs/06-light.png` |
| Screenshot 5 | 1280×800 PNG | ✅ Ready | `docs/07-colors.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 PNG | ⬜ Optional | — |
| Marquee Promo Tile | 1400×560 PNG | ⬜ Optional | — |

---

## Permissions Justification

| Permission | Type | Justification |
| --- | --- | --- |
| `sidePanel` | permissions | Displays the formatted reading view in Chrome's side panel alongside the active web page. |
| `storage` | permissions | Stores user display preferences locally (dark mode, text size, line width, colors, guides) and temporarily holds the active tab's selected text in session storage so the side panel stays in sync as you switch tabs. |
| `scripting` | permissions | Reads the user's current text selection when the side panel opens, injects the selection listener into already-open tabs after install or update, and runs the user-triggered "Select all body text" action on the active tab. |
| `tabs` | permissions | Identifies the active tab so the side panel displays the selection belonging to the tab the user is currently reading and updates when switching tabs. |
| `<all_urls>` | host_permissions | Users read articles and documents across arbitrary websites. Host access is required so the extension can read selected text and run "Select all body text" from the side panel on any page the user visits, because `activeTab` is not granted on clicks inside a side panel. |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

- Website content is read only locally in the browser to render it in the side panel and is never transmitted off-device or stored remotely.

### Data Use Certification

- [x] I do not sell or transfer user data to third parties, outside of the approved use cases
- [x] I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- [x] I do not use or transfer user data to determine creditworthiness or for lending purposes

---

## Privacy Policy

**Privacy Policy URL**
`https://github.com/JordanTranchina/codeshape/blob/main/PRIVACY.md`

---

## Distribution

- **Visibility:** Public
- **Regions:** All regions

## Developer Info

- **Publisher Name:** Jordan Tranchina
- **Contact Email:** *(enter your email in the Chrome Developer Dashboard)*
- **Support URL:** `https://github.com/JordanTranchina/codeshape/issues`
- **Homepage URL:** `https://github.com/JordanTranchina/codeshape`

---

## Version History

| Version | Date | Changes | Status |
| --- | --- | --- | --- |
| 1.0 | 2026-12-04 | Added extension logo/icons, auto-release packaging, and Chrome Web Store listing metadata. | Published |
