// Speed Reader - Popup Script

document.getElementById('start').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  if (tab) {
    chrome.tabs.sendMessage(tab.id, { action: 'startSpeedReader' }).then(() => {
      window.close();
    }).catch((err) => {
      console.error('Error:', err);
      // Try to inject the content script manually if not loaded
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      }).then(() => {
        chrome.scripting.insertCSS({
          target: { tabId: tab.id },
          files: ['content.css']
        }).then(() => {
          chrome.tabs.sendMessage(tab.id, { action: 'startSpeedReader' });
          window.close();
        });
      }).catch((injectErr) => {
        alert('Cannot run on this page. Try a regular website.');
      });
    });
  }
});
