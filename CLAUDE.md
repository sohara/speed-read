# Speed Reader - Chrome Extension

A Chrome extension for RSVP (Rapid Serial Visual Presentation) speed reading with ORP (Optimal Recognition Point) highlighting.

## Project Status

**v1.0 Complete** - Basic speed reading functionality working:
- Text extraction (article detection, selection)
- Modal overlay with blur
- Play/pause, WPM control (100-800)
- Keyboard shortcuts
- Dark theme

**Next**: Phase 2 enhancements (ORP highlighting, fixed focal point, guide lines)

## Quick Start

```bash
# Load in Chrome
1. Go to chrome://extensions
2. Enable "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the speed-read folder

# Test
1. Navigate to any article
2. Click extension icon → "Start Reading"
   OR highlight text → right-click → "Speed Read"
   OR press Alt+S
```

## Documentation

- `spec/plan.md` - Enhancement roadmap, ORP algorithm, UI design specs
- `docs/DEVELOPMENT.md` - Running dev log with decisions and progress

## Project Structure

```
speed-read/
├── manifest.json          # Chrome extension manifest v3
├── background.js          # Service worker (context menu, commands)
├── content.js             # Text extraction, SpeedReader class, modal
├── content.css            # Modal styles (dark theme, blur)
├── popup.html             # Extension popup UI
├── popup.js               # Popup script
├── icons/                 # Extension icons
├── spec/
│   └── plan.md            # Enhancement plan
└── docs/
    └── DEVELOPMENT.md     # Dev log
```

## Key Files

| File | Purpose |
|------|---------|
| `content.js` | Core logic - text extraction, `SpeedReader` class, modal creation |
| `content.css` | Modal overlay styles, word display, controls |
| `background.js` | Context menu setup, keyboard command handling |
| `spec/plan.md` | ORP algorithm, UI enhancement specs |

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| Space | Play/Pause |
| → ↑ | Speed up (+25 WPM) |
| ← ↓ | Slow down (-25 WPM) |
| R | Restart |
| Esc | Close |
| Alt+S | Open Speed Reader (global) |

## Technical Notes

- **Manifest v3**: Modern Chrome extension format
- **Content script**: Injected on all URLs for universal reading
- **No dependencies**: Vanilla JavaScript
- **Storage**: WPM preference saved to `chrome.storage.local`

## Development Workflow

After making changes:
1. Go to `chrome://extensions`
2. Click refresh icon on the Speed Reader card
3. Reload the test page
4. Test the changes

## References

- [Spritz](https://spritz.com/) - RSVP speed reading research
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/mv3/)
