/**
 * FACULTY DASHBOARD - Profile and Settings
 */

document.addEventListener('DOMContentLoaded', () => {
    Logger.info('Page', 'Faculty Dashboard loaded');
    
    setupUI();
    setupTabNavigation();
    loadProfileData();
});

// ===== SETUP & INITIALIZATION =====
function setupUI() {
    updateNavigation();
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('navLogoutBtn').addEventListener('click', handleLogout);
    
    // Update Details Form
    document.getElementById('updateDetailsForm').addEventListener('submit', handleUpdateDetails);
    
    // Email field - real-time validation on input
    document.getElementById('updateEmail').addEventListener('input', () => {
        const value = document.getElementById('updateEmail').value.trim();
        console.log('Email input:', value);
        if (value) {
            // If there's a value, validate the format
            validateOptionalField('updateEmail', 'email');
        } else {
            // If empty, just clear error
            clearFieldError('updateEmail');
        }
        updateButtonState();
    });
    
    // Email field - validate on blur too
    document.getElementById('updateEmail').addEventListener('blur', () => validateOptionalField('updateEmail', 'email'));
    
    // Phone field - real-time validation on input
    document.getElementById('updatePhone').addEventListener('input', () => {
        const value = document.getElementById('updatePhone').value.trim();
        console.log('Phone input:', value);
        if (value) {
            // If there's a value, validate the format
            validateOptionalField('updatePhone', 'phoneNumber');
        } else {
            // If empty, just clear error
            clearFieldError('updatePhone');
        }
        updateButtonState();
    });
    
    // Phone field - validate on blur too
    document.getElementById('updatePhone').addEventListener('blur', () => validateOptionalField('updatePhone', 'phoneNumber'));
    
    // Initialize button state
    updateButtonState();
}

function setupTabNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const tabName = item.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all nav items
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // Show selected tab
    document.getElementById(tabName + 'Tab').classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
}

// ===== FIELD VALIDATION =====
function clearFieldError(inputId) {
    const input = document.getElementById(inputId);
    const errorId = inputId + 'Error';
    
    // Clear error styling - user is typing so be encouraging
    document.getElementById(errorId).textContent = '';
    input.classList.remove('error');
}

function validateField(inputId, fieldName) {
    const input = document.getElementById(inputId);
    const errorId = inputId + 'Error';
    const value = input.value.trim();
    
    if (!value) {
        document.getElementById(errorId).textContent = 'This field is required';
        input.classList.add('error');
        return false;
    }
    
    const validator = Validator.validateField(fieldName, value);
    
    if (!validator.isValid) {
        document.getElementById(errorId).textContent = validator.errors[0];
        input.classList.add('error');
        return false;
    }
    
    document.getElementById(errorId).textContent = '';
    input.classList.remove('error');
    return true;
}

function validateOptionalField(inputId, fieldName) {
    const input = document.getElementById(inputId);
    const errorId = inputId + 'Error';
    const value = input.value.trim();
    
    console.log(`Validating ${fieldName}:`, value);
    
    // If field is empty, that's OK (optional)
    if (!value) {
        console.log(`${fieldName} is empty - OK (optional)`);
        document.getElementById(errorId).textContent = '';
        input.classList.remove('error');
        return true;
    }
    
    // If field has value, validate format
    const validator = Validator.validateField(fieldName, value);
    console.log(`${fieldName} validation result:`, validator);
    
    if (!validator.isValid) {
        console.log(`${fieldName} is invalid - showing error:`, validator.errors[0]);
        document.getElementById(errorId).textContent = validator.errors[0];
        input.classList.add('error');
        return false;
    }
    
    console.log(`${fieldName} is valid - clearing error`);
    document.getElementById(errorId).textContent = '';
    input.classList.remove('error');
    return true;
}

function updateButtonState() {
    const emailValue = document.getElementById('updateEmail').value.trim();
    const phoneValue = document.getElementById('updatePhone').value.trim();
    const btn = document.getElementById('updateDetailsBtn');
    
    // Disable button if both fields are empty
    if (!emailValue && !phoneValue) {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
        btn.title = 'Provide at least one detail (Email or Phone) to update';
    } else {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
        btn.title = 'Provide at least one detail to update';
    }
}

