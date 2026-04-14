/**
 * HOME PAGE (index.html) - Public Faculty Directory
 * Displays all faculties with search and pagination
 */

let currentPage = 1;
let currentLimit = 10;
let isSearching = false;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    Logger.info('Page', 'Index page loaded');
    setupUI();
    loadFaculties();
});

// ===== SETUP & INITIALIZATION =====
function setupUI() {
    updateNavigation();
    
    // Populate department dropdown
    const departments = Enums.Department || [];
    const searchDeptSelect = document.getElementById('searchDepartment');
    if (searchDeptSelect) {
        searchDeptSelect.innerHTML = '<option value="">All Departments</option>' +
            departments.map(d => `<option value="${d}">${d}</option>`).join('');
    }
    
    // Button listeners
    document.getElementById('searchBtn').addEventListener('click', handleSearch);
    document.getElementById('resetBtn').addEventListener('click', handleReset);
    document.getElementById('navLoginBtn').addEventListener('click', () => {
        window.location.href = 'login.html';
    });
    document.getElementById('navDashboardBtn').addEventListener('click', () => {
        const role = AuthManager.getRole();
        console.log('Dashboard button clicked, role:', role);
        if (role === 'Administrator' || role === 'admin') {
            window.location.href = 'admin-dashboard.html';
        } else {
            window.location.href = 'faculty-dashboard.html';
        }
    });
    document.getElementById('navLogoutBtn').addEventListener('click', handleLogout);
    
    // Pagination listeners
    document.getElementById('limitSelect').addEventListener('change', (e) => {
        currentLimit = parseInt(e.target.value);
        currentPage = 1;
        isSearching ? handleSearch() : loadFaculties();
    });
    document.getElementById('prevBtn').addEventListener('click', handlePrevPage);
    document.getElementById('nextBtn').addEventListener('click', handleNextPage);
    
    // Enter key on search inputs
    document.getElementById('searchName').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    document.getElementById('searchEmail').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    document.getElementById('searchPhone').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    document.getElementById('searchDepartment').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
}

function updateNavigation() {
    const navButtons = document.getElementById('navButtons');
    const navUser = document.getElementById('navUser');
    
    if (AuthManager.isLoggedIn()) {
        navButtons.style.display = 'none';
        navUser.style.display = 'flex';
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

// ===== FACULTY LOADING & DISPLAY =====
async function loadFaculties(page = 1) {
    try {
        UIHelper.showSpinner();
        currentPage = page;
        isSearching = false;
        
        Logger.info('Faculty', `Loading page ${page} with limit ${currentLimit}`);
        
        const response = await APIManager.getAllFaculties(page, currentLimit);
        
        if (!response.success) {
            UIHelper.showToast(response.message || 'Failed to load faculties', 'error');
            return;
        }
        
        displayFaculties(response.data || response.faculties || []);
        updatePagination(response);
        
    } catch (error) {
        Logger.error('Faculty Loading', error.message);
        UIHelper.showToast('Error loading faculties: ' + error.message, 'error');
    } finally {
        UIHelper.hideSpinner();
    }
}

function displayFaculties(faculties) {
    const facultyList = document.getElementById('facultyList');
    
    if (!faculties || faculties.length === 0) {
        facultyList.innerHTML = '<div class="empty-state">No faculties found</div>';
        return;
    }
    
    facultyList.innerHTML = faculties.map(faculty => `
        <div class="faculty-card">
            <h3>${faculty.name || 'N/A'}</h3>
            <div class="faculty-card-field">
                <span class="faculty-card-label">Faculty ID:</span>
                <span class="faculty-card-value">${faculty.id || 'N/A'}</span>
            </div>
            <div class="faculty-card-field">
                <span class="faculty-card-label">Email:</span>
                <span class="faculty-card-value">${faculty.email || 'N/A'}</span>
            </div>
            <div class="faculty-card-field">
                <span class="faculty-card-label">Phone:</span>
                <span class="faculty-card-value">${faculty.phoneNumber || 'N/A'}</span>
            </div>
            <div class="faculty-card-field">
                <span class="faculty-card-label">Department:</span>
                <span class="faculty-card-value">${faculty.department || 'N/A'}</span>
            </div>
            <div class="faculty-card-field">
                <span class="faculty-card-label">Designation:</span>
                <span class="faculty-card-value">${faculty.designation || 'N/A'}</span>
            </div>
            <div class="faculty-card-field">
                <span class="faculty-card-label">Specialization:</span>
                <span class="faculty-card-value">${faculty.specialization || 'N/A'}</span>
            </div>
        </div>
    `).join('');
}

function updatePagination(response) {
    const paginationData = response.pagination || {};
    const totalPages = paginationData.totalPages || 1;
    const pageInfo = document.getElementById('pageInfo');
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    
    document.getElementById('prevBtn').disabled = currentPage === 1;
    document.getElementById('nextBtn').disabled = currentPage >= totalPages;
}

// ===== SEARCH OPERATIONS =====
async function handleSearch() {
    const searchName = document.getElementById('searchName').value?.trim() || '';
    const searchEmail = document.getElementById('searchEmail').value?.trim() || '';
    const searchPhone = document.getElementById('searchPhone').value?.trim() || '';
    const searchDepartment = document.getElementById('searchDepartment').value?.trim() || '';
    
    // If all fields are empty, load all faculties
    if (!searchName && !searchEmail && !searchPhone && !searchDepartment) {
        isSearching = false;
        currentPage = 1;
        loadFaculties();
        return;
    }
    
    try {
        UIHelper.showSpinner();
        isSearching = true;
        currentPage = 1;
        
        // Build search params object with individual fields
        const searchParams = {};
        if (searchName) searchParams.name = searchName;
        if (searchEmail) searchParams.email = searchEmail;
        if (searchPhone) searchParams.phoneNumber = searchPhone;
        if (searchDepartment) searchParams.department = searchDepartment;
        
        Logger.info('Search', `Searching with params:`, searchParams);
        
        // Send individual field values to backend (which will use AND logic)
        const response = await APIManager.searchFaculties(searchParams, currentPage, currentLimit);
        
        if (!response.success) {
            UIHelper.showToast(response.message || 'Search failed', 'error');
            return;
        }
        
        const faculties = response.data || response.faculties || [];
        displayFaculties(faculties);
        updatePagination(response);
        UIHelper.showToast(`✅ Found ${faculties.length} result(s)`, 'success');
        
    } catch (error) {
        Logger.error('Search', error.message);
        UIHelper.showToast('Error searching faculties: ' + error.message, 'error');
    } finally {
        UIHelper.hideSpinner();
    }
}

function handleReset() {
    document.getElementById('searchName').value = '';
    document.getElementById('searchEmail').value = '';
    document.getElementById('searchPhone').value = '';
    document.getElementById('searchDepartment').value = '';
    currentPage = 1;
    isSearching = false;
    loadFaculties();
}

// ===== PAGINATION =====
function handlePrevPage() {
    if (currentPage > 1) {
        currentPage--;
        isSearching ? handleSearch() : loadFaculties(currentPage);
        window.scrollTo(0, 0);
    }
}

function handleNextPage() {
    currentPage++;
    isSearching ? handleSearch() : loadFaculties(currentPage);
    window.scrollTo(0, 0);
}

// ===== LOGOUT =====
async function handleLogout() {
    try {
        const userId = AuthManager.getUserId();
        await APIManager.logout(userId);
        AuthManager.logout();
        UIHelper.showToast('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 500);
    } catch (error) {
        Logger.error('Logout', error.message);
        UIHelper.showToast('Error logging out', 'error');
    }
}
