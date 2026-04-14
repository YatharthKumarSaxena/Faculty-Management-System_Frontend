/**
 * Regex patterns for frontend validation
 */
const RegexPatterns = {
    facultyId: /^[1-9]\d{0,9}$/,  // 1-10 digit positive integer
    phoneNumber: /^[6-9]\d{9}$/,  // 10 digit Indian phone
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,  // Basic email validation
    name: /^[a-zA-Z][a-zA-Z\s.'-]{1,99}$/,  // Starts with letter, contains letters, spaces, dots, apostrophes
    specialization: /^[A-Za-z\s\/-]{2,100}$/,  // Letters, spaces, slash, hyphen
    strongPassword: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@#$%^&*!]{8,20}$/  // Lowercase, uppercase, digit
};

// Helper to validate against regex
function validateRegex(fieldName, value) {
    if (!RegexPatterns[fieldName]) return { isValid: true };
    
    const pattern = RegexPatterns[fieldName];
    
    if (!pattern.test(value || '')) {
        return { 
            isValid: false, 
            error: `${fieldName} format is invalid` 
        };
    }
    
    return { isValid: true };
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { RegexPatterns, validateRegex };
} else {
    window.RegexPatterns = RegexPatterns;
    window.validateRegex = validateRegex;
}
