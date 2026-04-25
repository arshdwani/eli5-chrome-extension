// Create the context menu when the extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "eli5-explain",
    title: "Explain Simply",
    contexts: ["selection"]
  });
});

// Listen for clicks on the context menu
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "eli5-explain" && info.selectionText) {
    // Save the highlighted text to local storage
    chrome.storage.local.set({ pendingText: info.selectionText }, () => {
      // Attempt to programmatically open the popup (Chrome 118+)
      if (chrome.action && chrome.action.openPopup) {
        chrome.action.openPopup().catch(() => {
          fallbackNotification(tab.id);
        });
      } else {
        fallbackNotification(tab.id);
      }
    });
  }
});

// Fallback if the browser doesn't support opening the popup programmatically
function fallbackNotification(tabId) {
  chrome.scripting.executeScript({
    target: { tabId: tabId },
    func: () => {
      alert("Text captured! Click the ELI5 extension icon in your toolbar to see the explanation.");
    }
  });
}