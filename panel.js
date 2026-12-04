const out = document.getElementById("out");
const prefs = { width: 60, size: 14, colors: true, follow: true };

async function activeTabId() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab && tab.id;
}

function show(text) {
  const has = Boolean(text && text.trim());
  out.hidden = !has;
  document.getElementById("empty").hidden = has;
  if (has) render(text);
}

function render(text) {
  out.textContent = "";
  const paras = codeshape.format(text);
  let n = 0, sentenceCount = 0;
  paras.forEach((lines, pi) => {
    if (pi > 0) addLine(++n, 0, []);
    lines.forEach((l, li) => {
      if (l.indent === 0) sentenceCount++;
      addLine(++n, l.indent, codeshape.tokens(l.text, l.indent === 0));
    });
  });
  const words = text.trim().split(/\s+/).length;
  document.getElementById("stats").textContent =
    readingTime(words);
}

function readingTime(words) {
  const m = Math.round(words / 230);
  return "Reading time: " + (m < 1 ? "<1 min" : m === 1 ? "1 min" : m + " mins");
}

function addLine(n, indent, toks) {
  const row = document.createElement("div");
  row.className = "ln";
  const no = document.createElement("span");
  no.className = "no"; no.textContent = n;
  const txt = document.createElement("span");
  txt.className = "txt";
  for (let i = 0; i < indent; i++) txt.append(Object.assign(document.createElement("span"), { className: "ind" }));
  for (const { t, c } of toks) txt.append(Object.assign(document.createElement("span"), { className: c, textContent: t }));
  row.append(no, txt);
  out.append(row);
}

function applyPrefs() {
  document.documentElement.style.setProperty("--width", prefs.width);
  document.documentElement.style.setProperty("--size", prefs.size + "px");
  out.classList.toggle("colors", prefs.colors);
  document.getElementById("colors").setAttribute("aria-pressed", prefs.colors);
  document.getElementById("follow").setAttribute("aria-checked", String(prefs.follow));
  document.getElementById("followLabel").textContent = prefs.follow ? "Follows your selection" : "Paused: keeps this text";
  document.querySelectorAll("[data-width]").forEach((b) =>
    b.setAttribute("aria-pressed", String(Number(b.dataset.width) === prefs.width)));
  chrome.storage.local.set({ prefs });
}

document.querySelectorAll("[data-width]").forEach((b) =>
  b.addEventListener("click", () => { prefs.width = Number(b.dataset.width); applyPrefs(); }));
document.getElementById("colors").onclick = () => { prefs.colors = !prefs.colors; applyPrefs(); };
document.getElementById("smaller").onclick = () => { prefs.size = Math.max(11, prefs.size - 1); applyPrefs(); };
document.getElementById("larger").onclick = () => { prefs.size = Math.min(22, prefs.size + 1); applyPrefs(); };

document.getElementById("follow").onclick = () => { prefs.follow = !prefs.follow; applyPrefs(); };
document.getElementById("info").onclick = (e) => {
  const legend = document.getElementById("legend");
  legend.hidden = !legend.hidden;
  e.currentTarget.setAttribute("aria-expanded", String(!legend.hidden));
};

(async () => {
  const saved = (await chrome.storage.local.get("prefs")).prefs;
  Object.assign(prefs, saved || {});
  applyPrefs();
  let tabId = await activeTabId();
  const key = () => "sel:" + tabId;
  show((await chrome.storage.session.get(key()))[key()]);

  // Live updates: a new selection in the current tab.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (prefs.follow && area === "session" && changes[key()]) show(changes[key()].newValue);
  });
  // The user switched tabs: show that tab's last selection.
  chrome.tabs.onActivated.addListener(async ({ tabId: id }) => {
    tabId = id;
    if (!prefs.follow) return;
    show((await chrome.storage.session.get(key()))[key()]);
  });
})();
