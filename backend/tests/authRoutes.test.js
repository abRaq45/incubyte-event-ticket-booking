import { describe, test, expect, jest, afterEach } from "@jest/globals";
import request from "supertest";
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