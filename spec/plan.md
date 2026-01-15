# Speed Reader Chrome Extension - Enhancement Plan

A Chrome extension for RSVP (Rapid Serial Visual Presentation) speed reading with a focus on optimal recognition point highlighting.

## Inspiration

Based on the "Focus Reader" app design, which implements scientifically-backed speed reading techniques:
- ORP (Optimal Recognition Point) highlighting
- Fixed focal point positioning
- Minimal distraction-free reading mode

### Design Reference (from Focus Reader)

**Color Palette:**
| Element | Value | Notes |
|---------|-------|-------|
| Background (reading) | `#000000` | Pure black during active reading |
| Background (controls) | `#1a1a1a` | Charcoal for UI elements |
| ORP highlight | `#e74c3c` | Warm coral/salmon red, not harsh |
| Primary text | `#ffffff` | Pure white for word display |
| Secondary text | `#666666` | Muted gray for WPM indicator |
| Guide lines | `#333333` | Very subtle dark gray |

**Typography:**
- Serif font family (Georgia, Times New Roman, or similar)
- Large word display (~6-8rem for the main word)
- Letters have distinct shapes at high speed with serifs

**Layout:**
- Modal takes up **80% of viewport** (both width and height)
- Word display centered vertically and horizontally
- Vertical guide lines extend from top/bottom edges toward the word
- WPM indicator: small, muted, bottom-right corner

**Reading Mode Aesthetic:**
- Extremely minimal during playback
- Only visible: word + guide lines + tiny WPM
- Controls hidden while playing (reappear on pause/hover)
- Pure black background creates focus tunnel effect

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
- The ORP letter position is FIXED - words slide left/right to align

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
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 6rem;
}
.word-before {
  text-align: right;
  flex: 1;
  color: #ffffff;
}
.word-orp {
  color: #e74c3c; /* Coral red */
  flex-shrink: 0;
}
.word-after {
  text-align: left;
  flex: 1;
  color: #ffffff;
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

### 3.1 Modal Size & Layout
The modal should dominate the viewport during reading:

```css
.speed-reader-modal {
  width: 80vw;
  height: 80vh;
  /* Centered via flexbox on overlay */
}
```

- **80% width and height** - reading is the main focus
- Pure black background (`#000000`) during playback
- Backdrop blur on the remaining 20% visible page

### 3.2 Minimal Reading Mode
When playback starts, hide controls and show only:
- The word with ORP highlight
- Vertical guide lines
- WPM indicator (bottom-right corner, small `#666666` text)

**Control visibility:**
- Hidden while playing
- Reappear on pause
- Reappear on mouse movement (fade out after 2s idle)
- Always visible when hovering near bottom of modal

### 3.3 Typography
Per design reference:
- Serif font: `Georgia, 'Times New Roman', serif`
- Word size: `6rem` (adjust based on word length if needed)
- Pure white (`#ffffff`) on pure black (`#000000`)
- ORP letter in coral red (`#e74c3c`)

### 3.4 Progress Display
- Muted text showing: `42 / 1,337` (current word / total)
- Position: near WPM indicator or top corner
- Color: `#666666` (same as WPM, very subtle)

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
