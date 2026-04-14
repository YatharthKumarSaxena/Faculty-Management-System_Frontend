/**
 * NIGHT MODE - Dark Mode Toggle
 */

const NIGHT_MODE_KEY = 'faculty_night_mode';

function initializeNightMode() {
    // Check if dark mode was previously enabled
    const isDarkMode = localStorage.getItem(NIGHT_MODE_KEY) === 'true';
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        updateNightModeButton();
    }
    
    // Add toggle button to navbar
    addNightModeToggle();
}

function addNightModeToggle() {
    const navbar = document.querySelector('.navbar-container');
    if (!navbar) return;
    
    // For homepage login page - use nav-buttons
    let navContainer = document.querySelector('.nav-buttons');
    
    // Only add to nav-buttons if it's currently visible (not logged in yet)
    if (navContainer && window.getComputedStyle(navContainer).display !== 'none') {
        if (!document.getElementById('nightModeBtn')) {
            const nightModeBtn = document.createElement('button');
            nightModeBtn.id = 'nightModeBtn';
            nightModeBtn.className = 'btn btn-secondary night-mode-btn';
            nightModeBtn.innerHTML = '🌙 Night Mode';
            nightModeBtn.style.marginLeft = '1rem';
            nightModeBtn.onclick = toggleNightMode;
            navContainer.insertBefore(nightModeBtn, navContainer.firstChild);
        }
    }
}

function toggleNightMode() {
    const isDarkMode = document.body.classList.toggle('dark-mode');
    localStorage.setItem(NIGHT_MODE_KEY, isDarkMode);
    updateNightModeButton();
}

function updateNightModeButton() {
    const btn = document.getElementById('nightModeBtn');
    if (btn) {
        const isDarkMode = document.body.classList.contains('dark-mode');
        btn.innerHTML = isDarkMode ? '☀️ Light Mode' : '🌙 Night Mode';
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initializeNightMode);

// Also initialize immediately in case DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeNightMode);
} else {
    initializeNightMode();
}
