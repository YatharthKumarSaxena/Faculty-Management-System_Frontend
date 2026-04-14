/**
 * LOGIN PAGE - Authentication
 */

document.addEventListener('DOMContentLoaded', () => {
    Logger.info('Page', 'Login page loaded');
    setupLoginForm();
});

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const togglePasswordBtn = document.getElementById('togglePassword');
    
    // Check if elements exist
    if (!emailInput || !passwordInput) {
        console.error('Login form elements not found');
        return;
    }
    
    // Clear errors on input
    emailInput.addEventListener('input', () => {
        document.getElementById('emailError').textContent = '';
        emailInput.classList.remove('error');
    });
    
    // Validate on blur
    emailInput.addEventListener('blur', () => {
        if (emailInput.value.trim()) {
            validateEmail();
        }
    });
    
    passwordInput.addEventListener('blur', validatePassword);
    
    // Password visibility toggle
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (passwordInput.type === 'password') {
                passwordInput.type = 'text';
                togglePasswordBtn.textContent = '🙈';
            } else {
                passwordInput.type = 'password';
                togglePasswordBtn.textContent = '👁️';
            }
        });
    }
    
    loginForm.addEventListener('submit', handleLogin);
}

// Email validation only

function validateEmail() {
    const input = document.getElementById('email');
    const error = document.getElementById('emailError');
    const value = input.value.trim();
    
    if (!value) {
        error.textContent = 'Email is required';
        input.classList.add('error');
        return false;
    }
    
    // Use regex from config file
    const emailRegex = RegexPatterns.email;
    
    if (emailRegex.test(value)) {
        error.textContent = '';
        input.classList.remove('error');
        return true;
    }
    
    error.textContent = 'Please enter a valid email (e.g., user@domain.com)';
    input.classList.add('error');
    return false;
}

function validatePassword() {
    const input = document.getElementById('password');
    const error = document.getElementById('passwordError');
    const value = input.value.trim();
    
    if (!value) {
        error.textContent = 'Password is required';
        input.classList.add('error');
        return false;
    }
    
    error.textContent = '';
    input.classList.remove('error');
    return true;
}

async function handleLogin(e) {
    e.preventDefault();
    
    const emailValue = document.getElementById('email').value.trim();
    const passwordValue = document.getElementById('password').value.trim();
    
    // Validate email
    if (!validateEmail()) {
        UIHelper.showToast('Please enter a valid email', 'error');
        return;
    }
    
    // Validate password
    if (!validatePassword()) {
        UIHelper.showToast('Please enter a password', 'error');
        return;
    }
    
    const email = emailValue;
    const password = passwordValue;
    
    try {
        UIHelper.disableButton(document.getElementById('loginBtn'), 'Logging in...');
        Logger.info('Auth', 'Attempting login');
        
        const response = await APIManager.login(email, password);
        
        if (!response.success) {
            // Show specific error from 'warning' field if available
            const errorMsg = response.warning || response.message || 'Login failed';
            UIHelper.showToast(errorMsg, 'error');
            Logger.error('Login', errorMsg);
            UIHelper.enableButton(document.getElementById('loginBtn'), 'Login');
            return;
        }
        
        if (!response.user) {
            UIHelper.showToast('Invalid server response', 'error');
            UIHelper.enableButton(document.getElementById('loginBtn'), 'Login');
            return;
        }
        
        // Store user info directly in localStorage
        localStorage.setItem(AuthManager.USER_KEY, JSON.stringify(response.user));
        localStorage.setItem(AuthManager.TOKEN_KEY, 'auth_token');
        
        // Fetch faculty details to get the name
        try {
            const facultyResponse = await APIManager.getSingleFaculty(response.user.id);
            if (facultyResponse.success && facultyResponse.data?.name) {
                localStorage.setItem('faculty_name', facultyResponse.data.name);
            }
        } catch (e) {
            Logger.error('Fetch Faculty Name', e.message);
        }
        
        UIHelper.showToast('Login successful! Redirecting...', 'success');
        Logger.success('Auth', `Login successful - ${response.user.role}`);
        
        // Redirect based on role
        setTimeout(() => {
            const role = response.user.role || 'faculty';
            if (role === 'Administrator') {
                window.location.href = 'admin-dashboard.html';
            } else {
                window.location.href = 'faculty-dashboard.html';
            }
        }, 500);
        
    } catch (error) {
        Logger.error('Login Error', error.message);
        const errorMsg = error.message || 'Login failed';
        UIHelper.showToast('Login failed: ' + errorMsg, 'error');
        UIHelper.enableButton(document.getElementById('loginBtn'), 'Login');
    }
        UIHelper.enableButton(document.getElementById('loginBtn'), 'Login');
}
