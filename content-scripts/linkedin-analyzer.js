// Content Script for LinkedIn Job Analyzer
// This script is injected into LinkedIn pages

console.log('LinkedIn Job Analyzer content script loaded');

// Listen for messages from the service worker
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    console.log('Content script received message:', request.type);

    if (request.type === 'EXTRACT_JOB_TEXT') {
        const jobText = extractJobDescription();
        if (jobText) {
            sendResponse({ success: true, jobText: jobText });
        } else {
            sendResponse({ success: false, error: 'Could not extract job text' });
        }
        return true;
    }
});

// Extract job description from LinkedIn job details page
function extractJobDescription() {
    // Primary selector for job details page
    const container = document.querySelector('.jobs-description-content__text--stretch');
    
    if (!container) {
        console.warn('Job description container not found');
        return null;
    }

    // Extract text content
    const textContent = container.innerText || container.textContent;
    
    if (!textContent || textContent.trim().length === 0) {
        console.warn('Job description text is empty');
        return null;
    }

    // Clean up extra whitespace
    const cleanedText = textContent
        .replace(/\n\s*\n/g, '\n') // Remove multiple blank lines
        .trim();

    console.log('Job text extracted, length:', cleanedText.length);
    return cleanedText;
}

// Optional: Auto-detect job postings on page load and add visual indicator
function autoDetectJobPostings() {
    const jobContainer = document.querySelector('.jobs-description__container');
    if (jobContainer) {
        console.log('Job posting detected on this page');
        // Could add a badge or highlight here in future versions
    }
}

// Run auto-detection when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoDetectJobPostings);
} else {
    autoDetectJobPostings();
}
