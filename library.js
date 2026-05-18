// Centralized Resource Data
const libraryData = {
    anxiety: [
        { type: 'practice', title: "Breathing Exercises for Anxiety", description: "Learn simple, evidence-based breathing techniques to reduce anxiety symptoms.", link: "https://www.healthline.com/health/anxiety/breathing-exercises" },
        { type: 'contact', title: "NAMI Anxiety Helpline", description: "Access free support, education, and resources on anxiety disorders.", link: "https://www.nami.org/help" },
        { type: 'article', title: "ADAA Resources", description: "Evidence-based resources and therapy directories for managing anxiety.", link: "https://adaa.org/" }
    ],
    depression: [
        { type: 'tool', title: "Depression Screening", description: "Take a confidential screening test to understand your symptoms.", link: "https://www.nimh.nih.gov/health/topics/depression" },
        { type: 'contact', title: "Crisis Text Line", description: "Text HOME to 741741 to connect with a trained counselor 24/7.", link: "https://www.crisistextline.org/" },
        { type: 'contact', title: "988 Suicide & Crisis Lifeline", description: "Free and confidential support available 24/7. Call or chat.", link: "https://988lifeline.org/" }
    ],
    stress: [
        { type: 'practice', title: "Mindfulness Guide", description: "Beginner-friendly guides on mindfulness practices and meditation.", link: "https://www.headspace.com/stress" },
        { type: 'practice', title: "Progressive Muscle Relaxation", description: "Techniques to release physical tension and reduce stress.", link: "https://www.mayoclinic.org/healthy-lifestyle/stress-management/in-depth/relaxation-technique/art-20046168" },
        { type: 'article', title: "Work-Life Balance Tips", description: "Strategies to manage stress and set boundaries.", link: "https://www.apa.org/helpcenter/stress" }
    ],
    'self-care': [
        { type: 'article', title: "Self-Care Routines", description: "Build daily practices that improve mental and physical health.", link: "https://www.mind.org.uk/information-support/guides-to-support-and-treatment/self-care/" },
        { type: 'tool', title: "Gratitude Journaling", description: "Discover how gratitude can improve mood and well-being.", link: "https://greatergood.berkeley.edu/article/item/how_gratitude_changes_you_and_your_brain" },
        { type: 'article', title: "Sleep Hygiene Guide", description: "Evidence-based practices for better sleep and relaxation.", link: "https://www.sleepfoundation.org/" }
    ]
};

// Wiki Data
const wikiData = [
    {
        term: "Anxiety",
        def: "Intense, excessive, and persistent worry and fear about everyday situations. Physical symptoms may include fast heart rate, rapid breathing, sweating, and fatigue.",
        tips: ["Try the 4-7-8 Breathing tool", "Practice 5-4-3-2-1 Grounding", "Limit caffeine intake"]
    },
    {
        term: "Burnout",
        def: "A state of emotional, physical, and mental exhaustion caused by excessive and prolonged stress. It occurs when you feel overwhelmed, emotionally drained, and unable to meet constant demands.",
        tips: ["Set boundaries at work/school", "Prioritize sleep", "Take regular breaks"]
    },
    {
        term: "CBT (Cognitive Behavioral Therapy)",
        def: "A type of psychotherapeutic treatment that helps people learn how to identify and change destructive or disturbing thought patterns that have a negative influence on behavior and emotions.",
        tips: ["Use the Thought Challenger tool", "Journal your thoughts", "Identify cognitive distortions"]
    },
    {
        term: "Depression",
        def: "A mood disorder that causes a persistent feeling of sadness and loss of interest. It affects how you feel, think, and behave and can lead to a variety of emotional and physical problems.",
        tips: ["Reach out to a friend", "Establish a routine", "Seek professional help"]
    },
    {
        term: "Dopamine",
        def: "A neurotransmitter often called the 'feel-good' chemical. It plays a role in how we feel pleasure. It's a big part of our unique human ability to think and plan.",
        tips: ["Complete small tasks (checklist)", "Listen to music", "Get enough sleep"]
    },
    {
        term: "Grounding",
        def: "A practice that can help you pull away from flashbacks, unwanted memories, and negative or challenging emotions by focusing on the present moment.",
        tips: ["Practice the 5-4-3-2-1 technique", "Hold an ice cube", "Walk barefoot on grass"]
    },
    {
        term: "Mindfulness",
        def: "The basic human ability to be fully present, aware of where we are and what we’re doing, and not overly reactive or overwhelmed by what’s going on around us.",
        tips: ["Practice meditation", "Focus on your breath", "Eat mindfully"]
    },
    {
        term: "Panic Attack",
        def: "Sudden episode of intense fear that triggers severe physical reactions when there is no real danger or apparent cause.",
        tips: ["Focus on breathing deeply", "Recognize that it will pass", "Find a quiet spot"]
    },
    {
        term: "Serotonin",
        def: "A key hormone that stabilizes our mood, feelings of well-being, and happiness. It impacts your entire body and enables brain cells to communicate with each other.",
        tips: ["Get sunlight exposure", "Exercise regularly", "Eat a balanced diet"]
    },
    {
        term: "Stress",
        def: "The body's reaction to any change that requires an adjustment or response. The body reacts to these changes with physical, mental, and emotional responses.",
        tips: ["Exercise", "Connect with people", "Ensure you get enough sleep"]
    }
];

let currentLibraryTab = 'resources';

