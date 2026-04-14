/**
 * UI Helper - Common UI operations
 */
class UIHelper {
    // Button debouncing - disable for 1 second after click
    static debounceButton(button, duration = 1000) {
        button.disabled = true;
        button.style.opacity = '0.6';
        
        const originalText = button.textContent;
        button.textContent = 'Processing...';
        
        setTimeout(() => {
            button.disabled = false;
            button.style.opacity = '1';
            button.textContent = originalText;
        }, duration);
    }

    // Show toast notification
    static showToast(message, type = 'info', duration = 3000) {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        
        // Add to document
        document.body.appendChild(toast);
        
        // Animate in
        setTimeout(() => toast.classList.add('show'), 10);
        
        // Remove after duration
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    // Show modal
    static showModal(modalId, show = true) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        if (show) {
            modal.style.display = 'block';
            // Trigger animation
            setTimeout(() => modal.classList.add('show'), 10);
        } else {
            modal.classList.remove('show');
            setTimeout(() => modal.style.display = 'none', 300);
        }
    }

    // Hide modal
    static hideModal(modalId) {
        this.showModal(modalId, false);
    }

    // Clear form
    static clearForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
            // Remove error classes
            document.querySelectorAll(`#${formId} .form-group`).forEach(group => {
                group.classList.remove('error');
                const errorMsg = group.querySelector('.error-message');
                if (errorMsg) errorMsg.textContent = '';
            });
        }
    }

    // Display field error
    static showFieldError(fieldId, errorMessage) {
        const field = document.getElementById(fieldId);
        if (!field) return;
        
        const group = field.closest('.form-group');
        if (group) {
            group.classList.add('error');
            let errorMsg = group.querySelector('.error-message');
            if (!errorMsg) {
                errorMsg = document.createElement('span');
                errorMsg.className = 'error-message';
                group.appendChild(errorMsg);
            }
            errorMsg.textContent = errorMessage;
        }
    }

    // Clear field error
    static clearFieldError(fieldId) {
        const field = document.getElementById(fieldId);
        if (!field) return;
        
        const group = field.closest('.form-group');
        if (group) {
            group.classList.remove('error');
            const errorMsg = group.querySelector('.error-message');
            if (errorMsg) errorMsg.textContent = '';
        }
    }

    // Show loading spinner (global)
    static showSpinner() {
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) {
            spinner.classList.add('show');
        }
    }

    // Hide loading spinner
    static hideSpinner() {
        const spinner = document.getElementById('loadingSpinner');
        if (spinner) {
            spinner.classList.remove('show');
        }
    }

    // Show loading spinner in element
    static showLoading(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.innerHTML = '<div class="spinner"></div><p>Loading...</p>';
        }
    }

    // Disable button with debounce effect
    static disableButton(button, text = 'Processing...') {
        if (!button) return;
        button.disabled = true;
        button.style.opacity = '0.6';
        const originalText = button.innerHTML;
        button.innerHTML = text;
        button._originalText = originalText;
    }

    // Enable button
    static enableButton(button, text = null) {
        if (!button) return;
        button.disabled = false;
        button.style.opacity = '1';
        if (text) {
            button.innerHTML = text;
        } else if (button._originalText) {
            button.innerHTML = button._originalText;
        }
    }

    // Enable/disable button
    static setButtonState(buttonId, enabled = true) {
        const button = document.getElementById(buttonId);
        if (button) {
            button.disabled = !enabled;
            button.style.opacity = enabled ? '1' : '0.6';
        }
    }

    // Redirect
    static redirect(page) {
        window.location.href = page;
    }

    // Check role and redirect if unauthorized
    static checkRole(requiredRole) {
        if (requiredRole === 'admin' && !AuthManager.isAdmin()) {
            Logger.warn('Auth', 'Admin access required');
            this.showToast('Admin access required', 'error');
            this.redirect('login.html');
            return false;
        }
        
        if (requiredRole === 'faculty' && !AuthManager.isFaculty()) {
            Logger.warn('Auth', 'Faculty login required');
            this.showToast('Faculty login required', 'error');
            this.redirect('login.html');
            return false;
        }
        
        return true;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIHelper;
} else {
    window.UIHelper = UIHelper;
}