function validateConfirmPassword() {
    const newPass = document.getElementById('newPassword').value;
    const confirmPass = document.getElementById('confirmPassword').value;
    const error = document.getElementById('confirmPasswordError');
    const input = document.getElementById('confirmPassword');
    
    if (!confirmPass) {
        error.textContent = 'Please confirm password';
        input.classList.add('error');
        return false;
    }
    
    if (newPass !== confirmPass) {
        error.textContent = 'Passwords do not match';
        input.classList.add('error');
        return false;
    }
    
    error.textContent = '';
    input.classList.remove('error');
    return true;
}

// ===== LOAD PROFILE DATA =====
async function loadProfileData() {
    try {
        UIHelper.showSpinner();
        
        const user = AuthManager.getUser();
        const userId = AuthManager.getUserId();
        
        Logger.info('Profile', `Loading profile for faculty ${userId}`);
        console.log('🔵 Step 1: authUser from localStorage:', user);
        
        // Fetch complete faculty data from backend
        const response = await APIManager.getSingleFaculty(userId);
        
        console.log('🟢 Step 2: Full API Response:', response);
        console.log('🟡 Step 3: response.success?', response?.success);
        console.log('🟡 Step 3: response.data?', response?.data);
        
        let completeUser = user; // Start with auth data
        
        if (response && response.success && response.data) {
            // The response.data is the enriched faculty object from backend
            completeUser = {
                ...user,
                ...response.data
            };
            console.log('🟣 Step 4: Merged completeUser:', completeUser);
            Logger.success('Profile', 'Faculty data loaded from API');
        } else {
            console.log('🔴 Step 4: API response not successful or no data');
            if (response && !response.success) {
                Logger.warning('Profile', `Failed to load faculty data: ${response.message}`);
            }
        }
        
        console.log('🟠 Step 5: About to display this user data:', completeUser);
        displayProfileData(completeUser);
        populateUpdateForm(completeUser);
        
    } catch (error) {
        console.log('🔴 ERROR in loadProfileData:', error);
        Logger.error('Profile Loading', error.message);
    } finally {
        UIHelper.hideSpinner();
    }
}

function displayProfileData(user) {
    console.log('🎯 displayProfileData called with user:', user);
    
    if (!user) {
        console.log('🔴 WARNING: user object is null/undefined!');
        return;
    }
    
    const setField = (elementId, value) => {
        const element = document.getElementById(elementId);
        if (!element) {
            console.log(`⚠️ Element not found: ${elementId}`);
            return;
        }
        element.textContent = value || 'N/A';
        console.log(`✅ Set ${elementId} = ${value || 'N/A'}`);
    };
    
    setField('profileFacultyId', user.id);
    setField('profileName', user.name);
    setField('profileEmail', user.email);
    setField('profilePhone', user.phoneNumber);
    setField('profileDepartment', user.department);
    setField('profileDesignation', user.designation);
    setField('profileSpecialization', user.specialization);
    
    Logger.info('Profile', `Loaded profile: ${user.email}, phone: ${user.phoneNumber}, name: ${user.name}`);
}

function populateUpdateForm(user) {
    document.getElementById('updateEmail').value = user.email || '';
    document.getElementById('updatePhone').value = user.phoneNumber || '';
    // Store user data for later use
    window.facultyUserData = user;
}

