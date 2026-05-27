# Chrome Extension: LinkedIn Job Analyzer

**Purpose:** A Chrome extension that analyzes LinkedIn job postings and alerts users when specific keywords are present or absent in the job description.

## Project Architecture

This is a **Manifest V3** Chrome extension with three main components and multiple interaction methods:

### Interaction Methods
1. **Automatic detection** – Content script auto-detects job postings on LinkedIn and highlights keyword matches
2. **Right-click context menu** – Select any text, right-click "Analyze with Job Keywords" to check instantly
3. **Popup UI** – Click toolbar icon to see results and configure keywords

### 1. **Content Script** (`content-scripts/linkedin-analyzer.js`)
- Injected into LinkedIn pages to read job post DOM
- Detects job postings and extracts job description text
- Sends extracted text to the service worker for analysis
- Updates the UI with results (cannot directly access extension APIs)
- **Message protocol:** Sends job text to background service worker

### 2. **Service Worker** (`background/service-worker.js`)
- Background process that handles all extension logic
- Analyzes job text against user-defined keywords
- Manages persistent storage via `chrome.storage.local`
- Handles message passing between content scripts and popup
- **Context menu handler:** Listens for right-click menu selections and analyzes selected text
- **Note:** Service workers unload after 5 minutes of inactivity; always use `chrome.storage` for persistence, not in-memory state

### 3. **Popup UI** (`popup/`)
- Toolbar icon popup that displays analysis results
- Shows which keywords were found/not found in the job posting
- Allows users to configure keyword lists
- **Structure:**
  - `popup.html` – UI layout
  - `popup.css` – Styling
  - `popup.js` – Logic and interaction

### 4. **Manifest** (`manifest.json`)
- Core configuration file (required by Chrome)
- Declares permissions, content scripts, service worker, icons
- **Permissions needed for this project:**
  - `scripting` – inject content scripts
  - `tabs` – access active tab info
  - `storage` – persist keyword lists
  - `contextMenus` – add right-click context menu option
  - `host_permissions` – access LinkedIn pages

## Essential File Structure

```
.
├── manifest.json              # Chrome extension config
├── icons/
│   ├── icon-16x16.png        # For extension menu
│   ├── icon-48x48.png        # Browser action icon
│   └── icon-128x128.png       # Store/installation icon
├── content-scripts/
│   └── linkedin-analyzer.js   # Reads LinkedIn job posts
├── background/
│   └── service-worker.js      # Analysis logic & persistence
└── popup/
    ├── popup.html
    ├── popup.css
    └── popup.js
```

## Key Development Conventions

1. **Content Script ↔ Service Worker Communication**
   - Use `chrome.runtime.sendMessage()` from content script
   - Use `chrome.runtime.onMessage.addListener()` in service worker
   - Always include error handling in message responses

2. **Persistent Storage**
   - Store keyword lists in `chrome.storage.local` (not in-memory variables)
   - Fetch settings on every content script execution (service worker may have reloaded)

3. **DOM Manipulation on LinkedIn**
   - LinkedIn uses React; be aware that directly modifying DOM may be overwritten
   - Consider injecting visual badges or tooltips near job descriptions
   - Test with various LinkedIn page layouts (feed posts, job search page, job details)

4. **No Inline Code or eval()**
   - Content Security Policy prevents `eval()`, inline scripts, inline event handlers
   - Always link external scripts in manifest.json

## Context Menu (Right-Click) Feature

Users can select any text and right-click to analyze it:

```javascript
// In service-worker.js: Register context menu
chrome.contextMenus.create({
  id: 'analyze-text',
  title: 'Analyze with Job Keywords',
  contexts: ['selection']
});

// Listen for clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'analyze-text') {
    const selectedText = info.selectionText;
    analyzeKeywords(selectedText, (result) => {
      chrome.storage.local.set({ lastAnalysis: result });
      chrome.action.openPopup(); // Open popup to show results
    });
  }
});
```

**Result Display:**
- Analysis stored in `chrome.storage.local`
- Popup retrieves and displays: "✅ GOOD" (keywords found) or "❌ BAD" (keywords missing)
- Works on any webpage, not just LinkedIn

## Critical Gotchas ⚠️

1. **Service Worker Unloads After ~5 Minutes** – Don't store state in global variables
2. **Content Scripts Are Isolated** – Cannot directly access `chrome.runtime.sendMessage()` response in some contexts; use callback functions
3. **LinkedIn Uses iframes** – May need `"all_frames": true` in manifest to inject into nested job posting containers
4. **No Remote Code** – All keyword matching logic must be in the extension, not fetched from external APIs
5. **LinkedIn DOM Structure Changes** – Job descriptions may appear in various selectors depending on page context (feed, search, job details)

## Testing & Debugging

1. **Load unpacked extension:**
   - Open `chrome://extensions`
   - Enable "Developer mode" (top right)
   - Click "Load unpacked" and select this project folder

2. **Debug content scripts:**
   - Right-click on any LinkedIn page → Inspect
   - Console tab shows content script errors

3. **Debug service worker:**
   - On `chrome://extensions`, click "Service worker" link next to this extension
   - View background script logs and errors

4. **Test keywords:**
   - Update keyword list in popup
   - Navigate to a LinkedIn job posting
   - Content script should capture the job description and highlight matches

## Development Workflow

1. Make changes to `.js` files or `manifest.json`
2. Go to `chrome://extensions`
3. Click the refresh icon (🔄) next to the extension
4. Test on LinkedIn pages

## Next Steps for Development

- [ ] Create `manifest.json` with basic extension metadata and permissions (including `contextMenus`)
- [ ] Set up directory structure and placeholder files
- [ ] Build service worker with keyword analysis logic and context menu handler
- [ ] Build content script to detect and extract job descriptions from LinkedIn
- [ ] Create popup UI for keyword configuration and displaying analysis results (Good/Bad)
- [ ] Implement context menu feature: register menu, listen for right-click selections, analyze text
- [ ] Add storage management for user keyword lists
- [ ] Test automatic LinkedIn job detection across different page types
- [ ] Test context menu on various websites and content types
- [ ] Test result persistence and popup display after service worker reload

## Useful Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/mv3/)
- [Content Scripts Guide](https://developer.chrome.com/docs/extensions/mv3/content_scripts/)
- [Message Passing](https://developer.chrome.com/docs/extensions/mv3/messaging/)
