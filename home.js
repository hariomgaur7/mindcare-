// home.js - Authentication + dark-mode + modal helpers
// NOTE: This is client-side only (localStorage). Not secure for real apps.

const USERS_KEY = 'mindcare_users';
const CURRENT_USER_KEY = 'mindcare_currentUser';
const USER_DATA_KEYS = ['moodHistory','journal','lastLogDate','currentStreak','streakGoal'];

function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
    catch { return {}; }
}
function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }
function getCurrentUser() { return localStorage.getItem(CURRENT_USER_KEY) || null; }
function setCurrentUser(u) { if (u) localStorage.setItem(CURRENT_USER_KEY, u); else localStorage.removeItem(CURRENT_USER_KEY); }

function userKey(username, key) { return `user_${username}_${key}`; }

function loadUserIntoSession(username) {
    if (!username) return;
    USER_DATA_KEYS.forEach(k => {
        const stored = localStorage.getItem(userKey(username, k));
        if (stored !== null) localStorage.setItem(k, stored);
        else localStorage.removeItem(k);
    });
    // Update UI hooks used elsewhere
    if (typeof loadDashboard === 'function') loadDashboard();
    if (typeof updateWellnessStats === 'function') updateWellnessStats();
}

function saveSessionToUser(username) {
    if (!username) return;
    USER_DATA_KEYS.forEach(k => {
        const val = localStorage.getItem(k);
        if (val !== null) localStorage.setItem(userKey(username, k), val);
        else localStorage.removeItem(userKey(username, k));
    });
}

function registerUser(username, password) {
    username = username.trim();
    if (!username || !password) return { ok: false, msg: 'Username and password required.' };
    const users = getUsers();
    if (users[username]) return { ok: false, msg: 'Username already exists.' };
    users[username] = { pass: btoa(password) }; // obfuscation only
    saveUsers(users);
    // initialize empty per-user data
    USER_DATA_KEYS.forEach(k => localStorage.removeItem(userKey(username, k)));
    return { ok: true };
}

function loginUser(username, password) {
    const users = getUsers();
    const u = users[username];
    if (!u) return { ok: false, msg: 'User not found.' };
    if (u.pass !== btoa(password)) return { ok: false, msg: 'Incorrect password.' };
    // Save any existing session to previous user
    const prev = getCurrentUser();
    if (prev && prev !== username) saveSessionToUser(prev);
    setCurrentUser(username);
    loadUserIntoSession(username);
    updateAuthUI();
    return { ok: true };
}

function logoutUser() {
    const cur = getCurrentUser();
    if (cur) saveSessionToUser(cur);
    // Clear session keys so pages revert to "no user" state
    USER_DATA_KEYS.forEach(k => localStorage.removeItem(k));
    setCurrentUser(null);
    updateAuthUI();
    // refresh UI
    if (typeof loadDashboard === 'function') loadDashboard();
    if (typeof updateWellnessStats === 'function') updateWellnessStats();
    
    // Kick to home if currently on dashboard
    const activeEl = document.querySelector('.section-content.active-section');
    if (activeEl && activeEl.id === 'dashboard-section') {
        switchTab('home');
    } else {
        checkAuth(); // Redirect if we are on a protected page
    }
}

function updateAuthUI() {
    const loginBtn = document.querySelector('.login-btn');
    const cur = getCurrentUser();
    if (loginBtn) {
        if (cur) {
            loginBtn.style.display = '';
            loginBtn.textContent = `${cur} (Logout)`;
            loginBtn.onclick = () => {
                if (confirm('Logout?')) logoutUser();
            };
        } else {
            // show sign-in for guests
            loginBtn.style.display = '';
            loginBtn.textContent = 'Sign In';
            loginBtn.onclick = showAuthModal;
        }
    }
}

function checkAuth() {
    const cur = getCurrentUser();
    // In SPA mode, we check auth when switching tabs, not on page load path
    // But if we are already on a protected section (e.g. via hash), check it.
    const hash = window.location.hash.replace('#', '') || 'home';
    const protectedSections = ['dashboard'];
    
    if (protectedSections.includes(hash) && !cur) {
        switchTab('home');
        showAuthModal();
    }
}

function setupNavigation() {
    const navLinks = document.querySelectorAll('.main-nav a[data-section]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.getAttribute('data-section');
            
            // Auth Check
            const protectedSections = ['dashboard'];
            if (protectedSections.includes(section) && !getCurrentUser()) {
                showAuthModal();
                return;
            }
            
            switchTab(section);
        });
    });
}

function switchTab(sectionId) {
    // Centralized auth check: only dashboard requires login
    if (sectionId === 'dashboard' && !getCurrentUser()) {
        showAuthModal();
        return;
    }

    // Update URL hash to sync state
    if (window.history.pushState) {
        window.history.pushState(null, null, '#' + sectionId);
    }

    // Hide all sections
    document.querySelectorAll('.section-content').forEach(el => el.classList.remove('active-section'));
    
    // Check if target exists (prevents errors on standalone pages like community.html)
    const target = document.getElementById(sectionId + '-section');
    if (!target) return;

    // Show target
    target.classList.add('active-section');
    
    // Update Nav
    document.querySelectorAll('.main-nav a').forEach(el => {
        el.classList.remove('active-tab');
        if (el.getAttribute('data-section') === sectionId) el.classList.add('active-tab');
    });
    
    // Update Body Class for Backgrounds
    document.body.className = sectionId; 
    if (localStorage.getItem('darkMode') === 'true') document.body.classList.add('dark-mode');
    
    // Refresh specific components if needed
    if (sectionId === 'dashboard' && typeof loadDashboard === 'function') loadDashboard();
}

