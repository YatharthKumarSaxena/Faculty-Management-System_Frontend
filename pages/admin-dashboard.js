/**
 * ADMIN DASHBOARD - Faculty Management Operations
 */

let currentPage = 1;
let currentLimit = 10;
let selectedFacultyId = null;

document.addEventListener('DOMContentLoaded', () => {
    Logger.info('Page', 'Admin Dashboard loaded');
    
    // Check if user is admin
    if (!AuthManager.isAdmin()) {
        UIHelper.showToast('Access denied. Admin only.', 'error');
        setTimeout(() => window.location.href = 'index.html', 1000);
        return;
    }
    
    setupUI();
    setupTabNavigation();
    populateEnums();
});

// ===== SETUP & INITIALIZATION =====
function setupUI() {
    updateNavigation();
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('navLogoutBtn').addEventListener('click', handleLogout);
    
    // Pagination
    document.getElementById('limitSelect').addEventListener('change', (e) => {
        currentLimit = parseInt(e.target.value);
        currentPage = 1;
        loadAllFaculties();
    });
    document.getElementById('prevBtn').addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            loadAllFaculties();
        }
    });
    document.getElementById('nextBtn').addEventListener('click', () => {
        currentPage++;
        loadAllFaculties();
    });
    
    // Create Faculty Form
    document.getElementById('createFacultyForm').addEventListener('submit', handleCreateFaculty);
    
    // Clear errors on input (as user types) - but don't validate yet
    document.getElementById('createName').addEventListener('input', () => clearFieldError('createName'));
    document.getElementById('createEmail').addEventListener('input', () => clearFieldError('createEmail'));
    document.getElementById('createPhone').addEventListener('input', () => clearFieldError('createPhone'));
    document.getElementById('createPassword').addEventListener('input', () => clearFieldError('createPassword'));
    document.getElementById('createConfirmPassword').addEventListener('input', () => clearFieldError('createConfirmPassword'));
    document.getElementById('createSpecialization').addEventListener('input', () => clearFieldError('createSpecialization'));
    
    // Validate on blur (when user finishes typing)
    document.getElementById('createName').addEventListener('blur', () => validateField('createName', 'name'));
    document.getElementById('createEmail').addEventListener('blur', () => validateField('createEmail', 'email'));
    document.getElementById('createPhone').addEventListener('blur', () => validateField('createPhone', 'phoneNumber'));
    document.getElementById('createPassword').addEventListener('blur', () => validateField('createPassword', 'password'));
    document.getElementById('createConfirmPassword').addEventListener('blur', validateCreatePasswordConfirm);
    document.getElementById('createSpecialization').addEventListener('blur', () => validateField('createSpecialization', 'specialization'));
    
    // Search Form
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('resetSearchBtn').addEventListener('click', handleResetSearch);
    
    // Populate search department dropdown
    const departments = Enums.Department || [];
    const searchDeptSelect = document.getElementById('searchDepartment');
    if (searchDeptSelect) {
        searchDeptSelect.innerHTML = '<option value="">All Departments</option>' +
            departments.map(d => `<option value="${d}">${d}</option>`).join('');
    }
    
    // Modal Forms
    document.getElementById('editFacultyForm').addEventListener('submit', handleUpdateFaculty);
    document.getElementById('passwordForm').addEventListener('submit', handleUpdatePassword);
    
    // Update form field validations
    document.getElementById('editName').addEventListener('blur', () => validateField('editName', 'name'));
    document.getElementById('editEmail').addEventListener('blur', () => validateField('editEmail', 'email'));
    document.getElementById('editPhone').addEventListener('blur', () => validateField('editPhone', 'phoneNumber'));
    
    loadAllFaculties();
}

function setupTabNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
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

