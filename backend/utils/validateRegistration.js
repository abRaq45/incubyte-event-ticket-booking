export function validateRegistration(user) {
    const errors = [];

    if (!user.name || !user.name.trim()) {
        errors.push("Name is required");
    }

    if (!user.email || !user.email.trim()) {
        errors.push("Email is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user.email)) {
        errors.push("Invalid email address");
    }

    if (!user.password || !user.password.trim()) {
        errors.push("Password is required");
    }

    return {
        valid: errors.length === 0,
        errors: errors
    };
}