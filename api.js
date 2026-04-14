/**
 * API Manager for all backend communication
 * Matches backend routes in server.js
 */
class APIManager {
    static BASE_URL = 'http://100.123.101.1:5050';
    static API_PATH = '/faculty-management-service/api/v1';

    static async request(method, endpoint, data = null) {
        const url = `${this.BASE_URL}${this.API_PATH}${endpoint}`;
        
        const config = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (data) {
            config.body = JSON.stringify(data);
        }

        try {
            Logger.info('API', `${method} ${endpoint}`, data ? 'with data' : '');
            
            const response = await fetch(url, config);
            const responseData = await response.json();

            if (!response.ok) {
                // Return error response with success: false and proper error message
                const errorResponse = {
                    success: false,
                    ...responseData
                };
                Logger.error('API Error', responseData.warning || responseData.message || `Status ${response.status}`);
                return errorResponse;
            }

            Logger.success('API', `Response from ${endpoint}`);
            return responseData;
        } catch (error) {
            Logger.error('API Exception', error.message);
            // Return error object with proper structure
            return {
                success: false,
                warning: error.message,
                message: 'An error occurred'
            };
        }
    }

    // ===== AUTH ENDPOINTS =====
    static async login(email, password) {
        return this.request('POST', '/auth/login', { email, password });
    }

    static async logout(userId) {
        return this.request('POST', '/auth/logout', { userId });
    }

    // ===== FACULTY ENDPOINTS - PUBLIC (GET only) =====
    static async getAllFaculties(page = 1, limit = 10) {
        return this.request('GET', `/faculties-list?page=${page}&limit=${limit}`);
    }

    static async searchFaculties(searchParams = {}, page = 1, limit = 10) {
        // searchParams can be: { name, email, phoneNumber, department }
        // or for backward compatibility: just a query string (will be converted to { query })
        let params = searchParams;
        if (typeof searchParams === 'string') {
            params = { query: searchParams };
        }
        
        return this.request('POST', '/faculties-list/search', { 
            ...params,
            page, 
            limit 
        });
    }

    static async getSingleFaculty(facultyId) {
        return this.request('POST', '/faculties-list/single', { facultyId: facultyId });
    }

    // ===== FACULTY ENDPOINTS - FACULTY ONLY =====
    static async updateMyDetails(facultyId, data) {
        // Include the ID in the body for validation and in URL path
        const updateData = {
            ...data,
            facultyId: facultyId
        };
        return this.request('PATCH', `/faculties/${facultyId}`, updateData);
    }

    // ===== ADMIN ENDPOINTS =====
    static async createFaculty(data) {
        const adminId = AuthManager.getUserId();
        const requestData = {
            id: adminId,  // Include admin ID for authentication
            ...data       // Spread faculty data (name, email, phone, password, etc.)
        };
        return this.request('POST', '/faculties', requestData);
    }

    static async updateFaculty(facultyId, data) {
        // Include both admin ID (for auth) and faculty ID in body
        const adminId = AuthManager.getUserId();
        const updateData = {
            id: adminId,  // Include admin ID for authentication
            facultyId: facultyId,
            ...data
        };
        return this.request('PATCH', `/faculties/${facultyId}`, updateData);
    }

    static async deleteFaculty(facultyId) {
        const adminId = AuthManager.getUserId();
        return this.request('DELETE', `/faculties/${facultyId}`, { 
            id: adminId,  // Include admin ID for authentication
            facultyId 
        });
    }

    static async updatePassword(facultyId, newPassword) {
        const adminId = AuthManager.getUserId();
        return this.request('PATCH', '/users/password', {
            id: adminId,  // Include admin ID for authentication
            facultyId,
            newPassword
        });
    }

    static async updateMyDetails(facultyId, data) {
        // Include the faculty ID in the body
        const updateData = {
            id: facultyId,    // Faculty ID for authentication
            facultyId: facultyId,  // Faculty ID being updated
            ...data
        };
        return this.request('PATCH', `/faculties/${facultyId}`, updateData);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = APIManager;
} else {
    window.APIManager = APIManager;
}