function populateEnums() {
    const departments = Enums.Department || [];
    const designations = Enums.Designation || [];
    
    // Create form
    document.getElementById('createDepartment').innerHTML = '<option value="">Select Department</option>' +
        departments.map(d => `<option value="${d}">${d}</option>`).join('');
    document.getElementById('createDesignation').innerHTML = '<option value="">Select Designation</option>' +
        designations.map(d => `<option value="${d}">${d}</option>`).join('');
    
    // Edit form
    document.getElementById('editDepartment').innerHTML = '<option value="">Select Department</option>' +
        departments.map(d => `<option value="${d}">${d}</option>`).join('');
    document.getElementById('editDesignation').innerHTML = '<option value="">Select Designation</option>' +
        designations.map(d => `<option value="${d}">${d}</option>`).join('');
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
    
    // If empty, show required error
    if (!value) {
        document.getElementById(errorId).textContent = 'This field is required';
        input.classList.add('error');
        return false;
    }
    
    // If has value, validate format (minLength, maxLength, regex, etc)
    const validator = Validator.validateField(fieldName, value);
    
    console.log(`Validation result for ${fieldName}:`, validator);
    
    if (!validator.isValid) {
        // Show the proper error from validator
        document.getElementById(errorId).textContent = validator.errors[0];
        input.classList.add('error');
        return false;
    }
    
    // Valid - clear error
    document.getElementById(errorId).textContent = '';
    input.classList.remove('error');
    return true;
}

function validateCreateForm() {
    // Validate all fields
    const fieldsToValidate = [
        { inputId: 'createName', fieldName: 'name' },
        { inputId: 'createEmail', fieldName: 'email' },
        { inputId: 'createPhone', fieldName: 'phoneNumber' },
        { inputId: 'createPassword', fieldName: 'password' },
        { inputId: 'createDepartment', fieldName: 'department' },
        { inputId: 'createDesignation', fieldName: 'designation' },
        { inputId: 'createSpecialization', fieldName: 'specialization' }
    ];
    
    // Validate each field and show errors
    let allValid = true;
    fieldsToValidate.forEach(field => {
        const isValid = validateField(field.inputId, field.fieldName);
        if (!isValid) allValid = false;
    });
    
    // Also validate password match
    if (allValid) {
        const password = document.getElementById('createPassword').value;
        const confirmPassword = document.getElementById('createConfirmPassword').value;
        
        if (password !== confirmPassword) {
            document.getElementById('createConfirmPasswordError').textContent = 'Passwords do not match';
            document.getElementById('createConfirmPassword').classList.add('error');
            allValid = false;
        } else {
            document.getElementById('createConfirmPasswordError').textContent = '';
            document.getElementById('createConfirmPassword').classList.remove('error');
        }
    }
    
    return allValid;
}

function validateCreatePasswordConfirm() {
    const password = document.getElementById('createPassword').value;
    const confirmPassword = document.getElementById('createConfirmPassword').value;
    const errorElement = document.getElementById('createConfirmPasswordError');
    const confirmInput = document.getElementById('createConfirmPassword');
    
    // Only validate if both fields have values
    if (confirmPassword && password && password !== confirmPassword) {
        errorElement.textContent = 'Passwords do not match';
        confirmInput.classList.add('error');
        return false;
    }
    
    errorElement.textContent = '';
    confirmInput.classList.remove('error');
    return true;
}

