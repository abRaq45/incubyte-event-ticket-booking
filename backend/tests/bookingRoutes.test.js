import {
    describe,
    test,
    expect,
    jest,
    beforeEach,
    afterEach
} from "@jest/globals";

import request from "supertest";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import app from "../app.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";

const userId = new mongoose.Types.ObjectId().toString();
const adminId = new mongoose.Types.ObjectId().toString();
const eventId = new mongoose.Types.ObjectId().toString();
const bookingId = new mongoose.Types.ObjectId().toString();

const secret = "booking-api-test-secret";

let userToken;
let adminToken;
let session;

function createEventData() {
    return {
        _id: eventId,
        name: "Music Concert",
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 100
    };
}

function createBookingData() {
    return {
        _id: bookingId,
        userId,
        eventId,
        quantity: 2,
        totalPrice: 1000,
        status: "CONFIRMED"
    };
}

describe("Booking REST APIs", () => {

    const originalSecret = process.env.JWT_SECRET;

    beforeEach(() => {

        process.env.JWT_SECRET = secret;

        userToken = jwt.sign(
            { userId, role: "USER" },
            secret
        );

        adminToken = jwt.sign(
            { userId: adminId, role: "ADMIN" },
            secret
        );

        session = {
            withTransaction: jest.fn(async (callback) => {
                return await callback();
            }),
            endSession: jest.fn().mockResolvedValue(undefined)
        };

        jest.spyOn(mongoose, "startSession")
            .mockResolvedValue(session);
    });

    afterEach(() => {

        jest.restoreAllMocks();

        if (originalSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = originalSecret;
        }
    });

    test("should book tickets successfully", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createEventData()
                )
            });

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                availableSeats: 98
            });

        jest.spyOn(Booking, "create")
            .mockResolvedValue([
                createBookingData()
            ]);

        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                eventId,
                quantity: 2
            });

        expect(response.status).toBe(201);
        expect(response.body.booking.quantity).toBe(2);
        expect(response.body.booking.totalPrice).toBe(1000);
    });

    test("should reject booking without authentication", async () => {

        const response = await request(app)
            .post("/api/bookings")
            .send({
                eventId,
                quantity: 2
            });

        expect(response.status).toBe(401);
    });

    test("should reject invalid ticket quantity", async () => {

        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                eventId,
                quantity: 0
            });

        expect(response.status).toBe(400);
    });

    test("should reject booking for a nonexistent event", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(null)
            });

        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                eventId,
                quantity: 2
            });

        expect(response.status).toBe(404);
    });

    test("should reject booking when seats are insufficient", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue({
                    ...createEventData(),
                    availableSeats: 1
                })
            });

        const response = await request(app)
            .post("/api/bookings")
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                eventId,
                quantity: 2
            });

        expect(response.status).toBe(409);
    });

    test("should return authenticated user's bookings", async () => {

        const findMock = jest.spyOn(Booking, "find")
            .mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue([
                        createBookingData()
                    ])
                })
            });

        const response = await request(app)
            .get("/api/bookings/my")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(200);
        expect(response.body.bookings).toHaveLength(1);
        expect(findMock).toHaveBeenCalledWith({ userId });
    });

    test("should reject viewing bookings without authentication", async () => {

        const response = await request(app)
            .get("/api/bookings/my");

        expect(response.status).toBe(401);
    });

    test("should cancel a booking successfully", async () => {

        jest.spyOn(Booking, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createBookingData()
                )
            });

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createEventData()
                )
            });

        jest.spyOn(Booking, "findOneAndUpdate")
            .mockResolvedValue({
                ...createBookingData(),
                status: "CANCELLED"
            });

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue(createEventData());

        const response = await request(app)
            .patch(`/api/bookings/${bookingId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(200);
        expect(response.body.booking.status).toBe("CANCELLED");
    });

    test("should reject cancellation of another user's booking", async () => {

        jest.spyOn(Booking, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue({
                    ...createBookingData(),
                    userId: adminId
                })
            });

        const response = await request(app)
            .patch(`/api/bookings/${bookingId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(403);
    });

    test("should reject cancellation of an already cancelled booking", async () => {

        jest.spyOn(Booking, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue({
                    ...createBookingData(),
                    status: "CANCELLED"
                })
            });

        const response = await request(app)
            .patch(`/api/bookings/${bookingId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(409);
    });

    test("should reject cancellation of a nonexistent booking", async () => {

        jest.spyOn(Booking, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(null)
            });

        const response = await request(app)
            .patch(`/api/bookings/${bookingId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(404);
    });

    test("should allow admin to add seats", async () => {

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                availableSeats: 120
            });

        const response = await request(app)
            .patch(`/api/events/${eventId}/seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                quantity: 20
            });

        expect(response.status).toBe(200);
        expect(response.body.event.availableSeats).toBe(120);
    });

    test("should prevent normal users from adding seats", async () => {

        const response = await request(app)
            .patch(`/api/events/${eventId}/seats`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                quantity: 20
            });

        expect(response.status).toBe(403);
    });

    test("should reject invalid seat quantity", async () => {

        const response = await request(app)
            .patch(`/api/events/${eventId}/seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                quantity: -5
            });

        expect(response.status).toBe(400);
    });

    test("should reject adding seats without authentication", async () => {

        const response = await request(app)
            .patch(`/api/events/${eventId}/seats`)
            .send({
                quantity: 20
            });

        expect(response.status).toBe(401);
    });

    // Assessment-specific endpoint tests

    test("should book tickets using the required event endpoint", async () => {

        const findMock = jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createEventData()
                )
            });

        const updateMock = jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                availableSeats: 98
            });

        jest.spyOn(Booking, "create")
            .mockResolvedValue([
                createBookingData()
            ]);

        const response = await request(app)
            .post(`/api/events/${eventId}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                tickets: 2
            });

        expect(response.status).toBe(201);
        expect(response.body.booking.quantity).toBe(2);
        expect(response.body.booking.totalPrice).toBe(1000);

        expect(findMock).toHaveBeenCalledWith(eventId);

        expect(updateMock).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: eventId
            }),
            {
                $inc: {
                    availableSeats: -2
                }
            },
            expect.objectContaining({
                session
            })
        );
    });

    test("should return own bookings using the required endpoint", async () => {

        const findMock = jest.spyOn(Booking, "find")
            .mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue([
                        createBookingData()
                    ])
                })
            });

        const response = await request(app)
            .get("/api/bookings/me")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(200);
        expect(response.body.bookings).toHaveLength(1);
        expect(findMock).toHaveBeenCalledWith({ userId });
    });

    test("should require authentication for the me endpoint", async () => {

        const response = await request(app)
            .get("/api/bookings/me");

        expect(response.status).toBe(401);
    });

    test("should cancel a booking using the required POST endpoint", async () => {

        jest.spyOn(Booking, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createBookingData()
                )
            });

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createEventData()
                )
            });

        jest.spyOn(Booking, "findOneAndUpdate")
            .mockResolvedValue({
                ...createBookingData(),
                status: "CANCELLED"
            });

        const updateMock = jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue(createEventData());

        const response = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(200);
        expect(response.body.booking.status).toBe("CANCELLED");

        expect(updateMock).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: eventId
            }),
            {
                $inc: {
                    availableSeats: 2
                }
            },
            expect.objectContaining({
                session
            })
        );
    });

    test("should prevent cancelling another user's booking through POST", async () => {

        jest.spyOn(Booking, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue({
                    ...createBookingData(),
                    userId: adminId
                })
            });

        const response = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.status).toBe(403);
    });
});