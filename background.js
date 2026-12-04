// Open the side panel when the user clicks the toolbar icon.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

// Keep the latest selection per tab, so the panel can show it when it opens.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type !== "codeshape:selection" || !sender.tab) return;
  chrome.storage.session.set({ ["sel:" + sender.tab.id]: msg.text });
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove("sel:" + tabId));
