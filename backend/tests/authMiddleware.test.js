import {
    describe,
    test,
    expect,
    beforeEach
} from "@jest/globals";

import express from "express";
import request from "supertest";
import jwt from "jsonwebtoken";

import {
    authenticate,
    authorizeAdmin
} from "../middleware/authMiddleware.js";

const app = express();

app.get("/protected", authenticate, (req, res) => {
    res.status(200).json({
        user: req.user
    });
});

app.get("/admin", authenticate, authorizeAdmin, (req, res) => {
    res.status(200).json({
        message: "Admin access granted"
    });
});

function generateToken(role) {
    return jwt.sign(
        {
            userId: "test-user-id",
            role: role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1h"
        }
    );
}

describe("Authentication Middleware", () => {

    beforeEach(() => {
        process.env.JWT_SECRET = "test-secret-for-unit-tests";
    });

    test("should allow access with a valid token", async () => {

        const token = generateToken("USER");

        const response = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.user.userId).toBe("test-user-id");
    });

    test("should reject requests without a token", async () => {

        const response = await request(app)
            .get("/protected");

        expect(response.status).toBe(401);
    });

    test("should reject an invalid token", async () => {

        const response = await request(app)
            .get("/protected")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
    });

    test("should reject an expired token", async () => {

        const token = jwt.sign(
            {
                userId: "test-user-id",
                role: "USER"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: -1
            }
        );

        const response = await request(app)
            .get("/protected")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(401);
    });

    test("should allow ADMIN to access admin routes", async () => {

        const token = generateToken("ADMIN");

        const response = await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
    });

    test("should prevent USER from accessing admin routes", async () => {

        const token = generateToken("USER");

        const response = await request(app)
            .get("/admin")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(403);
    });
});