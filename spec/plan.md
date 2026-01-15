# Speed Reader Chrome Extension - Enhancement Plan

A Chrome extension for RSVP (Rapid Serial Visual Presentation) speed reading with a focus on optimal recognition point highlighting.

## Inspiration

Based on the "Focus Reader" app design, which implements scientifically-backed speed reading techniques:
- ORP (Optimal Recognition Point) highlighting
- Fixed focal point positioning
- Minimal distraction-free reading mode

## Current Implementation (v1.0)

### Completed Features
- [x] Chrome extension scaffolding (manifest v3)
- [x] Smart text extraction (article detection, semantic containers, user selection)
- [x] Modal overlay with backdrop blur
- [x] SpeedReader playback engine (play/pause, WPM control)
- [x] Basic controls (play/pause button, WPM slider 100-800, restart)
- [x] Keyboard shortcuts (Space, arrows, Escape, R)
- [x] Context menu integration ("Speed Read" on selection)
- [x] Settings persistence (WPM saved to chrome.storage)
- [x] Dark theme UI

---

## Phase 2: ORP Enhancement

### 2.1 Optimal Recognition Point (ORP) Calculation
The red letter positioning follows research on where the eye naturally lands for fastest word recognition.

**Algorithm:**
| Word Length | ORP Position | Example |
|-------------|--------------|---------|
| 1 letter    | 1            | "I" → **I** |
| 2-3 letters | 1            | "the" → **t**he |
| 4-5 letters | 2            | "word" → w**o**rd |
| 6-9 letters | 3            | "strange" → st**r**ange |
| 10-13 letters | 4          | "automated" → aut**o**mated |
| 14+ letters | 5            | "internationally" → inte**r**nationally |

**Implementation:**
```javascript
function getORPIndex(word) {
  const len = word.length;
  if (len <= 1) return 0;
  if (len <= 3) return 0;
  if (len <= 5) return 1;
  if (len <= 9) return 2;
  if (len <= 13) return 3;
  return 4;
}
```

### 2.2 Fixed Focal Point Display
Position words so the ORP letter is always at the exact same screen location.

**Approach:**
- Split word into three parts: `before | ORP | after`
- Use CSS flexbox with fixed-width center area
- `before` right-aligned, `ORP` centered, `after` left-aligned

**HTML Structure:**
```html
<div class="word-display">
  <span class="word-before">st</span>
  <span class="word-orp">r</span>
  <span class="word-after">ange</span>
</div>
```

**CSS:**
```css
.word-display {
  display: flex;
  justify-content: center;
  align-items: center;
}
.word-before {
  text-align: right;
  min-width: 200px;
}
.word-orp {
  color: #e74c3c; /* Red */
  width: 40px;
  text-align: center;
}
.word-after {
  text-align: left;
  min-width: 200px;
}
```

### 2.3 Vertical Guide Lines
Subtle lines above and below the focal point to anchor the eye.

**Design:**
- Thin vertical lines (1px, semi-transparent gray)
- Extend from top of reading area to above the word
- Same from below the word to bottom of reading area
- Aligned with the center of the ORP letter

---

## Phase 3: UI Polish

### 3.1 Minimal Reading Mode
When playback starts, hide controls and show only:
- The word with ORP highlight
- WPM indicator (bottom-right corner, small and muted)
- Guide lines

Controls reappear on:
- Pause
- Mouse movement (after 2s idle, fade out again)
- Hover near bottom of modal

### 3.2 Typography
- Switch to serif font (Georgia, or similar) for better letter distinction
- Larger word display (~6-8rem)
- Higher contrast (pure white on pure black during reading)

### 3.3 Progress Display
- Word count and percentage: "Word 42 of 1,337 (3%)"
- Optional: thin progress bar at bottom edge

---

## Phase 4: Additional Features (Future)

### 4.1 Font Size Control
- Slider or +/- buttons to adjust word size
- Persist preference

### 4.2 Chunk Mode
- Display 2-3 words at a time instead of single words
- Better for lower WPM settings

### 4.3 Theme Options
- Dark (default)
- Light
- Match system preference

### 4.4 Full-Screen Mode
- True browser full-screen (F11-style)
- Even more minimal UI

### 4.5 Statistics
- Track words read, time spent
- Show after completing a reading session

---

## Architecture

```
speed-read/
├── manifest.json
├── background.js          # Context menu, commands
├── content.js             # Text extraction, modal, SpeedReader engine
├── content.css            # Modal styles, ORP display
├── popup.html             # Extension popup
├── popup.js
├── icons/
├── spec/
│   └── plan.md            # This file
└── docs/
    └── DEVELOPMENT.md     # Dev log
```

---

## References

- [Spritz](https://spritz.com/) - Original RSVP speed reading technology
- [ORP Research](https://en.wikipedia.org/wiki/Optimal_recognition_point) - Eye tracking studies
- Focus Reader app (inspiration from X post)