// Modal helpers (use existing modal structure)
function showModal(title, text, showActions = false) {
    const modal = document.getElementById('modal');
    const titleEl = document.getElementById('modal-title');
    const textEl = document.getElementById('modal-text');
    const actionsEl = document.getElementById('modal-actions');
    if (!modal || !titleEl || !textEl) return;
    titleEl.textContent = title;
    // allow HTML in text for longer content
    textEl.innerHTML = text;
    if (actionsEl) actionsEl.style.display = showActions ? 'block' : 'none';
    modal.style.display = 'block';
}
function closeModal() {
    const modal = document.getElementById('modal');
    if (modal) modal.style.display = 'none';
}

// Special auth modal with form
function showAuthModal(e) {
    const modal = document.getElementById('modal');
    const titleEl = document.getElementById('modal-title');
    const textEl = document.getElementById('modal-text');
    if (!modal || !titleEl || !textEl) return;

    titleEl.textContent = 'Welcome Back';
    textEl.innerHTML = `
        <div class="login-mascot">
            <div class="mascot-head">
                <div class="mascot-eye left"></div>
                <div class="mascot-eye right"></div>
                <div class="mascot-mouth"></div>
            </div>
        </div>
        <div class="auth-form">
            <input id="auth-username" class="auth-input" placeholder="Username" autocomplete="off" />
            <input id="auth-password" class="auth-input" type="password" placeholder="Password" />
            <div class="auth-actions">
                <button id="auth-login" class="auth-btn fill">Login</button>
                <button id="auth-register" class="auth-btn outline">Register</button>
            </div>
            <div id="auth-feedback"></div>
        </div>
    `;
    const actionsEl = document.getElementById('modal-actions');
    if (actionsEl) actionsEl.style.display = 'none';
    modal.style.display = 'block';

    // Mascot Animation Logic
    const passInput = document.getElementById('auth-password');
    const userInput = document.getElementById('auth-username');
    const mascotHead = document.querySelector('.mascot-head');

    if (passInput && mascotHead) {
        passInput.addEventListener('focus', () => mascotHead.classList.add('eyes-closed'));
        passInput.addEventListener('blur', () => mascotHead.classList.remove('eyes-closed'));
    }
    if (userInput && mascotHead) {
        userInput.addEventListener('focus', () => mascotHead.classList.remove('eyes-closed'));
    }

    // Animation: Pop from button
    const content = modal.querySelector('.modal-content');
    if (content) {
        let anim = 'slideUp 0.3s ease-out'; // default fallback
        let origin = 'center';

        // Check if triggered by click on login button
        if (e && e.target) {
            const btn = e.target.closest ? e.target.closest('.login-btn') : null;
            if (btn) {
                const btnRect = btn.getBoundingClientRect();
                const contentRect = content.getBoundingClientRect();
                
                // Calculate center of button relative to the modal content
                const x = (btnRect.left + btnRect.width / 2) - contentRect.left;
                const y = (btnRect.top + btnRect.height / 2) - contentRect.top;
                
                origin = `${x}px ${y}px`;
                anim = 'modalPopFromButton 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards';
            }
        }
        content.style.transformOrigin = origin;
        content.style.animation = 'none';
        content.offsetHeight; // trigger reflow
        content.style.animation = anim;
    }

    // bind
    document.getElementById('auth-login').addEventListener('click', () => {
        const u = document.getElementById('auth-username').value.trim();
        const p = document.getElementById('auth-password').value;
        const res = loginUser(u, p);
        const fb = document.getElementById('auth-feedback');
        if (res.ok) {
            fb.style.color = 'green'; fb.textContent = 'Logged in.';
            closeModal();
        } else { fb.style.color = '#b00'; fb.textContent = res.msg; }
    });
    document.getElementById('auth-register').addEventListener('click', () => {
        const u = document.getElementById('auth-username').value.trim();
        const p = document.getElementById('auth-password').value;
        const res = registerUser(u, p);
        const fb = document.getElementById('auth-feedback');
        if (res.ok) {
            fb.style.color = 'green'; fb.textContent = 'Registered. You can login now.';
        } else { fb.style.color = '#b00'; fb.textContent = res.msg; }
    });
}

// load session if current user present on page load
document.addEventListener('DOMContentLoaded', () => {
    setupNavigation();
    checkAuth();

    // Auto-open login modal if redirected with ?login=true
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('login') === 'true') {
        showAuthModal();
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    // Dark mode toggle (existing)
    const darkModeToggle = document.getElementById('dark-mode-toggle');
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) darkModeToggle.textContent = '☀️';
    }
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-mode');
            const isDark = document.body.classList.contains('dark-mode');
            localStorage.setItem('darkMode', isDark);
            darkModeToggle.textContent = isDark ? '☀️' : '🌙';
        });
    }

    // wire login button
    const loginBtn = document.querySelector('.login-btn');
    if (loginBtn) loginBtn.addEventListener('click', showAuthModal);

    // initialize auth UI and load current user's session into global keys
    const current = getCurrentUser();
    updateAuthUI();
    if (current) loadUserIntoSession(current);
    
    // Initial Tab Load
    const hash = window.location.hash.replace('#', '');
    // Only run SPA routing if we are in the main app container
    if (document.querySelector('.section-content')) {
        if (hash && document.getElementById(hash + '-section')) {
            switchTab(hash);
        } else {
            switchTab('home');
        }
    }
});