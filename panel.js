// codeshape side panel. Same code as prototype/index.html, fed by the content script.
{
const $ = (id) => document.getElementById(id);
const CONN = /^(and|but|or|so|because|although|though|while|which|who|whom|whose|if|when|where|after|before|unless|until|since|including|according|then|yet|than)$/i;
const NEG = /^(not|never|no|none|nothing|nobody|neither|nor|without|\w+n['’]t)$/i;
const NUMW = /^(one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion|half)$/i;
const ABBR = /\b(Dr|Mr|Mrs|Ms|St|Prof|Jr|Sr|vs|etc|e\.g|i\.e)\.$/;

const state = { w: 52, colors: true, pct: 100, follow: true, notify: true, dark: true, nums: true, guides: true, split: true, text: "", folded: new Set() };
chrome.storage.local.get("prefs").then((r) => { Object.assign(state, r.prefs || {}); render(); apply(); });
const save = () => { const { text, folded, ...prefs } = state; chrome.storage.local.set({ prefs }); };

function sentences(t) {
  const parts = t.replace(/\s+/g, " ").trim().split(/(?<=[.!?]["”’)]?)\s+(?=["“(]?[A-Z0-9])/);
  const out = [];
  for (const p of parts) { if (out.length && ABBR.test(out[out.length - 1])) out[out.length - 1] += " " + p; else out.push(p); }
  return out.filter(Boolean);
}
function clauses(s) {
  const out = [];
  let inQ = false;
  const words = s.split(" ");
  let cur = [];
  words.forEach((w, i) => {
    const rest = words.length - i;
    if (state.split && !inQ && i > 0 && cur.length >= 3 && rest >= 3 && CONN.test(w.replace(/[^\w’']/g, ""))) { out.push(cur.join(" ")); cur = []; }
    cur.push(w);
    const qs = (w.match(/["“”]/g) || []).length; if (qs % 2) inQ = !inQ;
    if (!inQ && /[,;:—–]$/.test(w) && rest > 2 && cur.length >= 2) { out.push(cur.join(" ")); cur = []; }
  });
  if (cur.length) out.push(cur.join(" "));
  return out;
}
function tokens(line, first) {
  const out = [];
  const re = /([“"][^”"]*[”"]?)|([A-Za-z0-9’'.%-]+)|([,.;:!?—–()])|(\s+)/g;
  let m, i = 0;
  while ((m = re.exec(line))) {
    const t = m[0];
    let c = "";
    if (m[1]) c = "q";
    else if (m[3]) c = "pu";
    else if (m[2]) {
      const bare = t.replace(/[.]$/, "");
      if (i === 0 && CONN.test(bare)) c = "k";
      else if (NEG.test(bare)) c = "x";
      else if (/^\d[\d,.%]*$/.test(bare) || NUMW.test(bare)) c = "n";
      else if (/^[A-Z][\w’'-]*$/.test(bare) && !(first && i === 0)) c = "p";
      if (/\.$/.test(t) && !/^(Dr|Mr|Mrs|Ms|St|Prof)\.$/.test(t)) { out.push({ t: t.slice(0, -1), c }); out.push({ t: ".", c: "pu" }); i++; continue; }
      i++;
    }
    out.push({ t, c });
  }
  return out;
}
const esc = (s) => s.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function render() {
  const code = $("code"), has = !!state.text.trim();
  code.hidden = !has; $("empty").hidden = has;
  if (!has) { $("time").textContent = ""; return; }
  // Blocks: "# heading", "• item" / "1. item", or a paragraph. A blank line splits paragraphs.
  const blocks = [];
  for (const raw of state.text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    let m;
    if ((m = line.match(/^#\s+(.*)$/))) blocks.push({ type: "h", text: m[1] });
    else if ((m = line.match(/^([•*\-–]|\d+[.)])\s+(.*)$/))) blocks.push({ type: "li", marker: /\d/.test(m[1]) ? m[1] : "•", text: m[2] });
    else blocks.push({ type: "p", text: line });
  }
  let n = 0, html = "", sid = 0, prev = null;
  const blank = () => { html += `<div class="ln"><span class="no">${++n}</span><span class="fd"></span></div>`; };
  for (const b of blocks) {
    if (prev && !(prev.type === "li" && b.type === "li")) blank();
    prev = b;
    if (b.type === "h") {
      html += `<div class="ln"><span class="no">${++n}</span><span class="fd"></span><span class="txt"><span class="pu"># </span><span class="hd">${esc(b.text)}</span></span></div>`;
      continue;
    }
    const marker = b.type === "li" ? `<span class="bul">${esc(b.marker)}</span> ` : "";
    sentences(b.text).forEach((s, si) => {
      const cl = clauses(s), id = sid++, folded = state.folded.has(id);
      cl.forEach((c, ci) => {
        if (folded && ci > 0) return;
        const lead = marker && si === 0 && ci === 0;
        const prep = ci > 1 && /^(in|of|to|for|from|with|by|on|at)\b/i.test(c);
        const ind = marker ? (lead ? 0 : 1 + (prep ? 1 : 0)) : (ci === 0 ? 0 : (prep ? 2 : 1));
        const fold = ci === 0 && cl.length > 1 ? `<button class="fd" data-s="${id}" aria-expanded="${!folded}" aria-label="${folded ? "Show" : "Hide"} the rest of this sentence"><span>⌄</span></button>` : `<span class="fd"></span>`;
        const toks = tokens(c, ci === 0).map((k) => k.c ? `<span class="${k.c}">${esc(k.t)}</span>` : esc(k.t)).join("");
        html += `<div class="ln" data-s="${id}"><span class="no">${++n}</span>${fold}${'<span class="ind"></span>'.repeat(ind)}<span class="txt">${lead ? marker : ""}${toks}${folded ? `<span class="fold">… ${cl.length - 1} more</span>` : ""}</span></div>`;
      });
    });
  }
  code.innerHTML = html;
  const words = state.text.trim().split(/\s+/).length, m = Math.round(words / 230);
  $("time").textContent = "Reading time: " + (m < 1 ? "<1 min" : m === 1 ? "1 min" : m + " mins");
}
function apply() {
  const r = document.documentElement.style;
  r.setProperty("--wch", state.w); r.setProperty("--size", (13 * state.pct / 100) + "px");
  document.querySelectorAll("[data-w]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.w === state.w)));
  $("colors").setAttribute("aria-pressed", String(state.colors));
  $("code").classList.toggle("colors", state.colors);
  $("code").classList.toggle("noguides", !state.guides);
  $("pct").textContent = state.pct + "%";
  $("smaller").disabled = state.pct <= 70; $("larger").disabled = state.pct >= 200;
  $("follow").setAttribute("aria-checked", String(state.follow));
  $("followLabel").textContent = state.follow ? "Follows your selection" : "Paused: keeps this text";
  $("optNums").checked = state.nums; $("optGuides").checked = state.guides; $("optSplit").checked = state.split; $("optNotify").checked = state.notify; $("optDark").checked = state.dark;
  $("side").classList.toggle("light", !state.dark);
  document.querySelectorAll(".no").forEach((e) => (e.style.display = state.nums ? "" : "none"));
  save();
}
let toastT = 0;
const hideToast = () => $("toast").classList.remove("on");
function toast() {
  if (!state.notify) return;
  $("toast").classList.add("on"); clearTimeout(toastT); toastT = setTimeout(hideToast, 4000);
}
$("toast").addEventListener("mouseenter", () => clearTimeout(toastT));
$("toast").addEventListener("mouseleave", () => { toastT = setTimeout(hideToast, 1500); });
$("toastOff").onclick = () => { state.follow = false; hideToast(); apply(); };
$("toastQuiet").onclick = () => { state.notify = false; hideToast(); apply(); };

// New text arrives from the content script through chrome.storage.session.
function showText(text, fromNewSelection) {
  text = (text || "").trim();
  if (text === state.text) return;
  const first = !state.text;
  state.text = text; state.folded = new Set(); render(); apply();
  $("code").scrollTop = 0;
  if (fromNewSelection && !first && text) toast();
}
let tabId = null;
const key = () => "sel:" + tabId;
async function readLiveSelection(id) {
  try {
    const [res] = await chrome.scripting.executeScript({ target: { tabId: id }, func: (sel = getSelection()) => {
  if (!sel || !sel.rangeCount || sel.isCollapsed) return "";
  const BLOCK = /^(P|DIV|SECTION|ARTICLE|BLOCKQUOTE|PRE|TABLE|TR|UL|OL|FIGURE|FIGCAPTION|HEADER|FOOTER|MAIN|ASIDE|NAV|DL|DT|DD)$/;
  const walk = (node) => {
    if (node.nodeType === 3) return node.nodeValue.replace(/\s+/g, " ");
    if (node.nodeType !== 1 && node.nodeType !== 11) return "";
    const tag = node.nodeName;
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG)$/.test(tag)) return "";
    let inner = "";
    for (const c of node.childNodes) inner += walk(c);
    if (tag === "BR") return "\n";
    if (/^H[1-6]$/.test(tag)) return "\n\n# " + inner.trim() + "\n\n";
    if (tag === "LI") {
      const ol = node.parentNode && node.parentNode.nodeName === "OL";
      const i = ol ? [...node.parentNode.children].indexOf(node) + 1 : 0;
      return "\n" + (ol ? i + ". " : "• ") + inner.trim() + "\n";
    }
    if (BLOCK.test(tag)) return "\n\n" + inner + "\n\n";
    return inner;
  };
  let out = "";
  for (let i = 0; i < sel.rangeCount; i++) out += walk(sel.getRangeAt(i).cloneContents());
  out = out.replace(/[ \t]*\n[ \t]*/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return out || String(sel).trim();
} });
    return res && res.result;
  } catch (e) { return ""; } // chrome:// pages and the Web Store block scripts
}
async function loadTab(id) {
  tabId = id;
  const live = await readLiveSelection(id);
  if (live) { chrome.storage.session.set({ [key()]: live }); showText(live, false); return; }
  const got = await chrome.storage.session.get(key());
  showText(got[key()], false);
}
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "session" || !state.follow || !changes[key()]) return;
  showText(changes[key()].newValue, true);
});
chrome.tabs.onActivated.addListener(({ tabId: id }) => { if (state.follow) loadTab(id); });
chrome.tabs.query({ active: true, currentWindow: true }).then(([t]) => t && loadTab(t.id));

$("code").addEventListener("click", (e) => {
  const b = e.target.closest("button.fd"); if (!b) return;
  const id = +b.dataset.s; state.folded.has(id) ? state.folded.delete(id) : state.folded.add(id);
  render(); apply();
});
$("code").addEventListener("mouseover", (e) => {
  const ln = e.target.closest(".ln[data-s]");
  document.querySelectorAll(".ln.hl").forEach((x) => x.classList.remove("hl"));
  if (ln) document.querySelectorAll(`.ln[data-s="${ln.dataset.s}"]`).forEach((x) => x.classList.add("hl"));
});
$("code").addEventListener("mouseleave", () => document.querySelectorAll(".ln.hl").forEach((x) => x.classList.remove("hl")));

document.querySelectorAll("[data-w]").forEach((b) => b.addEventListener("click", () => { state.w = +b.dataset.w; apply(); }));
$("colors").onclick = () => { state.colors = !state.colors; apply(); };
$("smaller").onclick = () => { state.pct = Math.max(70, state.pct - 10); apply(); };
$("larger").onclick = () => { state.pct = Math.min(200, state.pct + 10); apply(); };
$("follow").onclick = () => { state.follow = !state.follow; apply(); };
const pops = { info: "legend", settingsBtn: "settings" };
function closePops(except) { for (const [b, p] of Object.entries(pops)) if (b !== except) { $(p).hidden = true; $(b).setAttribute("aria-expanded", "false"); } }
for (const [b, p] of Object.entries(pops)) $(b).addEventListener("click", (e) => { e.stopPropagation(); closePops(b); const open = $(p).hidden; $(p).hidden = !open; $(b).setAttribute("aria-expanded", String(open)); });
document.addEventListener("click", (e) => { if (!e.target.closest(".pop")) closePops(); });
$("side").addEventListener("keydown", (e) => { if (e.key === "Escape") closePops(); });
$("optNums").onchange = (e) => { state.nums = e.target.checked; render(); apply(); };
$("optGuides").onchange = (e) => { state.guides = e.target.checked; apply(); };
$("optDark").onchange = (e) => { state.dark = e.target.checked; apply(); };
$("optNotify").onchange = (e) => { state.notify = e.target.checked; apply(); };
$("optSplit").onchange = (e) => { state.split = e.target.checked; render(); apply(); };

render(); apply();
}
