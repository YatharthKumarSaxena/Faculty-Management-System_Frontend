/**
 * Field length constraints for all forms
 * Used for frontend validation
 */
const FieldLengths = {
    phoneNumber: { min: 10, max: 10 },
    email: { min: 5, max: 254 },
    name: { min: 2, max: 100 },
    specialization: { min: 2, max: 100 },
    password: { min: 8, max: 128 },
    facultyId: { min: 1, max: 10 }
};

// Helper to validate field length
function validateFieldLength(fieldName, value) {
    if (!FieldLengths[fieldName]) return { isValid: true };
    
    const { min, max } = FieldLengths[fieldName];
    const length = (value || '').toString().length;
    
    if (length < min) {
        return { 
            isValid: false, 
            error: `${fieldName} must be at least ${min} characters` 
        };
    }
    
    if (length > max) {
        return { 
            isValid: false, 
            error: `${fieldName} must be at most ${max} characters` 
        };
    }
    
    return { isValid: true };
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FieldLengths, validateFieldLength };
} else {
    window.FieldLengths = FieldLengths;
    window.validateFieldLength = validateFieldLength;
}
