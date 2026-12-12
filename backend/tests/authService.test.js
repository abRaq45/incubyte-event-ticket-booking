import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { registerUser } from "../services/authService.js";

describe("User Registration Service", () => {

    beforeEach(() => {
        jest.restoreAllMocks();
    });

    test("should register a valid user with a hashed password", async () => {
        const userData = {
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        };

        jest.spyOn(User, "findOne").mockResolvedValue(null);

        const createMock = jest.spyOn(User, "create")
            .mockImplementation(async (data) => ({
                ...data,
                _id: "test-user-id"
            }));

        await registerUser(userData);

        const savedUser = createMock.mock.calls[0][0];

        expect(savedUser.password).not.toBe(userData.password);

        expect(
            await bcrypt.compare(userData.password, savedUser.password)
        ).toBe(true);

        expect(savedUser.role).toBe("USER");
    });

    test("should reject duplicate email addresses", async () => {
        jest.spyOn(User, "findOne").mockResolvedValue({
            email: "test@example.com"
        });

        await expect(registerUser({
            name: "Test User",
            email: "test@example.com",
            password: "password123"
        })).rejects.toThrow("Email already registered");
    });

    test("should reject invalid registration details", async () => {
        await expect(registerUser({
            name: "",
            email: "",
            password: ""
        })).rejects.toThrow();
    });

    test("should prevent registration as ADMIN", async () => {
        jest.spyOn(User, "findOne").mockResolvedValue(null);

        const createMock = jest.spyOn(User, "create")
            .mockImplementation(async (data) => data);

        await registerUser({
            name: "Test User",
            email: "test@example.com",
            password: "password123",
            role: "ADMIN"
        });

        expect(createMock.mock.calls[0][0].role).toBe("USER");
    });
});