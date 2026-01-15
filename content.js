// Speed Reader - Content Script

// ORP (Optimal Recognition Point) calculation
// Based on research on where the eye naturally lands for fastest word recognition
function getORPIndex(word) {
  const len = word.length;
  if (len <= 1) return 0;
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  if (len <= 13) return 3;
  return 4;
}

// Split word into before/orp/after parts for display
function splitWordByORP(word) {
  const orpIndex = getORPIndex(word);
  return {
    before: word.slice(0, orpIndex),
    orp: word[orpIndex] || '',
    after: word.slice(orpIndex + 1)
  };
}

class SpeedReader {
  constructor(words) {
    this.words = words;
    this.index = 0;
    this.wpm = 300;
    this.isPlaying = false;
    this.intervalId = null;
    this.onUpdate = null;
    this.onComplete = null;
  }

  play() {
    if (this.isPlaying || this.index >= this.words.length) return;
    this.isPlaying = true;
    this.tick();
  }

  tick() {
    if (!this.isPlaying) return;

    if (this.onUpdate) {
      this.onUpdate(this.getCurrentWord(), this.index, this.words.length);
    }

    if (this.index >= this.words.length - 1) {
      this.pause();
      if (this.onComplete) this.onComplete();
      return;
    }

    this.index++;
    const delay = 60000 / this.wpm;
    this.intervalId = setTimeout(() => this.tick(), delay);
  }

  pause() {
    this.isPlaying = false;
    if (this.intervalId) {
      clearTimeout(this.intervalId);
      this.intervalId = null;
    }
  }

  toggle() {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
    return this.isPlaying;
  }

  setWPM(wpm) {
    this.wpm = Math.max(100, Math.min(800, wpm));
    // If playing, restart the interval with new timing
    if (this.isPlaying) {
      this.pause();
      this.play();
    }
  }

  adjustWPM(delta) {
    this.setWPM(this.wpm + delta);
    return this.wpm;
  }

  restart() {
    this.pause();
    this.index = 0;
    if (this.onUpdate) {
      this.onUpdate(this.getCurrentWord(), this.index, this.words.length);
    }
  }

  getCurrentWord() {
    return this.words[this.index] || '';
  }
}

// Text extraction utilities
function extractText() {
  // Priority 1: User selection
  const selection = window.getSelection().toString().trim();
  if (selection.length > 0) {
    return selection;
  }

  // Priority 2: Article tag
  const article = document.querySelector('article');
  if (article) {
    return getTextFromElement(article);
  }

  // Priority 3: Semantic containers
  const semanticSelectors = [
    'main',
    '[role="main"]',
    '[role="article"]',
    '.article-content',
    '.post-content',
    '.entry-content',
    '.article-body',
    '.post-body',
    '.story-body',
    '#article-body',
    '.content-body'
  ];

  for (const selector of semanticSelectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = getTextFromElement(element);
      if (text.length > 100) { // Reasonable minimum for article content
        return text;
      }
    }
  }

  // Priority 4: Largest text block heuristic
  const paragraphs = document.querySelectorAll('p');
  if (paragraphs.length > 3) {
    const texts = Array.from(paragraphs).map(p => p.textContent.trim());
    const combined = texts.join(' ');
    if (combined.length > 200) {
      return combined;
    }
  }

  return null;
}

function getTextFromElement(element) {
  // Clone to avoid modifying the page
  const clone = element.cloneNode(true);

  // Remove script, style, and other non-content elements
  const removeSelectors = ['script', 'style', 'nav', 'aside', 'footer', 'header', '.ad', '.advertisement', '.social-share'];
  removeSelectors.forEach(sel => {
    clone.querySelectorAll(sel).forEach(el => el.remove());
  });

  return clone.textContent
    .replace(/\s+/g, ' ')
    .trim();
}

function textToWords(text) {
  return text
    .split(/\s+/)
    .filter(word => word.length > 0);
}

// Modal UI
let overlay = null;
let reader = null;

