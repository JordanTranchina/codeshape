// Send the page selection to codeshape each time it changes.
// The text goes only to this extension, never to a server.
(() => {
  if (window.__codeshapeLoaded) return; // injected twice (manifest + reinstall)
  window.__codeshapeLoaded = true;
  function selectionToText(sel) {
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
  }
  let last = "";
  let timer = 0;
  const onChange = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      // After the extension is reloaded, an old copy of this script stays in
      // open pages, and chrome.runtime is gone. Stop that copy quietly.
      if (!globalThis.chrome || !chrome.runtime || !chrome.runtime.id) {
        document.removeEventListener("selectionchange", onChange);
        return;
      }
      const text = selectionToText(window.getSelection());
      if (!text || text === last) return; // keep the last text when the user clicks away
      last = text;
      try {
        chrome.runtime.sendMessage({ type: "codeshape:selection", text }).catch(() => {});
      } catch (e) {
        // The extension was reloaded: this old copy can no longer talk to it.
        document.removeEventListener("selectionchange", onChange);
      }
    }, 250);
  };
  document.addEventListener("selectionchange", onChange);
})();
