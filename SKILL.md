# Skill: Extract LinkedIn Job Posting Text

**Purpose:** Reliably find and extract job description text from LinkedIn pages, accounting for varying page contexts, React rendering, and DOM structure changes.

**Use When:** Building content script logic to detect job postings, selecting job description containers, or testing job content extraction across different LinkedIn page types.

## The Challenge

LinkedIn job postings appear in different contexts:
- **Feed posts** – Job card inline in the feed
- **Job search results** – Clickable job card in a list
- **Job details page** – Full job posting after clicking a card

Additionally, users may want to:
- **Select and analyze any text** – Right-click on selected text anywhere (job description, chat, etc.) to check if keywords are present

Each context uses different CSS selectors and DOM structures. Additionally, LinkedIn uses React, so direct DOM manipulation may be overwritten by re-renders.

## Step-by-Step Process

### 1. Identify the Page Context
Determine which LinkedIn page type you're on by checking the URL or visible elements:

```javascript
// In content script
const currentUrl = window.location.href;
const isJobPage = currentUrl.includes('/jobs/view/') || currentUrl.includes('/jobs/search/');
const isFeed = currentUrl === 'https://www.linkedin.com/feed/';
```

### 2. Find the Job Container Selector
Different page contexts require different selectors:

| Context | Primary Selector | Backup/Alternative | Notes |
|---------|-----------------|-------------------|-------|
| **Job details page** | `.jobs-description__container` | `[id="job-details"]` parent | Standard job details view; most reliable |
| **Job description text** | `.jobs-description-content__text--stretch` | `.jobs-box__html-content` | Contains all job description HTML |
| **Feed job card** | `.base-card`, `li[data-job-id]` | `[data-job-id]` | Look for `data-job-id` attribute |
| **Job search results** | `li[data-job-id]`, `.base-search-card` | Each row is a clickable job card |

**DOM Structure Reference (Job Details Page):**
```html
<article class="jobs-description__container">
  <div class="jobs-description__content jobs-description-content">
    <div class="jobs-box__html-content ... jobs-description-content__text--stretch" id="job-details">
      <!-- Job title, about, qualifications, requirements, etc. -->
    </div>
  </div>
</article>
```

**Discovery Process:**
1. Open LinkedIn job details page in Chrome
2. Right-click on the job description or title
3. Select "Inspect" to open DevTools
4. Look for `.jobs-description__container` or `id="job-details"`
5. Test selector with `document.querySelector('.jobs-description-content__text--stretch')` in console
6. If empty, scroll down to ensure content is loaded, or try parent selector `.jobs-description__container`

### 3. Extract Job Description Text
Once you have the container, extract text carefully:

```javascript
// For LinkedIn job details page (most common case)
function extractJobDescription(containerSelector = '.jobs-description-content__text--stretch') {
  const container = document.querySelector(containerSelector);
  
  if (!container) {
    console.warn('Job description container not found');
    return null;
  }
  
  // Extract all text content, preserving structure
  const textContent = container.innerText || container.textContent;
  
  // Clean up extra whitespace and normalize line breaks
  return textContent
    .replace(/\n\s*\n/g, '\n') // Remove multiple blank lines
    .trim()
    .length > 0 ? textContent.trim() : null;
}

// Usage
const jobText = extractJobDescription();
console.log(jobText); // "About the job\n\nJob Description...\nIn This Role, You Will..."
```

**Key Points:**
- Use `innerText` (preferred) which respects CSS visibility; avoids hidden content
- Use `textContent` as fallback if `innerText` is empty (older browsers)
- Extract immediately – LinkedIn re-renders content, so DOM references become stale
- For feed/search contexts, you may need to extract from multiple containers

**Common Content Structure in Extracted Text:**
- "About the job" section header
- Job description paragraphs
- "In This Role, You Will" with bullet points
- "Qualifications" section with requirements
- "About Us" company information


### 4. Handle Multiple Job Postings
LinkedIn pages may show multiple jobs; extract all:

```javascript
const jobContainers = document.querySelectorAll('li[data-job-id]');
const jobs = Array.from(jobContainers).map(container => ({
  id: container.getAttribute('data-job-id'),
  text: extractJobDescription(container)
}));
```

### 5. Send to Service Worker
Don't process in content script – send raw text to service worker for keyword analysis:

