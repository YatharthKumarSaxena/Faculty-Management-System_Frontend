/**
 * Complete validation rules and field definitions
 * Combines field-lengths and regex patterns
 */
const ValidationRules = {
    name: {
        required: true,
        minLength: 2,
        maxLength: 100,
        regex: /^[a-zA-Z][a-zA-Z\s.'-]{1,99}$/,
        errorMessage: "Name must start with a letter, 2-100 characters",
        placeholder: "e.g., Dr. John Smith"
    },
    specialization: {
        required: true,
        minLength: 2,
        maxLength: 100,
        regex: /^[A-Za-z\s\/-]{2,100}$/,
        errorMessage: "Specialization must be 2-100 characters (letters, spaces, /, -)",
        placeholder: "e.g., Data Science / Machine Learning"
    },
    phoneNumber: {
        required: true,
        minLength: 10,
        maxLength: 10,
        regex: /^[6-9]\d{9}$/,
        errorMessage: "Phone must be 10 digits starting with 6-9",
        placeholder: "e.g., 9876543210"
    },
    email: {
        required: true,
        minLength: 5,
        maxLength: 254,
        regex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        errorMessage: "Please enter a valid email address",
        placeholder: "e.g., john.smith@university.edu"
    },
    department: {
        required: true,
        options: ["Computer Engineering", "Electronics Engineering", "Mechanical Engineering", "Civil Engineering", "Electrical Engineering", "Chemical Engineering", "Artificial Intelligence"],
        errorMessage: "Please select a valid department",
        placeholder: "Select a department"
    },
    designation: {
        required: true,
        options: ["Professor", "Associate Professor", "Assistant Professor", "Contractual"],
        errorMessage: "Please select a valid designation",
        placeholder: "Select a designation"
    },
    password: {
        required: true,
        minLength: 8,
        maxLength: 20,
        regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@#$%^&*!]{8,20}$/,
        errorMessage: "Password must be 8-20 chars with uppercase, lowercase, and number",
        placeholder: "Min 8 chars: ABC123def@"
    },
    facultyId: {
        required: true,
        regex: /^[1-9]\d{0,9}$/,
        errorMessage: "Faculty ID must be a positive number",
        placeholder: "e.g., 12345"
    }
};

// Field definitions for each operation
const FieldDefinitions = {
    CREATE_FACULTY: {
        name: { ...ValidationRules.name, required: true },
        specialization: { ...ValidationRules.specialization, required: true },
        phoneNumber: { ...ValidationRules.phoneNumber, required: true },
        email: { ...ValidationRules.email, required: true },
        department: { ...ValidationRules.department, required: true },
        designation: { ...ValidationRules.designation, required: true },
        password: { ...ValidationRules.password, required: true }
    },
    UPDATE_FACULTY: {
        name: { ...ValidationRules.name, required: false },
        specialization: { ...ValidationRules.specialization, required: false },
        phoneNumber: { ...ValidationRules.phoneNumber, required: false },
        email: { ...ValidationRules.email, required: false },
        department: { ...ValidationRules.department, required: false },
        designation: { ...ValidationRules.designation, required: false }
    },
    LOGIN: {
        email: { ...ValidationRules.email, required: false },
        phoneNumber: { ...ValidationRules.phoneNumber, required: false },
        password: { ...ValidationRules.password, required: true }
    },
    UPDATE_MY_DETAILS: {
        email: { ...ValidationRules.email, required: false },
        phoneNumber: { ...ValidationRules.phoneNumber, required: false }
    },
    UPDATE_PASSWORD: {
        newPassword: { ...ValidationRules.password, required: true }
    }
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ValidationRules, FieldDefinitions };
} else {
    window.ValidationRules = ValidationRules;
    window.FieldDefinitions = FieldDefinitions;
}
