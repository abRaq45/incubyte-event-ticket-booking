import { describe, test, expect } from "@jest/globals";
import User from "../models/User.js";

describe("User Model", () => {

    test("should create a valid user", async () => {
        const user = new User({
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        });

        await expect(user.validate()).resolves.toBeUndefined();
    });

    test("should assign USER as the default role", () => {
        const user = new User({
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        });

        expect(user.role).toBe("USER");
    });

    test("should reject a user without an email", async () => {
        const user = new User({
            name: "Test User",
            password: "password123"
        });

        await expect(user.validate()).rejects.toHaveProperty(
            "errors.email"
        );
    });

    test("should reject an invalid role", async () => {
        const user = new User({
            name: "Test User",
            email: "test@example.com",
            password: "password123",
            role: "MANAGER"
        });

        await expect(user.validate()).rejects.toHaveProperty(
            "errors.role"
        );
    });
});