document.addEventListener('DOMContentLoaded', () => {
    console.log("Library page loaded.");
    
    // 1. Auto-load all resources on start
    renderResources(getAllResources());
    renderWiki(wikiData); // Pre-render wiki

    // Tab Switching Logic
    const tabRes = document.getElementById('tab-resources');
    const tabWiki = document.getElementById('tab-wiki');
    
    if (tabRes && tabWiki) {
        tabRes.addEventListener('click', () => switchLibraryTab('resources'));
        tabWiki.addEventListener('click', () => switchLibraryTab('wiki'));
    }

    // Get Resources Button
    const getBtn = document.getElementById('get-resources-btn');
    if (getBtn) {
        getBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const topicSelect = document.getElementById('resource-topic');
            const topic = topicSelect ? topicSelect.value : '';
            
            if (topic && topic !== '') {
                if (topic.startsWith('type-')) {
                    const type = topic.replace('type-', '');
                    const all = getAllResources();
                    const filtered = all.filter(r => r.type === type);
                    const titles = { 'article': 'Articles', 'practice': 'Exercises', 'contact': 'Helplines', 'tool': 'Tools' };
                    renderResources(filtered, titles[type] || type);
                } else {
                    renderResources(libraryData[topic] || [], topic);
                }
            } else {
                renderResources(getAllResources(), 'All Resources');
            }
        });
    }
    
    // Search functionality (Real-time filtering)
    const searchInput = document.getElementById('search-resources');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            
            if (currentLibraryTab === 'resources') {
                const all = getAllResources();
                const filtered = all.filter(r => 
                    r.title.toLowerCase().includes(searchTerm) || 
                    r.description.toLowerCase().includes(searchTerm)
                );
                renderResources(filtered, searchTerm ? `Search: "${searchTerm}"` : 'All Resources');
            } else {
                const filtered = wikiData.filter(w => 
                    w.term.toLowerCase().includes(searchTerm) || 
                    w.def.toLowerCase().includes(searchTerm)
                );
                renderWiki(filtered);
            }
        });
    }
});

function switchLibraryTab(tab) {
    currentLibraryTab = tab;
    
    // Update Buttons
    const tabRes = document.getElementById('tab-resources');
    const tabWiki = document.getElementById('tab-wiki');
    
    if (tab === 'resources') {
        tabRes.classList.add('active'); tabRes.classList.remove('outline');
        tabWiki.classList.remove('active'); tabWiki.classList.add('outline');
    } else {
        tabWiki.classList.add('active'); tabWiki.classList.remove('outline');
        tabRes.classList.remove('active'); tabRes.classList.add('outline');
    }

    // Toggle Containers
    document.getElementById('resources-container').style.display = tab === 'resources' ? 'block' : 'none';
    document.getElementById('wiki-container').style.display = tab === 'wiki' ? 'block' : 'none';

    // Toggle Filters (only for resources)
    const controls = document.querySelectorAll('.resource-controls');
    controls.forEach(el => el.style.display = tab === 'resources' ? 'inline-block' : 'none');

    // Reset Search
    const searchInput = document.getElementById('search-resources');
    if (searchInput) {
        searchInput.value = '';
        searchInput.placeholder = tab === 'resources' ? 'Search resources...' : 'Search definitions...';
    }
    
    // Reset Views
    if (tab === 'resources') renderResources(getAllResources(), 'All Resources');
    else renderWiki(wikiData);
}

function getAllResources() {
    // Flatten the libraryData object into a single array
    return Object.values(libraryData).flat();
}

function renderResources(resources, titleOverride) {
    const listDiv = document.getElementById('resources-list');
    if (!listDiv) return;

    if (resources.length === 0) {
        listDiv.innerHTML = '<p style="text-align:center; color:#666;">No resources found.</p>';
        return;
    }

    // Icon mapping
    const icons = {
        article: '📚',
        contact: '📞',
        practice: '🧘',
        tool: '🛠️'
    };

    // Label mapping
    const labels = {
        article: 'Article',
        contact: 'Helpline',
        practice: 'Exercise',
        tool: 'Tool'
    };

    let html = '';
    if (titleOverride) {
        html += `<h3>${titleOverride.charAt(0).toUpperCase() + titleOverride.slice(1)}</h3>`;
    }

    html += '<div class="resource-grid">';
    
    resources.forEach(res => {
        const icon = icons[res.type] || '📄';
        const label = labels[res.type] || 'Resource';
        
        html += `
            <div class="resource-card">
                <div class="resource-header">
                    <span class="resource-icon">${icon}</span>
                    <span class="resource-tag ${res.type}">${label}</span>
                </div>
                <h4>${res.title}</h4>
                <p>${res.description}</p>
                <a href="${res.link}" target="_blank" class="resource-link">Open Resource &rarr;</a>
            </div>
        `;
    });
    
    html += '</div>';
    listDiv.innerHTML = html;
}

function renderWiki(data) {
    const container = document.getElementById('wiki-list');
    if (!container) return;

    if (data.length === 0) {
        container.innerHTML = '<p style="text-align:center; color:#666; grid-column:1/-1;">No terms found.</p>';
        return;
    }

    let html = '';
    data.forEach(item => {
        html += `
            <div class="wiki-card">
                <span class="wiki-term">${item.term}</span>
                <div class="wiki-def">${item.def}</div>
                <div class="wiki-tips"><strong>💡 Suggestions:</strong><ul>${item.tips.map(t => `<li>${t}</li>`).join('')}</ul></div>
            </div>
        `;
    });
    container.innerHTML = html;
}