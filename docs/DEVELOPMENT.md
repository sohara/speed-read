# Development Log

Running log of development sessions, decisions, and progress.

---

## 2026-01-14: Project Setup & v1.0

### Inspiration
Saw a viral post on X/Twitter about "Focus Reader" - an RSVP speed reading app that highlights a specific letter in red and centers it as a fixed focal point. The poster claimed "i never want to read any other way again" - 1.7M views, 55K likes.

### Initial Implementation
Built a Chrome extension with core speed reading functionality:

**Files Created:**
```
speed-read/
├── manifest.json          # Chrome extension manifest v3
├── background.js          # Service worker for context menu & commands
├── content.js             # Text extraction, SpeedReader class, modal UI
├── content.css            # Dark theme modal styles with blur
├── popup.html             # Browser popup with start button & shortcuts
├── popup.js               # Popup script
└── icons/
    └── icon.svg           # Source icon
```

**Features Implemented:**
- Smart text extraction with priority order:
  1. User selection (`window.getSelection()`)
  2. `<article>` tag
  3. Semantic containers (`main`, `[role="main"]`, etc.)
  4. Common class patterns (`.article-content`, `.post-content`)
  5. Paragraph heuristic (if many `<p>` tags)
- Modal overlay with backdrop blur (8px)
- Dark charcoal theme (#1a1a1a)
- SpeedReader class with play/pause/restart
- WPM slider (100-800, default 300)
- Keyboard shortcuts:
  - Space: play/pause
  - ←↓: slow down (-25 WPM)
  - →↑: speed up (+25 WPM)
  - R: restart
  - Esc: close
- Context menu: "Speed Read" on text selection, "Speed Read This Page"
- Alt+S keyboard command to trigger
- Settings persistence via `chrome.storage.local`

### Technical Decisions
- **Manifest v3**: Required for modern Chrome extensions
- **Content script on all URLs**: Allows reading any webpage
- **No external dependencies**: Vanilla JS for simplicity
- **Timeout-based playback**: Using `setTimeout` instead of `setInterval` for easier WPM changes mid-playback

### Testing
1. Load unpacked at `chrome://extensions`
2. Navigate to any article
3. Click extension icon → "Start Reading"
4. Verified on: news articles, blog posts, documentation pages

---

## 2026-01-14: Enhancement Planning

### Analysis of Focus Reader
Examined 3 screenshots from the Focus Reader app:

**Key Observations:**

1. **ORP (Optimal Recognition Point)**
   - One letter highlighted in red
   - Position varies by word length (not always center)
   - Research-based: eyes land ~30% into words for optimal recognition

2. **Fixed Focal Point**
   - The red letter is ALWAYS at the same screen position
   - Word positioned so ORP aligns with center vertical
   - Your eyes never move - words flow around the fixed point

3. **Vertical Guide Lines**
   - Thin lines above and below the word
   - Creates crosshair effect anchoring the eye
   - Very subtle (dark gray on black)

4. **Minimal Reading Mode**
   - Pure black background during reading
   - Only word + tiny WPM indicator visible
   - Controls hidden until pause or hover

5. **Typography**
   - Serif font (better letter distinction at speed)
   - Very large word display

### Enhancement Plan Created
See `spec/plan.md` for full implementation plan:
- Phase 2: ORP calculation, fixed focal point, guide lines
- Phase 3: Minimal reading mode, typography, progress display
- Phase 4: Font size control, chunk mode, themes, full-screen, stats

### Next Steps
- Implement ORP calculation algorithm
- Refactor word display to use three-part split (before/ORP/after)
- Add vertical guide lines

---

## 2026-01-14: Design Spec Refinement

### Detailed Design Capture
Refined the spec/plan.md with specific design details from Focus Reader screenshots:

**Color Palette Defined:**
| Element | Value |
|---------|-------|
| Background (reading) | `#000000` pure black |
| ORP highlight | `#e74c3c` coral red |
| Primary text | `#ffffff` white |
| Secondary text | `#666666` muted gray |
| Guide lines | `#333333` subtle dark gray |

**Key Design Decisions:**
1. **Modal size**: 80% of viewport (width and height) - reading should dominate
2. **Typography**: Serif font (Georgia) - letters more distinct at speed
3. **Minimal mode**: Hide all controls during playback, only word + guide lines + tiny WPM visible
4. **Pure black**: Background goes from charcoal to pure black during active reading

**Guide Lines:**
- 1px vertical lines extending from top/bottom edges
- Aligned with center of ORP letter
- Very subtle (`#333333`) to not distract

### Updated Plan Structure
- Phase 2: ORP calculation, fixed focal point, guide lines
- Phase 3: Modal size (80%), minimal reading mode, typography, progress display
- Phase 4: Future features (font size, chunks, themes, full-screen, stats)

---

## 2026-01-14: Phase 2 Implementation

### ORP (Optimal Recognition Point) Highlighting

Implemented the core ORP functionality:

**content.js changes:**
- Added `getORPIndex(word)` function - calculates optimal letter position based on word length
- Added `splitWordByORP(word)` function - splits word into before/orp/after parts
- Updated modal HTML structure with three spans for ORP display
- Added vertical guide lines (`.speed-reader-guide-line`)
- Added WPM indicator in bottom-right corner (visible during playback)

**content.css changes:**
- Modal now 80vw × 80vh (reading dominates the screen)
- Pure black background (`#000000`)
- Serif font: Georgia at 6rem
- Word display uses flexbox to keep ORP letter centered:
  - `.word-before` - right-aligned, white text
  - `.word-orp` - coral red (`#e74c3c`), fixed position
  - `.word-after` - left-aligned, white text
- Vertical guide lines: 1px `#333333` above/below word
- Minimal mode: controls hidden during playback, visible on hover
- Info bar (progress + WPM) positioned bottom-right, muted gray

### How the Fixed Focal Point Works

The key insight: words slide left/right so the red ORP letter is ALWAYS at screen center.

```
Short word:   |  t  |he
Long word:    st| r |ange
Very long:  int| e |rnationally
```

The vertical guide lines (1px dark gray) extend from top/bottom and meet at the ORP letter, creating a crosshair effect that anchors your eye.

### Bug Fixes

**Word clipping issue:**
Initial implementation used `max-width: 50%` and `overflow: hidden` on word parts, which clipped longer words.

**ORP not centered:**
The red ORP letter was moving around instead of staying fixed at screen center. Fixed by using fixed-width containers:
- `.word-before`: `width: calc(50% - 0.3em)`, right-aligned
- `.word-orp`: `width: 0.6em`, centered (fixed position)
- `.word-after`: `width: calc(50% - 0.3em)`, left-aligned

This ensures the red letter is always at the exact center of the modal, with words sliding left/right around it.

### Testing
1. Go to `chrome://extensions` → refresh Speed Reader
2. Open any article and start reading
3. Verify:
   - Words display with red highlighted letter
   - Red letter stays fixed at center
   - Guide lines visible above/below
   - Controls hide during playback
   - Controls appear on hover

---

## Notes

### ORP Algorithm Reference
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

### Interval Calculation
- 60000ms / WPM = ms per word
- 300 WPM = 200ms per word
- 600 WPM = 100ms per word
