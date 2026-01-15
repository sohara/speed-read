// Speed Reader - Background Service Worker

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'speed-read-selection',
    title: 'Speed Read',
    contexts: ['selection']
  });

  chrome.contextMenus.create({
    id: 'speed-read-page',
    title: 'Speed Read This Page',
    contexts: ['page']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'speed-read-selection' || info.menuItemId === 'speed-read-page') {
    sendStartMessage(tab.id);
  }
});

// Handle keyboard command
chrome.commands.onCommand.addListener((command, tab) => {
  if (command === 'start-speed-reader') {
    sendStartMessage(tab.id);
  }
});

// Handle extension icon click (when no popup or as fallback)
chrome.action.onClicked.addListener((tab) => {
  sendStartMessage(tab.id);
});

function sendStartMessage(tabId) {
  chrome.tabs.sendMessage(tabId, { action: 'startSpeedReader' }).catch((err) => {
    // Content script might not be loaded yet on some pages
    console.log('Could not send message to tab:', err.message);
  });
}
