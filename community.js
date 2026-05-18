// Global key for public stories - shared across all users on this browser
const PUBLIC_STORIES_KEY = 'mindcare_public_stories';

// Default stories to populate the feed initially
const defaultStories = [];

document.addEventListener('DOMContentLoaded', () => {
    console.log("Community page loaded.");

    // View Stories Button Logic
    const viewBtn = document.getElementById('view-stories-btn');
    const hideBtn = document.getElementById('hide-stories-btn');
    const storiesGrid = document.getElementById('stories-grid');

    if (viewBtn && hideBtn && storiesGrid) {
        viewBtn.addEventListener('click', () => {
            renderStories();
            storiesGrid.style.display = 'grid';
            viewBtn.style.display = 'none';
            hideBtn.style.display = 'inline-block';
        });

        hideBtn.addEventListener('click', () => {
            storiesGrid.style.display = 'none';
            hideBtn.style.display = 'none';
            viewBtn.style.display = 'inline-block';
        });
    }

    // Event Listeners for Story Modal
    const shareBtn = document.getElementById('share-story-btn');
    if (shareBtn) shareBtn.addEventListener('click', openStoryModal);

    const closeBtn = document.getElementById('close-story-modal');
    if (closeBtn) closeBtn.addEventListener('click', closeStoryModal);

    const submitBtn = document.getElementById('submit-story-btn');
    if (submitBtn) submitBtn.addEventListener('click', submitStory);

    // Close modal if clicking outside
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('story-modal');
        if (e.target === modal) closeStoryModal();
    });
});

// --- Story Logic ---

function getPublicStories() {
    // Retrieve from local storage (shared key) or return empty array
    const stored = localStorage.getItem(PUBLIC_STORIES_KEY);
    return stored ? JSON.parse(stored) : [];
}

function renderStories() {
    const container = document.getElementById('stories-grid');
    if (!container) return;

    // Combine default stories with user-submitted public stories
    // User stories go first (newest on top)
    const userStories = getPublicStories();
    const allStories = [...userStories, ...defaultStories];

    if (allStories.length === 0) {
        container.innerHTML = '<p>No stories yet. Be the first to share!</p>';
        return;
    }

    container.innerHTML = allStories.map((story, index) => `
        <div class="story-card">
            <div class="story-header">
                <span class="story-author">${story.author}</span>
                <span class="story-tag ${story.tag ? story.tag.toLowerCase() : ''}">${story.tag || 'General'}</span>
            </div>
            <h4 class="story-title">${story.title}</h4>
            <p class="story-text">"${story.text}"</p>
            <div class="story-footer" style="display:flex; justify-content:space-between; align-items:center; margin-top:15px; font-size:0.85rem; color:#888;">
                <span>${story.date || 'Recently'}</span>
                <button class="btn-like" onclick="this.classList.toggle('liked'); this.innerHTML = this.classList.contains('liked') ? '❤️ Supported' : '🤍 Support'">🤍 Support</button>
            </div>
        </div>
    `).join('');
}

function openStoryModal() {
    const modal = document.getElementById('story-modal');
    if (modal) modal.style.display = 'block';
}

function closeStoryModal() {
    const modal = document.getElementById('story-modal');
    if (modal) modal.style.display = 'none';
}

function submitStory() {
    const titleInput = document.getElementById('story-title');
    const tagInput = document.getElementById('story-tag');
    const textInput = document.getElementById('story-text');
    const anonInput = document.getElementById('story-anon');

    if (!titleInput || !textInput) return;

    const title = titleInput.value.trim();
    const text = textInput.value.trim();
    const tag = tagInput.value;
    const isAnon = anonInput.checked;

    if (!title || !text) {
        alert("Please provide a title and your story.");
        return;
    }

    // Determine Author Name
    let authorName = isAnon ? "Anonymous" : "Community Member";

    const newStory = {
        title,
        tag,
        text,
        author: authorName,
        date: new Date().toLocaleDateString()
    };

    // Save to Global Public Storage
    const currentStories = getPublicStories();
    currentStories.unshift(newStory); // Add to beginning of array
    localStorage.setItem(PUBLIC_STORIES_KEY, JSON.stringify(currentStories));

    // Refresh UI
    renderStories();
    const storiesGrid = document.getElementById('stories-grid');
    if (storiesGrid) storiesGrid.style.display = 'grid';
    
    // Hide the "Read Stories" button since we are showing them now
    const viewBtn = document.getElementById('view-stories-btn');
    const hideBtn = document.getElementById('hide-stories-btn');
    if (viewBtn) viewBtn.style.display = 'none';
    if (hideBtn) hideBtn.style.display = 'inline-block';

    closeStoryModal();

    // Reset Form
    titleInput.value = '';
    textInput.value = '';
    tagInput.selectedIndex = 0;
}