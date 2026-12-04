// Send the page selection to codeshape each time it changes.
// The text goes only to this extension, never to a server.
(() => {
  if (window.__codeshapeLoaded) return; // injected twice (manifest + reinstall)
  window.__codeshapeLoaded = true;
  let last = "";
  let timer = 0;
  const onChange = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const text = String(window.getSelection() || "").trim();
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
