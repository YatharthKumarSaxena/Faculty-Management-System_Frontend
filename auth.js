/**
 * Authentication Manager
 * Handles login/logout and role-based access
 */
class AuthManager {
    static TOKEN_KEY = 'faculty_auth_token';
    static USER_KEY = 'faculty_user_data';

    static async login(emailOrPhone, password) {
        try {
            const response = await APIManager.login(emailOrPhone, password);
            
            if (response.success && response.user) {
                // Store user data - response.user contains: id, email, phone, role
                localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
                localStorage.setItem(this.TOKEN_KEY, 'auth_token');
                
                Logger.success('Auth', `Login successful - ${response.user.role}`);
                return { success: true, user: response.user };
            } else {
                Logger.error('Auth', response.message || 'Login failed');
                throw new Error(response.message || 'Login failed');
            }
        } catch (error) {
            Logger.error('Auth', error.message);
            throw error;
        }
    }

    static logout() {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        localStorage.removeItem('faculty_name');
        Logger.info('Auth', 'Logged out successfully');
    }

    static isLoggedIn() {
        return localStorage.getItem(this.TOKEN_KEY) !== null;
    }

    static isAdmin() {
        const user = this.getUser();
        const isAdmin = user?.role === 'Administrator';
        Logger.info('Auth', `isAdmin check: ${isAdmin} (role: ${user?.role})`);
        return isAdmin;
    }

    static isFaculty() {
        const user = this.getUser();
        const isFaculty = user?.role === 'Faculty';
        Logger.info('Auth', `isFaculty check: ${isFaculty} (role: ${user?.role})`);
        return isFaculty;
    }

    static isGuest() {
        return !this.isLoggedIn();
    }

    static getUser() {
        const userData = localStorage.getItem(this.USER_KEY);
        return userData ? JSON.parse(userData) : null;
    }

    static getUserId() {
        return this.getUser()?.id;
    }

    static getToken() {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    static getRole() {
        return this.getUser()?.role;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthManager;
} else {
    window.AuthManager = AuthManager;
}
