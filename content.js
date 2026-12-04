// Send the page selection to codeshape each time it changes.
// The text goes only to this extension, never to a server.
let last = "";
let timer = 0;
document.addEventListener("selectionchange", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    const text = String(window.getSelection() || "").trim();
    if (!text || text === last) return; // keep the last text when the user clicks away
    last = text;
    chrome.runtime.sendMessage({ type: "codeshape:selection", text }).catch(() => {});
  }, 250);
});
