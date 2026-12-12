import { describe, test, expect } from "@jest/globals";
import { validateRegistration } from "../utils/validateRegistration.js";

describe("User Registration Validation", () => {
    test("should accept valid registration details", () => {
        const user = {
            name: "Raquib",
            email: "raquib@example.com",
            password: "password123"
        };

        expect(validateRegistration(user)).toEqual({
            valid: true,
            errors: []
        });
    });
  test("should reject missing required fields", () => {
        const user = {
            name: "",
            email: "",
            password: ""
        };

        const result = validateRegistration(user);

        expect(result.valid).toBe(false);
        expect(result.errors.length).toBeGreaterThan(0);
    });

    test("should reject an invalid email address", () => {
        const user = {
            name: "Raquib",
            email: "invalid-email",
            password: "password123"
        };

        const result = validateRegistration(user);

        expect(result.valid).toBe(false);
    });
});