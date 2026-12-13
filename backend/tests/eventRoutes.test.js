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
import app from "../app.js";
import Event from "../models/Event.js";

const TEST_SECRET = "event-api-test-secret";
const EVENT_ID = "507f1f77bcf86cd799439011";

let adminToken;
let userToken;

function createEventData() {
    return {
        eventCode: "EVT001",
        name: "Music Concert",
        venue: "Pune",
        category: "Music",
        dateTime: new Date(Date.now() + 86400000).toISOString(),
        ticketPrice: 500,
        availableSeats: 100
    };
}

describe("Event API", () => {

    const originalSecret = process.env.JWT_SECRET;

    beforeEach(() => {

        process.env.JWT_SECRET = TEST_SECRET;

        adminToken = jwt.sign(
            {
                userId: "test-admin-id",
                role: "ADMIN"
            },
            TEST_SECRET,
            { expiresIn: "1h" }
        );

        userToken = jwt.sign(
            {
                userId: "test-user-id",
                role: "USER"
            },
            TEST_SECRET,
            { expiresIn: "1h" }
        );
    });

    afterEach(() => {

        jest.restoreAllMocks();

        if (originalSecret === undefined) {
            delete process.env.JWT_SECRET;
        } else {
            process.env.JWT_SECRET = originalSecret;
        }
    });

    test("should allow ADMIN to create an event", async () => {

        const eventData = createEventData();

        jest.spyOn(Event, "findOne")
            .mockResolvedValue(null);

        jest.spyOn(Event, "create")
            .mockResolvedValue({
                ...eventData,
                _id: "test-event-id"
            });

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(eventData);

        expect(response.statusCode).toBe(201);
        expect(response.body.event.name).toBe("Music Concert");
    });

    test("should prevent USER from creating an event", async () => {

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${userToken}`)
            .send(createEventData());

        expect(response.statusCode).toBe(403);
    });

    test("should return upcoming events", async () => {

        const events = [createEventData()];

        jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue(events)
            });

        const response = await request(app)
            .get("/api/events")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.events).toHaveLength(1);
        expect(response.body.events[0].name).toBe("Music Concert");
    });

    test("should search and filter events", async () => {

        const events = [createEventData()];

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue(events)
            });

        const response = await request(app)
            .get("/api/events?name=Music&category=Music")
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.events).toHaveLength(1);

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                name: {
                    $regex: "Music",
                    $options: "i"
                },
                category: {
                    $regex: "^Music$",
                    $options: "i"
                }
            })
        );
    });

    test("should allow ADMIN to update an event", async () => {

        jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                name: "Updated Concert"
            });

        const response = await request(app)
            .put(`/api/events/${EVENT_ID}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Updated Concert"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.event.name).toBe("Updated Concert");
    });

    test("should allow ADMIN to delete an event", async () => {

        jest.spyOn(Event, "findByIdAndDelete")
            .mockResolvedValue(createEventData());

        const response = await request(app)
            .delete(`/api/events/${EVENT_ID}`)
            .set("Authorization", `Bearer ${adminToken}`);

        expect(response.statusCode).toBe(200);
    });

    test("should reject unauthenticated requests", async () => {

        const response = await request(app)
            .get("/api/events");

        expect(response.statusCode).toBe(401);
    });

    test("should reject duplicate event codes", async () => {

        jest.spyOn(Event, "findOne")
            .mockResolvedValue(createEventData());

        const response = await request(app)
            .post("/api/events")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(createEventData());

        expect(response.statusCode).toBe(409);
    });

    test("should return 404 when updating a nonexistent event", async () => {

        jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue(null);

        const response = await request(app)
            .put(`/api/events/${EVENT_ID}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                name: "Updated Concert"
            });

        expect(response.statusCode).toBe(404);
    });

    test("should prevent USER from updating an event", async () => {

        const response = await request(app)
            .put(`/api/events/${EVENT_ID}`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                name: "Updated Concert"
            });

        expect(response.statusCode).toBe(403);
    });

    test("should prevent USER from deleting an event", async () => {

        const response = await request(app)
            .delete(`/api/events/${EVENT_ID}`)
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(403);
    });

    // Assessment-specific endpoint tests

    test("should support the dedicated event search endpoint", async () => {

        const events = [createEventData()];

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue(events)
            });

        const response = await request(app)
            .get("/api/events/search")
            .query({
                name: "Music",
                minPrice: 100,
                maxPrice: 1000
            })
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.events).toHaveLength(1);

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                name: {
                    $regex: "Music",
                    $options: "i"
                },
                ticketPrice: {
                    $gte: 100,
                    $lte: 1000
                }
            })
        );
    });

    test("should require authentication for event search", async () => {

        const response = await request(app)
            .get("/api/events/search");

        expect(response.statusCode).toBe(401);
    });

    test("should reject invalid ticket quantity through event booking endpoint", async () => {

        const response = await request(app)
            .post(`/api/events/${EVENT_ID}/book`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                tickets: 0
            });

        expect(response.statusCode).toBe(400);
        expect(response.body.message).toBe("Invalid ticket quantity");
    });

    test("should require authentication for event booking", async () => {

        const response = await request(app)
            .post(`/api/events/${EVENT_ID}/book`)
            .send({
                tickets: 2
            });

        expect(response.statusCode).toBe(401);
    });

    test("should allow ADMIN to add seats using the required endpoint", async () => {

        const updateMock = jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                availableSeats: 150
            });

        const response = await request(app)
            .post(`/api/events/${EVENT_ID}/add-seats`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                seats: 50
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.event.availableSeats).toBe(150);

        expect(updateMock).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: EVENT_ID
            }),
            {
                $inc: {
                    availableSeats: 50
                }
            },
            {
                new: true
            }
        );
    });

    test("should prevent USER from adding seats using the required endpoint", async () => {

        const response = await request(app)
            .post(`/api/events/${EVENT_ID}/add-seats`)
            .set("Authorization", `Bearer ${userToken}`)
            .send({
                seats: 50
            });

        expect(response.statusCode).toBe(403);
    });

    test("should reject an invalid price range", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        const response = await request(app)
            .get("/api/events/search")
            .query({
                minPrice: 1000,
                maxPrice: 100
            })
            .set("Authorization", `Bearer ${userToken}`);

        expect(response.statusCode).toBe(400);
        expect(findMock).not.toHaveBeenCalled();
    });
});