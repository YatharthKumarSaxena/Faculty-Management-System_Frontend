/**
 * Enum values for dropdowns and constants
 */
const Department = Object.freeze({
    CSE: "Computer Engineering",
    ECE: "Electronics Engineering",
    ME: "Mechanical Engineering",
    CE: "Civil Engineering",
    EE: "Electrical Engineering",
    AI: "Artificial Intelligence"
});

const Designation = Object.freeze({
    PROFESSOR: "Professor",
    ASSOCIATE_PROFESSOR: "Associate Professor",
    ASSISTANT_PROFESSOR: "Assistant Professor",
    CONTRACTUAL: "Contractual"
});

const UserRole = {
    ADMIN: "Administrator",
    FACULTY: "Faculty",
    GUEST: "Guest"
};

const HttpMethods = {
    GET: "GET",
    POST: "POST",
    PATCH: "PATCH",
    PUT: "PUT",
    DELETE: "DELETE"
};

// Convenience object for easy access
const Enums = {
    Department: Object.values(Department),
    Designation: Object.values(Designation),
    UserRole: Object.values(UserRole),
    HttpMethods
};

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Department, Designation, UserRole, HttpMethods, Enums };
} else {
    window.Department = Department;
    window.Designation = Designation;
    window.UserRole = UserRole;
    window.HttpMethods = HttpMethods;
    window.Enums = Enums;
}