function createModal() {
  if (overlay) {
    overlay.remove();
  }

  overlay = document.createElement('div');
  overlay.className = 'speed-reader-overlay';
  overlay.innerHTML = `
    <div class="speed-reader-backdrop"></div>
    <div class="speed-reader-modal">
      <button class="speed-reader-close" title="Close (Esc)">&times;</button>
      <div class="speed-reader-reading-area">
        <div class="speed-reader-guide-line guide-top"></div>
        <div class="speed-reader-word">
          <span class="word-before"></span>
          <span class="word-orp"></span>
          <span class="word-after"></span>
        </div>
        <div class="speed-reader-guide-line guide-bottom"></div>
      </div>
      <div class="speed-reader-info">
        <span class="speed-reader-progress"></span>
        <span class="speed-reader-wpm-indicator"></span>
      </div>
      <div class="speed-reader-controls">
        <button class="speed-reader-btn play-pause" title="Play/Pause (Space)">
          <span class="play-icon">&#9658;</span>
          <span class="pause-icon">&#10074;&#10074;</span>
        </button>
        <div class="speed-reader-slider-group">
          <input type="range" class="wpm-slider" min="100" max="800" value="300" step="25">
          <span class="wpm-display">300 wpm</span>
        </div>
        <button class="speed-reader-btn restart" title="Restart (R)">&#8634;</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  return overlay;
}

function showModal(words) {
  const modal = createModal();

  const wordBeforeEl = modal.querySelector('.word-before');
  const wordOrpEl = modal.querySelector('.word-orp');
  const wordAfterEl = modal.querySelector('.word-after');
  const progressEl = modal.querySelector('.speed-reader-progress');
  const wpmIndicator = modal.querySelector('.speed-reader-wpm-indicator');
  const playPauseBtn = modal.querySelector('.play-pause');
  const wpmSlider = modal.querySelector('.wpm-slider');
  const wpmDisplay = modal.querySelector('.wpm-display');
  const restartBtn = modal.querySelector('.restart');
  const closeBtn = modal.querySelector('.speed-reader-close');
  const backdrop = modal.querySelector('.speed-reader-backdrop');

  // Helper to render word with ORP highlighting
  function renderWord(word) {
    const parts = splitWordByORP(word);
    wordBeforeEl.textContent = parts.before;
    wordOrpEl.textContent = parts.orp;
    wordAfterEl.textContent = parts.after;
  }

  // Helper to update WPM indicator
  function updateWpmIndicator(wpm) {
    wpmIndicator.textContent = `${wpm} wpm`;
  }

  // Load saved WPM
  chrome.storage.local.get(['wpm'], (result) => {
    if (result.wpm) {
      wpmSlider.value = result.wpm;
      wpmDisplay.textContent = `${result.wpm} wpm`;
      updateWpmIndicator(result.wpm);
      if (reader) reader.setWPM(result.wpm);
    } else {
      updateWpmIndicator(300);
    }
  });

  reader = new SpeedReader(words);

  reader.onUpdate = (word, index, total) => {
    renderWord(word);
    progressEl.textContent = `${index + 1} / ${total.toLocaleString()}`;
  };

  reader.onComplete = () => {
    updatePlayPauseState(false);
  };

  // Initial display
  renderWord(reader.getCurrentWord());
  progressEl.textContent = `1 / ${words.length.toLocaleString()}`;

  function updatePlayPauseState(isPlaying) {
    modal.classList.toggle('is-playing', isPlaying);
  }

  // Event listeners
  playPauseBtn.addEventListener('click', () => {
    const isPlaying = reader.toggle();
    updatePlayPauseState(isPlaying);
  });

  wpmSlider.addEventListener('input', (e) => {
    const wpm = parseInt(e.target.value, 10);
    reader.setWPM(wpm);
    wpmDisplay.textContent = `${wpm} wpm`;
    updateWpmIndicator(wpm);
    chrome.storage.local.set({ wpm });
  });

  restartBtn.addEventListener('click', () => {
    reader.restart();
  });

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);

  // Keyboard controls
  function handleKeydown(e) {
    // Don't handle if user is typing in an input
    if (e.target.tagName === 'INPUT') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        const isPlaying = reader.toggle();
        updatePlayPauseState(isPlaying);
        break;
      case 'ArrowRight':
      case 'ArrowUp':
        e.preventDefault();
        const newWpmUp = reader.adjustWPM(25);
        wpmSlider.value = newWpmUp;
        wpmDisplay.textContent = `${newWpmUp} wpm`;
        updateWpmIndicator(newWpmUp);
        chrome.storage.local.set({ wpm: newWpmUp });
        break;
      case 'ArrowLeft':
      case 'ArrowDown':
        e.preventDefault();
        const newWpmDown = reader.adjustWPM(-25);
        wpmSlider.value = newWpmDown;
        wpmDisplay.textContent = `${newWpmDown} wpm`;
        updateWpmIndicator(newWpmDown);
        chrome.storage.local.set({ wpm: newWpmDown });
        break;
      case 'Escape':
        closeModal();
        break;
      case 'KeyR':
        reader.restart();
        break;
    }
  }

  document.addEventListener('keydown', handleKeydown);
  modal._keydownHandler = handleKeydown;

  // Focus trap
  modal.setAttribute('tabindex', '-1');
  modal.focus();
}

function closeModal() {
  if (overlay) {
    if (reader) {
      reader.pause();
      reader = null;
    }
    if (overlay._keydownHandler) {
      document.removeEventListener('keydown', overlay._keydownHandler);
    }
    overlay.remove();
    overlay = null;
  }
}

function startSpeedReader() {
  const text = extractText();

  if (!text) {
    alert('Speed Reader: No text found. Try selecting some text first!');
    return;
  }

  const words = textToWords(text);

  if (words.length === 0) {
    alert('Speed Reader: No words found in the extracted text.');
    return;
  }

  showModal(words);
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'startSpeedReader') {
    startSpeedReader();
    sendResponse({ success: true });
  }
  return true;
});
