// Open the side panel when the user clicks the toolbar icon.
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(console.error);

// Keep the latest selection per tab, so the panel can show it when it opens.
chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type !== "codeshape:selection" || !sender.tab) return;
  chrome.storage.session.set({ ["sel:" + sender.tab.id]: msg.text });
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove("sel:" + tabId));

// Chrome adds content scripts only to pages loaded after install or reload.
// Add the script to tabs that are already open, so they work without a refresh.
async function injectIntoOpenTabs() {
  const tabs = await chrome.tabs.query({ url: ["http://*/*", "https://*/*", "file://*/*"] });
  for (const tab of tabs) {
    chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] }).catch(() => {});
  }
}
chrome.runtime.onInstalled.addListener(injectIntoOpenTabs);
chrome.runtime.onStartup.addListener(injectIntoOpenTabs);
