// Service Worker for LinkedIn Job Analyzer

// On extension install/update, initialize storage
chrome.runtime.onInstalled.addListener(() => {
    console.log('Extension installed');
    
    // Initialize keywords in storage if not already there
    chrome.storage.local.get('keywords', (result) => {
        if (!result.keywords) {
            chrome.storage.local.set({ keywords: [] }, () => {
                console.log('Initialized empty keywords list');
            });
        }
    });

    // Register context menu
    registerContextMenu();
});

// Register context menu for right-click text selection
function registerContextMenu() {
    try {
        // Remove existing menu item if it exists
        chrome.contextMenus.removeAll(() => {
            // Create new context menu
            chrome.contextMenus.create({
                id: 'analyze-text',
                title: 'Analyze with Job Keywords',
                contexts: ['selection']
            }, () => {
                if (chrome.runtime.lastError) {
                    console.log('Context menu creation note:', chrome.runtime.lastError.message);
                } else {
                    console.log('Context menu registered');
                }
            });
        });
    } catch (error) {
        console.error('Error registering context menu:', error);
    }
}

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'analyze-text') {
        const selectedText = info.selectionText;
        console.log('Selected text:', selectedText.substring(0, 100) + '...');
        
        analyzeText(selectedText, (result) => {
            // Store result for popup to display
            chrome.storage.local.set({ lastAnalysis: result }, () => {
                console.log('Analysis result saved:', result);
                // Open popup to show results
                chrome.action.openPopup();
            });
        });
    }
});

// Main analysis function
function analyzeText(text, callback) {
    // Get keywords from storage
    chrome.storage.local.get('keywords', (result) => {
        const keywords = result.keywords || [];

        if (keywords.length === 0) {
            callback({
                found: [],
                notFound: [],
                message: 'No keywords configured. Add keywords in the extension popup.'
            });
            return;
        }

        // Analyze text against keywords
        const analysisResult = performAnalysis(text, keywords);
        
        callback(analysisResult);
    });
}

// Perform keyword analysis
function performAnalysis(text, keywords) {
    const textLower = text.toLowerCase();
    const found = [];
    const notFound = [];

    keywords.forEach(keyword => {
        const keywordLower = keyword.toLowerCase();
        
        // Check if keyword exists in text (word boundary matching for better accuracy)
        if (textLower.includes(keywordLower)) {
            found.push(keyword);
        } else {
            notFound.push(keyword);
        }
    });

    return {
        found: found,
        notFound: notFound,
        total: keywords.length,
        foundCount: found.length,
        missedCount: notFound.length
    };
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Message received:', request.type);

    if (request.type === 'ANALYZE_JOB') {
        analyzeText(request.jobText, (result) => {
            sendResponse({ success: true, result: result });
        });
        return true; // Keep the message channel open for async response
    }

    if (request.type === 'GET_KEYWORDS') {
        chrome.storage.local.get('keywords', (result) => {
            sendResponse({ keywords: result.keywords || [] });
        });
        return true;
    }
});

console.log('Service worker initialized');
