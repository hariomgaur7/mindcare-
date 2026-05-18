document.addEventListener('DOMContentLoaded', () => {
    console.log("Dashboard loaded.");
    loadDashboard();

    // Helper to get local date string YYYY-MM-DD
    window.getLocalISODate = function() {
        const d = new Date();
        return new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    };

    // Log Mood Button
    const logBtn = document.getElementById('log-mood-btn');
    if (logBtn) {
        logBtn.addEventListener('click', () => {
            if (typeof getCurrentUser === 'function' && !getCurrentUser()) {
                showAuthModal();
                return;
            }
            const mood = document.getElementById('mood-select').value;
            if (mood) {
                const date = getLocalISODate();
                const moodEntry = { date, mood };
                let moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
                moodHistory.push(moodEntry);
                localStorage.setItem('moodHistory', JSON.stringify(moodHistory));
                updateStreak();
                displayMoodHistory();
                drawMoodChart();
                updateWellnessStats();
                drawTrendChart();
                document.getElementById('mood-select').value = '';
                showModal('Success', `Mood logged: ${mood} on ${new Date().toLocaleDateString()}`);
            } else {
                showModal('Error', 'Please select a mood.');
            }
        });
    }

    // Save Journal Button
    const saveBtn = document.getElementById('save-journal-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            if (typeof getCurrentUser === 'function' && !getCurrentUser()) {
                showAuthModal();
                return;
            }
            saveJournalEntry();
        });
    }
    
    // Export Data Button
    const exportBtn = document.getElementById('export-data-btn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            if (typeof getCurrentUser === 'function' && !getCurrentUser()) {
                showAuthModal();
                return;
            }
            exportData();
        });
    }
    
    // Clear History Button
    const clearBtn = document.getElementById('clear-history-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (typeof getCurrentUser === 'function' && !getCurrentUser()) {
                showAuthModal();
                return;
            }
            confirmClearHistory();
        });
    }
    
    // Crisis Button
    const crisisBtn = document.getElementById('crisis-button');
    if (crisisBtn) {
        crisisBtn.addEventListener('click', showCrisisSupport);
    }
    
    // Resources Button
    const resourcesBtn = document.getElementById('resources-button');
    if (resourcesBtn) {
        resourcesBtn.addEventListener('click', showEmergencyResources);
    }
    
    // Chart Toggle Buttons
    const weeklyBtn = document.getElementById('chart-weekly');
    const monthlyBtn = document.getElementById('chart-monthly');
    if (weeklyBtn && monthlyBtn) {
        weeklyBtn.addEventListener('click', () => {
            weeklyBtn.style.backgroundColor = '#4F46E5';
            weeklyBtn.style.color = 'white';
            monthlyBtn.style.backgroundColor = '#ddd';
            monthlyBtn.style.color = '#333';
            drawTrendChart('weekly');
        });
        monthlyBtn.addEventListener('click', () => {
            monthlyBtn.style.backgroundColor = '#4F46E5';
            monthlyBtn.style.color = 'white';
            weeklyBtn.style.backgroundColor = '#ddd';
            weeklyBtn.style.color = '#333';
            drawTrendChart('monthly');
        });
    }
    
    // Set Goal Button
    const setGoalBtn = document.getElementById('set-goal-btn');
    if (setGoalBtn) {
        setGoalBtn.addEventListener('click', () => {
            if (typeof getCurrentUser === 'function' && !getCurrentUser()) {
                showAuthModal();
                return;
            }
            setStreakGoal();
        });
    }
    
    // Modal action buttons
    const confirmBtn = document.getElementById('modal-confirm-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            if (confirmBtn.dataset.action === 'clearHistory') {
                clearAllHistory();
            }
        });
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
});

// CRISIS SUPPORT FUNCTION
function showCrisisSupport() {
    const crisisText = `
    🆘 IMMEDIATE CRISIS SUPPORT

    ☎️ National Suicide Prevention Lifeline (US)
    Call: 988 (available 24/7)
    Chat: 988lifeline.org

    💬 Crisis Text Line
    Text "HOME" to 741741

    🌍 International Association for Suicide Prevention
    https://www.iasp.info/resources/Crisis_Centres/

    ⚠️ EMERGENCY
    If you're in immediate danger, call 911 or go to the nearest emergency room.

    You matter. Help is available. You're not alone.
    `;
    showModal('🚨 Crisis Support Resources', crisisText);
}

