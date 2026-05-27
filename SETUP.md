# Setup Instructions

## Quick Start

### 1. Prepare Icons
Before loading the extension, create a simple icon image in the `icons/` folder:

- `icon-16x16.png` (16x16 pixels)
- `icon-48x48.png` (48x48 pixels)  
- `icon-128x128.png` (128x128 pixels)

**Quick Icon Solution:** You can use online tools like [favicon-generator.org](https://favicon-generator.org/) or create simple colored PNG files. For now, you can also create placeholder images or use any image editor.

### 2. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions`
2. Enable **Developer mode** (toggle in top right corner)
3. Click **Load unpacked**
4. Navigate to and select the `chrome ex` folder
5. The extension should now appear in your extensions list

### 3. Start Using the Extension

**Method 1: Right-Click Context Menu**
- Select any text on any webpage
- Right-click → Select "Analyze with Job Keywords"
- Extension popup opens and shows results

**Method 2: Popup Interface**
- Click the extension icon in your toolbar
- Add keywords in the input field (e.g., Python, SQL, AWS)
- Keywords persist in storage automatically
- When you use right-click analysis, results show in the popup

### 4. Test It Out

1. Go to any LinkedIn job posting page
2. Open the extension popup
3. Add some keywords (e.g., "Data Analyst", "Python", "SQL")
4. On a LinkedIn job page, select a portion of the job description
5. Right-click → "Analyze with Job Keywords"
6. Popup shows which keywords were found ✅ or missing ❌

## Troubleshooting

**Extension doesn't appear after loading:**
- Check that manifest.json is in the root folder
- Verify all file paths match exactly in manifest.json
- Try refreshing the extension (click refresh icon on `chrome://extensions`)

**Context menu doesn't appear:**
- Make sure you've selected text before right-clicking
- Refresh the page and try again
- Check the service worker logs: go to `chrome://extensions` → Find extension → Click "Service worker" link

**Keywords not saving:**
- Check browser console (F12) for errors
- Ensure chrome.storage permissions are in manifest.json

**Icons not showing:**
- Use valid PNG images (16x16, 48x48, 128x128)
- Paths in manifest.json must match exactly

## File Structure

```
chrome ex/
├── manifest.json                    # Extension config
├── readme.md                        # Project description
├── popup/
│   ├── popup.html                   # Popup UI
│   ├── popup.css                    # Popup styling
│   └── popup.js                     # Popup logic
├── background/
│   └── service-worker.js            # Analysis engine & context menu
├── content-scripts/
│   └── linkedin-analyzer.js         # LinkedIn page injection
└── icons/
    ├── icon-16x16.png
    ├── icon-48x48.png
    └── icon-128x128.png
```

## How It Works

1. **User adds keywords** via popup → stored in `chrome.storage.local`
2. **User selects text and right-clicks** → context menu appears
3. **Context menu clicked** → service worker receives selected text
4. **Service worker analyzes text** → checks if keywords are present
5. **Results saved to storage** → popup opens and displays results

## Next Steps

- [ ] Create icon PNG files (16x16, 48x48, 128x128)
- [ ] Load extension in Chrome using `chrome://extensions` → Load unpacked
- [ ] Add keywords via popup interface
- [ ] Test right-click context menu on any webpage
- [ ] Test on LinkedIn job posting pages
- [ ] Verify keywords persist when closing/reopening popup

## Notes

- Keywords are stored in `chrome.storage.local` and persist across browser sessions
- Context menu works on any website, not just LinkedIn
- The popup shows "GOOD" if any keywords are found, "BAD" if none are found
- You can edit or delete keywords anytime from the popup
