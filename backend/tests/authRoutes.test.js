import {
    describe,
    test,
    expect,
    jest,
    beforeEach,
    afterEach
} from "@jest/globals";

import request from "supertest";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import app from "../app.js";
import User from "../models/User.js";

describe("Registration API", () => {

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test("should register a new user successfully", async () => {
        jest.spyOn(User, "findOne").mockResolvedValue(null);

        jest.spyOn(User, "create")
            .mockImplementation(async (data) => ({
                ...data,
                _id: "test-user-id"
            }));

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(201);
        expect(response.body.user.email).toBe("test@example.com");
        expect(response.body.user.role).toBe("USER");
        expect(response.body.user.password).toBeUndefined();
    });

    test("should reject invalid registration details", async () => {
        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "",
                email: "",
                password: ""
            });

        expect(response.status).toBe(400);
    });

    test("should reject duplicate email registration", async () => {
        jest.spyOn(User, "findOne").mockResolvedValue({
            email: "test@example.com"
        });

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "Test User",
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(409);
    });
});

describe("Login API", () => {

    beforeEach(() => {
        process.env.JWT_SECRET = "test-secret-for-unit-tests";
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test("should login successfully and return a token", async () => {
        const hashedPassword = await bcrypt.hash("password123", 10);

        jest.spyOn(User, "findOne").mockResolvedValue({
            _id: "test-user-id",
            name: "Test User",
            email: "test@example.com",
            password: hashedPassword,
            role: "USER"
        });

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "test@example.com",
                password: "password123"
            });

        expect(response.status).toBe(200);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.role).toBe("USER");
        expect(response.body.user.password).toBeUndefined();

        const decoded = jwt.verify(
            response.body.token,
            process.env.JWT_SECRET
        );

        expect(decoded.userId).toBe("test-user-id");
    });

    test("should reject invalid credentials", async () => {
        jest.spyOn(User, "findOne").mockResolvedValue(null);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "unknown@example.com",
                password: "wrongpassword"
            });

        expect(response.status).toBe(401);
    });

    test("should reject missing login credentials", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "",
                password: ""
            });

        expect(response.status).toBe(400);
    });
});