// EMERGENCY RESOURCES FUNCTION
function showEmergencyResources() {
    const resourcesText = `
    📞 EMERGENCY MENTAL HEALTH RESOURCES

    UNITED STATES:
    • National Suicide Prevention Lifeline: 988
    • Crisis Text Line: Text HOME to 741741
    • NAMI Helpline: 1-800-950-NAMI (6264)
    • SAMHSA Crisis Line: 1-800-662-4357

    CRISIS HOTLINES BY REGION:
    • Anxiety & Depression: 1-800-950-6264
    • Substance Abuse: 1-800-662-4357
    • Eating Disorders: 1-800-931-2237

    INTERNATIONAL:
    • UK - Samaritans: 116 123
    • Canada - Crisis Text: Text "SUPPORT" to 741741
    • Australia - Lifeline: 13 11 14
    • Germany - TelefonSeelsorge: 0800-1110111 or 0800-1110222

    ONLINE SUPPORT:
    • BetterHelp.com - Online Therapy
    • 7 Cups - Free Emotional Support
    • TalkSpace - Online Counseling

    Remember: Reaching out is a sign of strength, not weakness.
    `;
    showModal('🌍 Emergency Resources', resourcesText);
}

// STREAK TRACKING
function updateStreak() {
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    
    const today = getLocalISODate();
    const yDate = new Date();
    yDate.setDate(yDate.getDate() - 1);
    const yesterday = new Date(yDate.getTime() - (yDate.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
    
    let lastLogDate = localStorage.getItem('lastLogDate');
    let currentStreak = parseInt(localStorage.getItem('currentStreak')) || 0;
    
    if (lastLogDate === today) {
        // Already logged today
        return;
    } else if (lastLogDate === yesterday) {
        // Continue streak
        currentStreak++;
    } else {
        // Reset streak (last log was more than a day ago)
        currentStreak = 1;
    }
    
    localStorage.setItem('lastLogDate', today);
    localStorage.setItem('currentStreak', currentStreak);
    updateStreakDisplay();
}

function updateStreakDisplay() {
    const streakCount = document.getElementById('streak-count');
    const streak = parseInt(localStorage.getItem('currentStreak')) || 0;
    if (streakCount) {
        streakCount.textContent = streak + ' days';
    }
}

function setStreakGoal() {
    const goalInput = document.getElementById('streak-goal').value;
    if (goalInput && goalInput > 0) {
        localStorage.setItem('streakGoal', goalInput);
        showModal('Goal Set!', `You've set a wellness goal of ${goalInput} consecutive days. Keep up the great work!`);
        updateGoalProgress();
    }
}

function updateGoalProgress() {
    const goalDiv = document.getElementById('goal-progress');
    const goal = parseInt(localStorage.getItem('streakGoal')) || 30;
    const streak = parseInt(localStorage.getItem('currentStreak')) || 0;
    const percentage = Math.min((streak / goal) * 100, 100);
    
    let html = `
        <div>
            <p><strong>Progress: ${streak} of ${goal} days</strong></p>
            <div style="background-color: #ddd; border-radius: 5px; overflow: hidden; height: 25px;">
                <div style="background: linear-gradient(90deg, #4CAF50, #8BC34A); width: ${percentage}%; height: 100%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 0.9rem;">
                    ${Math.round(percentage)}%
                </div>
            </div>
            ${streak >= goal ? '<p style="color: #4CAF50; font-weight: bold;">🎉 Goal Achieved! Set a new goal!</p>' : ''}
        </div>
    `;
    goalDiv.innerHTML = html;
}

// WELLNESS STATISTICS
function updateWellnessStats() {
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    const journal = JSON.parse(localStorage.getItem('journal')) || [];
    
    // Total Entries
    const totalEntries = document.getElementById('total-entries');
    if (totalEntries) {
        totalEntries.textContent = moodHistory.length + journal.length;
    }
    
    // Most Common Mood
    if (moodHistory.length > 0) {
        const moodCounts = {};
        moodHistory.forEach(entry => {
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        });
        
        const commonMood = Object.keys(moodCounts).reduce((a, b) => 
            moodCounts[a] > moodCounts[b] ? a : b
        );
        
        const commonMoodEl = document.getElementById('common-mood');
        const commonMoodCountEl = document.getElementById('common-mood-count');
        if (commonMoodEl && commonMoodCountEl) {
            const emoji = { Happy: '😊', Calm: '😌', Anxious: '😰', Stressed: '😟', Sad: '😢' };
            commonMoodEl.textContent = emoji[commonMood] || commonMood;
            commonMoodCountEl.textContent = `Logged ${moodCounts[commonMood]} times`;
        }
    }
    
    // Wellness Score
    updateWellnessScore();
    updateStreakDisplay();
    updateGoalProgress();
}

function updateWellnessScore() {
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    const moodValues = { Happy: 5, Calm: 4, Stressed: 2, Anxious: 1, Sad: 1 };
    
    let score = 0;
    if (moodHistory.length > 0) {
        const totalScore = moodHistory.reduce((sum, entry) => sum + (moodValues[entry.mood] || 0), 0);
        score = Math.round((totalScore / moodHistory.length / 5) * 100);
    }
    
    const scoreEl = document.getElementById('wellness-score');
    if (scoreEl) {
        scoreEl.textContent = score + '/100';
    }
}

// TREND CHART - WEEKLY/MONTHLY
function drawTrendChart(period = 'weekly') {
    const canvas = document.getElementById('mood-trend-chart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    
    // Get data for the period
    const now = new Date();
    let daysBack = 7;
    if (period === 'monthly') daysBack = 30;
    
    const dateGroups = {};
    for (let i = daysBack - 1; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        dateGroups[dateStr] = [];
    }
    
    moodHistory.forEach(entry => {
        if (dateGroups[entry.date]) {
            dateGroups[entry.date].push(entry.mood);
        }
    });
    
    // Prepare data
    const moodValues = { Happy: 5, Calm: 4, Stressed: 2, Anxious: 1, Sad: 1 };
    const labels = Object.keys(dateGroups);
    const data = labels.map(date => {
        if (dateGroups[date].length === 0) return 0;
        const avg = dateGroups[date].reduce((sum, mood) => sum + (moodValues[mood] || 0), 0) / dateGroups[date].length;
        return avg;
    });
    
    // Draw chart
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const padding = 50;
    const graphWidth = canvas.width - padding * 2;
    const graphHeight = canvas.height - padding * 2;
    const barWidth = graphWidth / labels.length;
    
    // Draw grid and labels
    ctx.strokeStyle = '#ddd';
    ctx.fillStyle = '#999';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    
    labels.forEach((label, index) => {
        const x = padding + index * barWidth + barWidth / 2;
        ctx.fillText(label.slice(5), x, canvas.height - 20);
    });
    
    // Draw bars
    data.forEach((value, index) => {
        const x = padding + index * barWidth + barWidth * 0.1;
        const height = (value / 5) * graphHeight;
        const y = canvas.height - padding - height;
        
        // Gradient color based on mood value
        if (value > 0) {
            const hue = (value / 5) * 120; // Green for high, red for low
            ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
            ctx.fillRect(x, y, barWidth * 0.8, height);
        }
    });
    
    // Draw axes
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padding, canvas.height - padding);
    ctx.lineTo(canvas.width - padding, canvas.height - padding);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(padding, canvas.height - padding);
    ctx.lineTo(padding, padding);
    ctx.stroke();
}

function displayMoodHistory() {
    const historyDiv = document.getElementById('mood-history');
    if (!historyDiv) return;
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    historyDiv.innerHTML = '<h4>Your Mood History</h4>';
    if (moodHistory.length === 0) {
        historyDiv.innerHTML += '<p>No moods logged yet.</p>';
    } else {
        const recentHistory = moodHistory.slice(-5).reverse();
        recentHistory.forEach(entry => {
            historyDiv.innerHTML += `
                <div class="history-item">
                    <span class="history-date">${entry.date}</span>
                    <span class="mood-badge">${entry.mood}</span>
                </div>`;
        });
    }
}

function drawMoodChart() {
    const canvas = document.getElementById('mood-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    const moodValues = { Happy: 5, Anxious: 2, Sad: 1, Stressed: 3, Calm: 4 };
    
    if (moodHistory.length === 0) {
        ctx.fillStyle = '#999';
        ctx.font = '14px Arial';
        ctx.fillText('No mood data to display', 150, 100);
        return;
    }
    
    const recentHistory = moodHistory.slice(-10);
    recentHistory.forEach((entry, index) => {
        const height = moodValues[entry.mood] * 20;
        ctx.fillStyle = '#6366F1';
        ctx.fillRect(index * 40, canvas.height - height, 35, height);
    });
}

function saveJournalEntry() {
    const entry = document.getElementById('journal-entry').value;
    if (entry.trim()) {
        const date = new Date().toLocaleDateString();
        let journal = JSON.parse(localStorage.getItem('journal')) || [];
        journal.push({ date, entry });
        localStorage.setItem('journal', JSON.stringify(journal));
        displayJournalHistory();
        document.getElementById('journal-entry').value = '';
        updateWellnessStats();
        showModal('Success', 'Journal entry saved!');
    } else {
        showModal('Error', 'Please write something before saving.');
    }
}

function displayJournalHistory() {
    const historyDiv = document.getElementById('journal-history');
    if (!historyDiv) return;
    const journal = JSON.parse(localStorage.getItem('journal')) || [];
    historyDiv.innerHTML = '<h4>Journal History</h4>';
    if (journal.length === 0) {
        historyDiv.innerHTML += '<p>No journal entries yet.</p>';
    } else {
        const recentJournal = journal.slice(-3).reverse();
        recentJournal.forEach(entry => {
            historyDiv.innerHTML += `
                <div class="journal-item">
                    <div class="journal-date">${entry.date}</div>
                    <div class="journal-text">${entry.entry.substring(0, 100)}${entry.entry.length > 100 ? '...' : ''}</div>
                </div>`;
        });
    }
}

function exportData() {
    const moodHistory = JSON.parse(localStorage.getItem('moodHistory')) || [];
    const journal = JSON.parse(localStorage.getItem('journal')) || [];
    
    // Create readable text content
    let textContent = '';
    textContent += '═══════════════════════════════════════════════════\n';
    textContent += '              MINDCARE - USER DATA EXPORT\n';
    textContent += '═══════════════════════════════════════════════════\n\n';
    
    textContent += 'Export Date: ' + new Date().toLocaleString() + '\n';
    textContent += '═══════════════════════════════════════════════════\n\n';
    
    // Wellness Stats
    textContent += '📊 WELLNESS STATISTICS\n';
    textContent += '───────────────────────────────────────────────────\n';
    textContent += 'Total Mood Entries: ' + moodHistory.length + '\n';
    textContent += 'Total Journal Entries: ' + journal.length + '\n';
    textContent += 'Current Streak: ' + (localStorage.getItem('currentStreak') || 0) + ' days\n';
    textContent += '═══════════════════════════════════════════════════\n\n';
    
    // Mood History Section
    textContent += '📊 MOOD HISTORY\n';
    textContent += '───────────────────────────────────────────────────\n';
    
    if (moodHistory.length === 0) {
        textContent += 'No mood logs recorded yet.\n';
    } else {
        moodHistory.forEach((entry, index) => {
            textContent += `${index + 1}. Date: ${entry.date} | Mood: ${entry.mood}\n`;
        });
        
        // Calculate mood statistics
        const moodCounts = {};
        moodHistory.forEach(entry => {
            moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        });
        
        textContent += '\n📈 MOOD STATISTICS\n';
        textContent += '───────────────────────────────────────────────────\n';
        Object.keys(moodCounts).forEach(mood => {
            const percentage = ((moodCounts[mood] / moodHistory.length) * 100).toFixed(1);
            textContent += `${mood}: ${moodCounts[mood]} times (${percentage}%)\n`;
        });
    }
    
    textContent += '\n═══════════════════════════════════════════════════\n\n';
    
    // Journal Section
    textContent += '📝 JOURNAL ENTRIES\n';
    textContent += '───────────────────────────────────────────────────\n';
    
    if (journal.length === 0) {
        textContent += 'No journal entries recorded yet.\n';
    } else {
        journal.forEach((entry, index) => {
            textContent += `Entry #${index + 1}\n`;
            textContent += `Date: ${entry.date}\n`;
            textContent += '─────────────────────────────────────────────────\n';
            textContent += entry.entry + '\n';
            textContent += '\n═══════════════════════════════════════════════════\n\n';
        });
    }
    
    textContent += '═══════════════════════════════════════════════════\n';
    textContent += 'This is your personal MindCare data export.\n';
    textContent += 'Keep it safe and private.\n';
    textContent += '═══════════════════════════════════════════════════\n';
    
    // Create and download text file
    const dataBlob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MindCare-Data-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showModal('Export Successful', 'Your data has been downloaded as a text file: MindCare-Data-' + new Date().toISOString().split('T')[0] + '.txt');
}

function confirmClearHistory() {
    const confirmBtn = document.getElementById('modal-confirm-btn');
    if (confirmBtn) {
        confirmBtn.dataset.action = 'clearHistory';
    }
    showModal(
        'Clear All History', 
        'Are you sure you want to delete all mood logs and journal entries? This action cannot be undone.',
        true
    );
}

function clearAllHistory() {
    // Remove stored data keys used by the dashboard
    const keysToRemove = ['moodHistory', 'journal', 'lastLogDate', 'currentStreak', 'streakGoal'];
    keysToRemove.forEach(k => localStorage.removeItem(k));

    // Reset UI sections
    const moodHistoryDiv = document.getElementById('mood-history');
    if (moodHistoryDiv) moodHistoryDiv.innerHTML = '<h4>Your Mood History</h4><p>No moods logged yet.</p>';

    const journalHistoryDiv = document.getElementById('journal-history');
    if (journalHistoryDiv) journalHistoryDiv.innerHTML = '<h4>Journal History</h4><p>No journal entries yet.</p>';

    const wellnessScoreEl = document.getElementById('wellness-score');
    if (wellnessScoreEl) wellnessScoreEl.textContent = '0/100';

    const streakCountEl = document.getElementById('streak-count');
    if (streakCountEl) streakCountEl.textContent = '0 days';

    const totalEntriesEl = document.getElementById('total-entries');
    if (totalEntriesEl) totalEntriesEl.textContent = '0';

    const commonMoodEl = document.getElementById('common-mood');
    const commonMoodCountEl = document.getElementById('common-mood-count');
    if (commonMoodEl) commonMoodEl.textContent = '-';
    if (commonMoodCountEl) commonMoodCountEl.textContent = 'No data yet';

    // Reset goal progress UI
    updateGoalProgress();

    // Clear small charts/canvases
    const clearCanvas = (id, emptyText) => {
        const c = document.getElementById(id);
        if (!c) return;
        const ctx = c.getContext && c.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.fillStyle = '#999';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(emptyText, c.width / 2, c.height / 2);
    };
    clearCanvas('mood-chart', 'No mood data to display');
    clearCanvas('mood-trend-chart', 'No mood trend data');

    // Ensure internal state functions reflect cleared data
    drawMoodChart();
    drawTrendChart('weekly');
    updateWellnessStats();
    updateStreakDisplay();

    // Close confirmation modal and show success
    closeModal();
    showModal('Success', 'All dashboard history has been cleared.');
}

function updateGreeting() {
    const container = document.getElementById('dashboard-welcome');
    if (!container) return;
    
    const hour = new Date().getHours();
    let greeting = 'Hello';
    if (hour < 12) greeting = 'Good Morning';
    else if (hour < 18) greeting = 'Good Afternoon';
    else greeting = 'Good Evening';
    
    const user = localStorage.getItem('mindcare_currentUser') || 'Friend';
    
    container.innerHTML = `
        <h2>${greeting}, ${user}! 👋</h2>
        <p>Ready to check in with yourself today?</p>
    `;
}

function loadDashboard() {
    displayMoodHistory();
    drawMoodChart();
    displayJournalHistory();
    updateWellnessStats();
    drawTrendChart('weekly');
    updateGreeting();
}