// ===== UPDATE DETAILS =====
async function handleUpdateDetails(e) {
    e.preventDefault();
    
    const emailValue = document.getElementById('updateEmail').value.trim();
    const phoneValue = document.getElementById('updatePhone').value.trim();
    
    // Ensure at least one field is provided
    if (!emailValue && !phoneValue) {
        UIHelper.showToast('Please provide at least one field (Email or Phone)', 'error');
        return;
    }
    
    // Validate only the fields that have values
    if (emailValue && !validateOptionalField('updateEmail', 'email')) {
        UIHelper.showToast('Please fix the form errors', 'error');
        return;
    }
    
    if (phoneValue && !validateOptionalField('updatePhone', 'phoneNumber')) {
        UIHelper.showToast('Please fix the form errors', 'error');
        return;
    }
    
    const updateData = {};
    if (emailValue) updateData.email = emailValue;
    if (phoneValue) updateData.phoneNumber = phoneValue;
    
    try {
        UIHelper.disableButton(document.getElementById('updateDetailsBtn'));
        const userId = AuthManager.getUserId();
        
        Logger.info('Update Details', `Updating details for ${userId}`);
        
        const response = await APIManager.updateMyDetails(userId, updateData);
        
        if (!response.success) {
            const errorMsg = response.warning || response.message || 'Failed to update details';
            const lowerMsg = errorMsg.toLowerCase();
            const displayMsg = (lowerMsg.includes('email') || lowerMsg.includes('phone') || lowerMsg.includes('duplicate') || lowerMsg.includes('already')) 
                ? `${errorMsg}\n\nPlease use a different email and phone number.`
                : errorMsg;
            UIHelper.showToast(displayMsg, 'error');
            UIHelper.enableButton(document.getElementById('updateDetailsBtn'));
            return;
        }
        
        // Update stored user data in localStorage
        const user = AuthManager.getUser();
        const updatedUser = { ...user, ...updateData };
        localStorage.setItem(AuthManager.USER_KEY, JSON.stringify(updatedUser));
        
        UIHelper.showToast('Details updated successfully!', 'success');
        displayProfileData(updatedUser);
        
    } catch (error) {
        Logger.error('Update Details', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
    } finally {
        updateButtonState();
    }
}


// ===== NAVIGATION =====
function updateNavigation() {
    const navButtons = document.getElementById('navButtons');
    const navUser = document.getElementById('navUser');
    
    if (AuthManager.isLoggedIn()) {
        console.log('[updateNavigation] User is logged in, setting up UI');
        navButtons.style.display = 'none';
        navUser.style.display = 'flex';
        
        // Add night mode button when navUser is displayed
        const existingBtn = document.getElementById('nightModeBtn');
        console.log('[updateNavigation] Existing button found:', existingBtn ? 'Yes' : 'No');
        if (!existingBtn) {
            console.log('[updateNavigation] Creating night mode button');
            const nightModeBtn = document.createElement('button');
            nightModeBtn.id = 'nightModeBtn';
            nightModeBtn.className = 'btn btn-secondary night-mode-btn';
            const isDarkMode = document.body.classList.contains('dark-mode');
            nightModeBtn.innerHTML = isDarkMode ? '☀️ Light Mode' : '🌙 Night Mode';
            nightModeBtn.style.marginRight = '0.5rem';
            nightModeBtn.style.marginLeft = '0.5rem';
            nightModeBtn.onclick = (e) => {
                e.preventDefault();
                toggleNightMode();
            };
            console.log('[updateNavigation] Inserting button into navUser');
            navUser.insertBefore(nightModeBtn, navUser.firstChild);
            console.log('[updateNavigation] Button inserted successfully, navUser children:', navUser.children.length);
        }
        
        const user = AuthManager.getUser();
        document.getElementById('userRole').textContent = AuthManager.getRole();
        
        // Try to get name from stored user data or fetch from API
        const storedName = localStorage.getItem('faculty_name');
        if (storedName) {
            document.getElementById('userName').textContent = storedName;
        } else {
            // Fetch faculty data to get the name
            if (user?.id) {
                APIManager.getSingleFaculty(user.id).then(response => {
                    if (response.success && response.data) {
                        const name = response.data.name || user?.email || 'User';
                        document.getElementById('userName').textContent = name;
                        localStorage.setItem('faculty_name', name);
                    }
                }).catch(() => {
                    document.getElementById('userName').textContent = user?.email || 'User';
                });
            } else {
                document.getElementById('userName').textContent = user?.email || 'User';
            }
        }
    } else {
        navButtons.style.display = 'flex';
        navUser.style.display = 'none';
    }
}

// ===== LOGOUT =====
async function handleLogout() {
    try {
        const userId = AuthManager.getUserId();
        await APIManager.logout(userId);
        AuthManager.logout();
        UIHelper.showToast('Logged out successfully', 'success');
        setTimeout(() => window.location.href = 'index.html', 500);
    } catch (error) {
        Logger.error('Logout', error.message);
    }
}
