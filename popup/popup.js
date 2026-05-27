// Load and display keywords when popup opens
document.addEventListener('DOMContentLoaded', () => {
    loadKeywords();
    setupEventListeners();
    checkForAnalysisResult();
});

// Set up all event listeners
function setupEventListeners() {
    document.getElementById('add-keyword-btn').addEventListener('click', addKeyword);
    document.getElementById('keyword-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addKeyword();
    });
    document.getElementById('clear-all-btn').addEventListener('click', clearAllKeywords);
    document.getElementById('back-button').addEventListener('click', backToKeywords);
}

// Load keywords from chrome.storage and display them
function loadKeywords() {
    chrome.storage.local.get('keywords', (result) => {
        const keywords = result.keywords || [];
        displayKeywords(keywords);
    });
}

// Display keywords in the list
function displayKeywords(keywords) {
    const keywordsList = document.getElementById('keywords-list');
    
    if (keywords.length === 0) {
        keywordsList.innerHTML = '<p class="empty-message">No keywords added yet. Add one to get started!</p>';
        return;
    }

    keywordsList.innerHTML = keywords.map((keyword, index) => `
        <div class="keyword-tag">
            <span>${escapeHtml(keyword)}</span>
            <button class="btn-small" onclick="removeKeyword(${index})">✕</button>
        </div>
    `).join('');
}

// Add a new keyword
function addKeyword() {
    const input = document.getElementById('keyword-input');
    const keyword = input.value.trim();

    if (!keyword) {
        alert('Please enter a keyword');
        return;
    }

    if (keyword.length < 2) {
        alert('Keyword must be at least 2 characters');
        return;
    }

    // Get existing keywords
    chrome.storage.local.get('keywords', (result) => {
        let keywords = result.keywords || [];

        // Check for duplicates (case-insensitive)
        if (keywords.some(k => k.toLowerCase() === keyword.toLowerCase())) {
            alert('This keyword already exists');
            return;
        }

        // Add new keyword
        keywords.push(keyword);

        // Save to storage
        chrome.storage.local.set({ keywords }, () => {
            console.log('Keyword added:', keyword);
            displayKeywords(keywords);
            input.value = '';
            input.focus();
        });
    });
}

// Remove a keyword by index
function removeKeyword(index) {
    chrome.storage.local.get('keywords', (result) => {
        let keywords = result.keywords || [];
        const removed = keywords.splice(index, 1);
        
        chrome.storage.local.set({ keywords }, () => {
            console.log('Keyword removed:', removed[0]);
            displayKeywords(keywords);
        });
    });
}

// Clear all keywords with confirmation
function clearAllKeywords() {
    if (confirm('Are you sure you want to delete all keywords? This cannot be undone.')) {
        chrome.storage.local.set({ keywords: [] }, () => {
            console.log('All keywords cleared');
            displayKeywords([]);
        });
    }
}

// Check if there's an analysis result to display
function checkForAnalysisResult() {
    chrome.storage.local.get('lastAnalysis', (result) => {
        if (result.lastAnalysis) {
            displayAnalysisResult(result.lastAnalysis);
        }
    });
}

// Display analysis result
function displayAnalysisResult(result) {
    const resultsSection = document.getElementById('results-section');
    const keywordsSection = document.getElementById('keywords-section');
    const resultStatus = document.getElementById('result-status');
    const resultKeywords = document.getElementById('result-keywords');

    // Hide keywords section, show results section
    keywordsSection.style.display = 'none';
    resultsSection.style.display = 'block';

    // Determine if good or bad
    const isGood = result.found && result.found.length > 0;
    const statusClass = isGood ? 'good' : 'bad';
    const statusText = isGood ? '✅ GOOD' : '❌ BAD';

    resultStatus.className = `result-status ${statusClass}`;
    resultStatus.textContent = statusText;

    // Build keyword details
    let html = '<div class="keywords-found"><h3>Found:</h3>';
    if (result.found && result.found.length > 0) {
        html += result.found.map(k => `<span class="keywords-list-item">${escapeHtml(k)}</span>`).join('');
    } else {
        html += '<span class="keywords-list-item">None</span>';
    }
    html += '</div>';

    html += '<div class="keywords-missing"><h3>Missing:</h3>';
    if (result.notFound && result.notFound.length > 0) {
        html += result.notFound.map(k => `<span class="keywords-list-item">${escapeHtml(k)}</span>`).join('');
    } else {
        html += '<span class="keywords-list-item">None</span>';
    }
    html += '</div>';

    resultKeywords.innerHTML = html;

    // Clear the result after displaying (so it doesn't show again on next open)
    setTimeout(() => {
        chrome.storage.local.remove('lastAnalysis');
    }, 500);
}

// Go back to keywords section
function backToKeywords() {
    document.getElementById('results-section').style.display = 'none';
    document.getElementById('keywords-section').style.display = 'block';
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
