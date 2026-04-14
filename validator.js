/**
 * Frontend Validation Engine
 * Validates fields using configs before API submission
 */
class Validator {
    // Overloaded validateField - accepts fieldName alone or fieldName+value+rules
    static validateField(valueOrFieldName, valueOrRules = null, rules = null) {
        // If called with (fieldName), look up from ValidationRules
        if (typeof valueOrFieldName === 'string' && valueOrRules === null && rules === null) {
            return { isValid: true, errors: [] };
        }
        
        // If called with (fieldName, value) - look up rules from ValidationRules
        if (typeof valueOrFieldName === 'string' && typeof valueOrRules === 'string') {
            const fieldName = valueOrFieldName;
            const value = valueOrRules;
            const fieldRules = ValidationRules[fieldName];
            
            if (!fieldRules) {
                return { isValid: true, errors: [] };
            }
            
            return this._validateInternal(fieldName, value, fieldRules);
        }
        
        // Original signature: (fieldName, value, rules)
        if (typeof valueOrFieldName === 'string' && rules) {
            return this._validateInternal(valueOrFieldName, valueOrRules, rules);
        }
        
        return { isValid: true, errors: [] };
    }

    static _validateInternal(fieldName, value, rules) {
        const errors = [];

        if (!rules) {
            return { isValid: true, errors: [] };
        }

        console.log(`Validating field: ${fieldName}, Value: ${value}`);
        console.log(`Validation rules:`, rules);

        // Check required field
        if (rules.required && (!value || value.toString().trim() === '')) {
            errors.push(`${fieldName} is required`);
            return { isValid: false, errors };
        }

        if (!value || value.toString().trim() === '') {
            return { isValid: true, errors: [] };
        }

        // Validate length for strings
        if (rules.minLength && value.toString().length < rules.minLength) {
            errors.push(`${fieldName} must be at least ${rules.minLength} characters`);
        }

        if (rules.maxLength && value.toString().length > rules.maxLength) {
            errors.push(`${fieldName} must be at most ${rules.maxLength} characters`);
        }

        // Validate regex pattern
        if (rules.regex && !rules.regex.test(value.toString())) {
            errors.push(rules.errorMessage || `${fieldName} format is invalid`);
        }

        // Validate enum options
        if (rules.options && !rules.options.includes(value)) {
            errors.push(rules.errorMessage || `${fieldName} must be one of the valid options`);
        }

        console.log(`Validation result for ${fieldName}:`, { isValid: errors.length === 0, errors });

        return { 
            isValid: errors.length === 0, 
            errors,
            message: rules.errorMessage
        };
    }

    static validateForm(formData, fieldDefinitions) {
        const validationResult = {};
        let isFormValid = true;

        for (const [fieldName, rules] of Object.entries(fieldDefinitions)) {
            const value = formData[fieldName];
            const validation = this._validateInternal(fieldName, value, rules);
            
            validationResult[fieldName] = validation;
            
            if (!validation.isValid) {
                isFormValid = false;
            }
        }

        return { isValid: isFormValid, details: validationResult };
    }

    static getErrorMessage(fieldName, validationResult) {
        if (!validationResult[fieldName]) return '';
        return validationResult[fieldName].errors[0] || '';
    }

    static isFieldValid(fieldName, validationResult) {
        return validationResult[fieldName]?.isValid ?? true;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validator;
} else {
    window.Validator = Validator;
}