// ===== FACULTY OPERATIONS =====
async function loadAllFaculties() {
    try {
        UIHelper.showSpinner();
        Logger.info('Faculty', `Loading all faculties page ${currentPage}`);
        
        const response = await APIManager.getAllFaculties(currentPage, currentLimit);
        
        if (!response.success) {
            UIHelper.showToast(response.message || 'Failed to load faculties', 'error');
            return;
        }
        
        displayFacultiesTable(response.data || response.faculties || []);
        updatePagination(response);
        
    } catch (error) {
        Logger.error('Faculty Loading', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
    } finally {
        UIHelper.hideSpinner();
    }
}

function displayFacultiesTable(faculties) {
    const tbody = document.getElementById('facultiesTableBody');
    
    if (!faculties || faculties.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No faculties found</td></tr>';
        return;
    }
    
    tbody.innerHTML = faculties.map(faculty => `
        <tr>
            <td>${faculty.id || 'N/A'}</td>
            <td>${faculty.name || 'N/A'}</td>
            <td>${faculty.email || 'N/A'}</td>
            <td>${faculty.phoneNumber || 'N/A'}</td>
            <td>${faculty.department || 'N/A'}</td>
            <td>${faculty.designation || 'N/A'}</td>
            <td>
                <div class="actions">
                    <button class="action-btn edit-btn" onclick="openEditModal('${faculty.id}')">Edit</button>
                    <button class="action-btn password-btn" onclick="openPasswordModal('${faculty.id}')">Password</button>
                    <button class="action-btn delete-btn" onclick="openDeleteModal('${faculty.id}', '${faculty.name}')">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updatePagination(response) {
    const paginationData = response.pagination || {};
    const totalPages = paginationData.totalPages || 1;
    document.getElementById('pageInfo').textContent = `Page ${currentPage} of ${totalPages}`;
    document.getElementById('prevBtn').disabled = currentPage === 1;
    document.getElementById('nextBtn').disabled = currentPage >= totalPages;
}

// ===== CREATE FACULTY =====
async function handleCreateFaculty(e) {
    e.preventDefault();
    
    if (!validateCreateForm()) {
        UIHelper.showToast('Please fix form errors', 'error');
        return;
    }
    
    const formData = {
        name: document.getElementById('createName').value.trim(),
        email: document.getElementById('createEmail').value.trim(),
        phoneNumber: document.getElementById('createPhone').value.trim(),
        password: document.getElementById('createPassword').value,
        department: document.getElementById('createDepartment').value,
        designation: document.getElementById('createDesignation').value,
        specialization: document.getElementById('createSpecialization').value.trim()
    };
    
    try {
        UIHelper.disableButton(document.getElementById('createBtn'));
        Logger.info('Create', 'Creating new faculty');
        
        const response = await APIManager.createFaculty(formData);
        
        if (!response.success) {
            const errorMsg = response.warning || response.message || 'Failed to create faculty';
            const lowerMsg = errorMsg.toLowerCase();
            const displayMsg = (lowerMsg.includes('email') || lowerMsg.includes('phone') || lowerMsg.includes('duplicate') || lowerMsg.includes('already')) 
                ? `${errorMsg}\n\nPlease use a different email and phone number.`
                : errorMsg;
            UIHelper.showToast(displayMsg, 'error');
            UIHelper.enableButton(document.getElementById('createBtn'));
            return;
        }
        
        UIHelper.showToast('Faculty created successfully!', 'success');
        document.getElementById('createFacultyForm').reset();
        currentPage = 1;
        await loadAllFaculties();
        UIHelper.enableButton(document.getElementById('createBtn'));
        
    } catch (error) {
        Logger.error('Create Faculty', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
        UIHelper.enableButton(document.getElementById('createBtn'));
    }
}

// ===== EDIT MODAL =====
async function openEditModal(facultyId) {
    try {
        selectedFacultyId = facultyId;
        UIHelper.showSpinner();
        
        // For now, we load just the ID. In a real app, fetch full details
        document.getElementById('editFacultyId').value = facultyId;
        // You could fetch full details here if needed
        
        document.getElementById('editModal').style.display = 'flex';
        UIHelper.hideSpinner();
    } catch (error) {
        Logger.error('Edit Modal', error.message);
        UIHelper.hideSpinner();
    }
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('editFacultyForm').reset();
}

async function handleUpdateFaculty(e) {
    e.preventDefault();
    
    const facultyId = document.getElementById('editFacultyId').value;
    
    const updateData = {};
    const name = document.getElementById('editName').value.trim();
    const email = document.getElementById('editEmail').value.trim();
    const phone = document.getElementById('editPhone').value.trim();
    const department = document.getElementById('editDepartment').value;
    const designation = document.getElementById('editDesignation').value;
    const specialization = document.getElementById('editSpecialization').value.trim();
    
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (phone) updateData.phoneNumber = phone;
    if (department) updateData.department = department;
    if (designation) updateData.designation = designation;
    if (specialization) updateData.specialization = specialization;
    
    if (Object.keys(updateData).length === 0) {
        UIHelper.showToast('No changes provided', 'warning');
        return;
    }
    
    try {
        UIHelper.disableButton(document.getElementById('updateBtn'));
        Logger.info('Update', `Updating faculty ${facultyId}`);
        
        const response = await APIManager.updateFaculty(facultyId, updateData);
        
        if (!response.success) {
            const errorMsg = response.warning || response.message || 'Failed to update';
            const lowerMsg = errorMsg.toLowerCase();
            const displayMsg = (lowerMsg.includes('email') || lowerMsg.includes('phone') || lowerMsg.includes('duplicate') || lowerMsg.includes('already')) 
                ? `${errorMsg}\n\nPlease use a different email and phone number.`
                : errorMsg;
            UIHelper.showToast(displayMsg, 'error');
            UIHelper.enableButton(document.getElementById('updateBtn'));
            return;
        }
        
        UIHelper.showToast('Faculty updated successfully!', 'success');
        closeEditModal();
        await loadAllFaculties();
        UIHelper.enableButton(document.getElementById('updateBtn'));
        
    } catch (error) {
        Logger.error('Update Faculty', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
        UIHelper.enableButton(document.getElementById('updateBtn'));
    }
}

// ===== PASSWORD MODAL =====
function openPasswordModal(facultyId) {
    selectedFacultyId = facultyId;
    document.getElementById('passwordFacultyId').value = facultyId;
    document.getElementById('passwordForm').reset();
    
    // Clear all errors
    document.getElementById('newPasswordError').textContent = '';
    document.getElementById('confirmPasswordError').textContent = '';
    document.getElementById('newPassword').classList.remove('error');
    document.getElementById('confirmPassword').classList.remove('error');
    
    // Setup validation listeners
    setupPasswordValidation();
    
    document.getElementById('passwordModal').style.display = 'flex';
}

function closePasswordModal() {
    document.getElementById('passwordModal').style.display = 'none';
    document.getElementById('passwordForm').reset();
    document.getElementById('newPasswordError').textContent = '';
    document.getElementById('confirmPasswordError').textContent = '';
    document.getElementById('newPassword').classList.remove('error');
    document.getElementById('confirmPassword').classList.remove('error');
}

// ===== PASSWORD VALIDATION =====
function validatePasswordField() {
    const newPassword = document.getElementById('newPassword').value.trim();
    const errorElement = document.getElementById('newPasswordError');
    
    if (!newPassword) {
        errorElement.textContent = 'New password is required';
        document.getElementById('newPassword').classList.add('error');
        return false;
    }
    
    const validator = Validator.validateField('password', newPassword);
    if (!validator.isValid) {
        errorElement.textContent = validator.errors[0];
        document.getElementById('newPassword').classList.add('error');
        return false;
    }
    
    errorElement.textContent = '';
    document.getElementById('newPassword').classList.remove('error');
    return true;
}

function validateConfirmPasswordField() {
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value.trim();
    const errorElement = document.getElementById('confirmPasswordError');
    
    if (!confirmPassword) {
        errorElement.textContent = 'Confirm password is required';
        document.getElementById('confirmPassword').classList.add('error');
        return false;
    }
    
    if (newPassword !== confirmPassword) {
        errorElement.textContent = 'Passwords do not match';
        document.getElementById('confirmPassword').classList.add('error');
        return false;
    }
    
    errorElement.textContent = '';
    document.getElementById('confirmPassword').classList.remove('error');
    return true;
}

// Setup password validation listeners
function setupPasswordValidation() {
    document.getElementById('newPassword').addEventListener('blur', validatePasswordField);
    document.getElementById('confirmPassword').addEventListener('blur', validateConfirmPasswordField);
    
    // Clear error on input
    document.getElementById('newPassword').addEventListener('input', () => {
        document.getElementById('newPasswordError').textContent = '';
        document.getElementById('newPassword').classList.remove('error');
    });
    document.getElementById('confirmPassword').addEventListener('input', () => {
        document.getElementById('confirmPasswordError').textContent = '';
        document.getElementById('confirmPassword').classList.remove('error');
    });
}

async function handleUpdatePassword(e) {
    e.preventDefault();
    
    const facultyId = document.getElementById('passwordFacultyId').value;
    
    // Validate both passwords
    const isNewPasswordValid = validatePasswordField();
    const isConfirmPasswordValid = validateConfirmPasswordField();
    
    if (!isNewPasswordValid || !isConfirmPasswordValid) {
        UIHelper.showToast('Please fix password errors', 'error');
        return;
    }
    
    const newPassword = document.getElementById('newPassword').value;
    
    try {
        UIHelper.disableButton(document.getElementById('updatePasswordBtn'));
        Logger.info('Password', `Updating password for ${facultyId}`);
        
        const response = await APIManager.updatePassword(facultyId, newPassword);
        
        if (!response.success) {
            const errorMsg = response.warning || response.message || 'Failed to update password';
            UIHelper.showToast(errorMsg, 'error');
            UIHelper.enableButton(document.getElementById('updatePasswordBtn'));
            return;
        }
        
        UIHelper.showToast('Password updated successfully!', 'success');
        closePasswordModal();
        UIHelper.enableButton(document.getElementById('updatePasswordBtn'));
        
    } catch (error) {
        Logger.error('Update Password', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
        UIHelper.enableButton(document.getElementById('updatePasswordBtn'));
    }
}

// ===== DELETE MODAL =====
function openDeleteModal(facultyId, facultyName) {
    selectedFacultyId = facultyId;
    document.getElementById('deleteMessage').textContent = `Are you sure you want to delete ${facultyName}? This action cannot be undone.`;
    document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal() {
    document.getElementById('deleteModal').style.display = 'none';
}

document.getElementById('confirmDeleteBtn').addEventListener('click', handleDeleteFaculty);

async function handleDeleteFaculty() {
    if (!selectedFacultyId) return;
    
    try {
        UIHelper.disableButton(document.getElementById('confirmDeleteBtn'));
        Logger.info('Delete', `Deleting faculty ${selectedFacultyId}`);
        
        const response = await APIManager.deleteFaculty(selectedFacultyId);
        
        if (!response.success) {
            UIHelper.showToast(response.message || 'Failed to delete', 'error');
            UIHelper.enableButton(document.getElementById('confirmDeleteBtn'));
            return;
        }
        
        UIHelper.showToast('Faculty deleted successfully!', 'success');
        closeDeleteModal();
        currentPage = 1;
        await loadAllFaculties();
        UIHelper.enableButton(document.getElementById('confirmDeleteBtn'));
        
    } catch (error) {
        Logger.error('Delete Faculty', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
        UIHelper.enableButton(document.getElementById('confirmDeleteBtn'));
    }
}

// ===== SEARCH =====
async function handleSearch() {
    const searchName = document.getElementById('searchName').value?.trim() || '';
    const searchEmail = document.getElementById('searchEmail').value?.trim() || '';
    const searchDepartment = document.getElementById('searchDepartment').value?.trim() || '';
    const searchFacultyId = document.getElementById('searchFacultyId').value?.trim() || '';
    
    // If all fields are empty, load all faculties
    if (!searchName && !searchEmail && !searchDepartment && !searchFacultyId) {
        loadFaculties();
        return;
    }
    
    try {
        UIHelper.showSpinner();
        
        // Build search params object with individual fields
        const searchParams = {};
        if (searchName) searchParams.name = searchName;
        if (searchEmail) searchParams.email = searchEmail;
        if (searchDepartment) searchParams.department = searchDepartment;
        // Note: Faculty ID is searched in 'name' field as it represents the faculty ID
        if (searchFacultyId) searchParams.id = searchFacultyId;
        
        Logger.info('Search', `Searching with params:`, searchParams);
        
        // Send individual field values to backend (which will use AND logic)
        const response = await APIManager.searchFaculties(searchParams);
        
        if (!response.success) {
            UIHelper.showToast(response.message || 'Search failed', 'error');
            return;
        }
        
        const faculties = response.data || response.faculties || [];
        
        // Additional filter for ID if provided (since ID search may not be in backend params)
        let filtered = faculties;
        if (searchFacultyId) {
            filtered = filtered.filter(f => f.id && f.id.toString().includes(searchFacultyId));
        }
        
        displaySearchResults({ data: filtered, faculties: filtered });
        UIHelper.showToast(`✅ Found ${filtered.length} result(s)`, 'success');
        
    } catch (error) {
        Logger.error('Search', error.message);
        UIHelper.showToast('Error: ' + error.message, 'error');
    } finally {
        UIHelper.hideSpinner();
    }
}

function displaySearchResults(response) {
    const results = document.getElementById('searchResults');
    const faculties = response.data || response.faculties || [];
    
    results.innerHTML = `
        <table>
            <thead>
                <tr>
                    <th>Faculty ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${faculties.map(f => `
                    <tr>
                        <td>${f.id || 'N/A'}</td>
                        <td>${f.name || 'N/A'}</td>
                        <td>${f.email || 'N/A'}</td>
                        <td>${f.phoneNumber || 'N/A'}</td>
                        <td>${f.department || 'N/A'}</td>
                        <td>
                            <button class="action-btn edit-btn" onclick="openEditModal('${f.id}')">Edit</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    results.style.display = 'block';
}

function handleResetSearch() {
    document.getElementById('searchName').value = '';
    document.getElementById('searchEmail').value = '';
    document.getElementById('searchDepartment').value = '';
    document.getElementById('searchFacultyId').value = '';
    document.getElementById('searchResults').style.display = 'none';
}

// ===== NAVIGATION =====
function updateNavigation() {
    const navButtons = document.getElementById('navButtons');
    const navUser = document.getElementById('navUser');
    const debugLog = `[updateNavigation] Called at ${new Date().toISOString()}`;
    console.log(debugLog + ' - LoggedIn:', AuthManager.isLoggedIn());
    localStorage.setItem('nightModeDebug', debugLog);
    
    if (AuthManager.isLoggedIn()) {
        const debugMsg = `[updateNavigation] User is logged in, setting up UI at ${new Date().toISOString()}`;
        console.log(debugMsg);
        localStorage.setItem('nightModeDebug', localStorage.getItem('nightModeDebug') + ' | ' + debugMsg);
        navButtons.style.display = 'none';
        navUser.style.display = 'flex';
        console.log('[updateNavigation] navUser display:', navUser.style.display);
        localStorage.setItem('nightModeDebug', localStorage.getItem('nightModeDebug') + ' | navUser displayed');
        
        // Add night mode button when navUser is displayed
        const existingBtn = document.getElementById('nightModeBtn');
        console.log('[updateNavigation] Existing button found:', existingBtn ? 'Yes' : 'No');
        if (!existingBtn) {
            console.log('[updateNavigation] Creating night mode button');
            try {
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
                localStorage.setItem('nightModeDebug', localStorage.getItem('nightModeDebug') + ' | BUTTON CREATED AND INSERTED');
            } catch (err) {
                console.error('[updateNavigation] Error creating button:', err);
                localStorage.setItem('nightModeDebug', localStorage.getItem('nightModeDebug') + ' | ERROR: ' + err.message);
            }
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

// ===== PASSWORD VISIBILITY TOGGLE =====
function togglePasswordVisibility(fieldId) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    if (field.type === 'password') {
        field.type = 'text';
    } else {
        field.type = 'password';
    }
}
