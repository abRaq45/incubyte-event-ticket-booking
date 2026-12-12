import { describe, test, expect, jest, beforeEach } from "@jest/globals";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { registerUser, loginUser } from "../services/authService.js";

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

describe("User Login Service", () => {

    beforeEach(() => {
        jest.restoreAllMocks();
        process.env.JWT_SECRET = "test-secret-for-unit-tests";
    });

    test("should login successfully and return a JWT token", async () => {
        const hashedPassword = await bcrypt.hash("password123", 10);

        jest.spyOn(User, "findOne").mockResolvedValue({
            _id: "test-user-id",
            name: "Test User",
            email: "test@example.com",
            password: hashedPassword,
            role: "USER"
        });

        const result = await loginUser({
            email: "test@example.com",
            password: "password123"
        });

        expect(result.token).toBeDefined();
        expect(result.user.role).toBe("USER");
        expect(result.user.password).toBeUndefined();

        const decoded = jwt.verify(
            result.token,
            process.env.JWT_SECRET
        );

        expect(decoded.userId).toBe("test-user-id");
        expect(decoded.role).toBe("USER");
    });

    test("should reject an unregistered email", async () => {
        jest.spyOn(User, "findOne").mockResolvedValue(null);

        await expect(loginUser({
            email: "unknown@example.com",
            password: "password123"
        })).rejects.toThrow("Invalid credentials");
    });

    test("should reject an incorrect password", async () => {
        const hashedPassword = await bcrypt.hash("password123", 10);

        jest.spyOn(User, "findOne").mockResolvedValue({
            email: "test@example.com",
            password: hashedPassword,
            role: "USER"
        });

        await expect(loginUser({
            email: "test@example.com",
            password: "wrongpassword"
        })).rejects.toThrow("Invalid credentials");
    });
});