```javascript
chrome.runtime.sendMessage({
  type: 'ANALYZE_JOB',
  jobText: extractedText
}, (response) => {
  if (response && response.result) {
    console.log('Keywords found:', response.result.found);
  }
});
```

## Testing & Debugging Checklist

- [ ] Test selector in DevTools console: `document.querySelector('.jobs-description-content__text--stretch')`
- [ ] Verify it returns a non-null element on a real LinkedIn job details page
- [ ] Extract text and verify it includes "About the job", qualifications, and role details
- [ ] Scroll the job description and re-test selector (should still find it)
- [ ] Test with different job postings (different industries, company sizes)
- [ ] Check that `innerText` output is clean (no HTML entities, but may include newlines)
- [ ] Verify extraction works after LinkedIn's React re-renders (wait a moment, then test again)
- [ ] For feed/search pages: confirm you need to click through to job details page to get full description
- [ ] Check that job text length is > 100 characters (sanity check that meaningful content was extracted)

## Common Pitfalls

1. **Waiting for DOM to Load** – Job description content loads dynamically after page renders. Wait for `.jobs-description-content__text--stretch` to appear before extracting. Use `MutationObserver` or check `document.readyState === 'complete'`.

2. **Class Names with Random Hashes** – LinkedIn includes hash-like classes (e.g., `bevsBUDlLLIgrySmNiPXquQfllfxbvUknjnM`) for styling isolation. **Do not use these in selectors** – they change frequently. Stick to stable class names like `jobs-description-content__text--stretch`.

3. **Extracting Too Early** – If you extract immediately on page load, the job description div may not be populated yet. The `id="job-details"` element exists, but text content loads asynchronously. Verify content is present before extracting.

4. **React Re-renders** – Direct DOM references become stale. Always extract text immediately and pass to service worker, don't keep element references for later use.

5. **HTML Entities and Comments** – LinkedIn includes HTML comments (`<!---->`), BR tags, and nested spans for styling. Using `innerText` strips these automatically, but if using `innerHTML`, you'll need to parse out the HTML. Stick with `innerText`.

6. **LinkedIn Layout Changes** – LinkedIn updates frequently. If selectors return empty or text is missing, inspect the page again to find updated selectors. The core class names (`.jobs-description__container`, `.jobs-description-content__text--stretch`) have been stable, but monitor for changes.

7. **Missing on Feed/Search Pages** – Feed and search result job cards use different DOM structures. If you're looking for full job descriptions on feed posts, you may need to click through to the job details page instead.

## Related Files

- [AGENTS.md](AGENTS.md) – Full extension architecture and manifest setup
- [background/service-worker.js](background/service-worker.js) – Where extracted text is analyzed

## Alternative: Context Menu (Right-Click) Approach

For maximum flexibility, users can select any text on any page and right-click to analyze it:

### Setup in manifest.json
```json
{
  "permissions": ["contextMenus", "storage"],
  "host_permissions": ["https://linkedin.com/*", "https://www.linkedin.com/*"]
}
```

### Service Worker: Register Context Menu
```javascript
// In service-worker.js
chrome.contextMenus.create({
  id: 'analyze-text',
  title: 'Analyze with Job Keywords',
  contexts: ['selection'] // Only show when text is selected
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'analyze-text') {
    const selectedText = info.selectionText;
    analyzeKeywords(selectedText, (result) => {
      // Store result for popup to display
      chrome.storage.local.set({ lastAnalysis: result });
      // Optionally open popup
      chrome.action.openPopup();
    });
  }
});
```

### How It Works
1. User selects text anywhere on any page
2. Right-click → "Analyze with Job Keywords" appears
3. Service worker receives the selected text via `info.selectionText`
4. Analyzes against keyword list
5. Stores result in `chrome.storage.local`
6. Popup opens and displays results (Good/Bad based on keyword matches)

**Advantages:**
- Works on any website, not just LinkedIn
- Users can analyze copy-pasted text, chat messages, emails, etc.
- Simple and intuitive (familiar right-click menu)
- No complex DOM selectors needed

## Example Workflow

1. User navigates to LinkedIn job posting
2. Content script detects page load
3. Script uses appropriate selector based on URL context
4. Extracts job description text via `innerText`
5. Immediately sends to service worker via `chrome.runtime.sendMessage()`
6. Service worker analyzes keywords and stores result in `chrome.storage.local`
7. Popup displays results when user clicks extension icon
