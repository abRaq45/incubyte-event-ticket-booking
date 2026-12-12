import {
    describe,
    test,
    expect,
    jest,
    beforeEach,
    afterEach
} from "@jest/globals";

import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";

import {
    bookTickets,
    getUserBookings
} from "../services/bookingService.js";

const userId = new mongoose.Types.ObjectId().toString();
const eventId = new mongoose.Types.ObjectId().toString();

function createEventData() {
    return {
        _id: eventId,
        name: "Music Concert",
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 100
    };
}

describe("Booking Service", () => {

    let session;

    beforeEach(() => {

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
    });

    test("should book tickets successfully", async () => {

        const event = createEventData();

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(event)
            });

        const updateMock = jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                ...event,
                availableSeats: 98
            });

        const createMock = jest.spyOn(Booking, "create")
            .mockResolvedValue([{
                userId,
                eventId,
                quantity: 2,
                totalPrice: 1000,
                status: "CONFIRMED"
            }]);

        const booking = await bookTickets(userId, eventId, 2);

        expect(booking.quantity).toBe(2);
        expect(booking.totalPrice).toBe(1000);
        expect(booking.status).toBe("CONFIRMED");

        expect(updateMock).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: eventId,
                availableSeats: { $gte: 2 },
                dateTime: { $gt: expect.any(Date) }
            }),
            { $inc: { availableSeats: -2 } },
            expect.objectContaining({ session })
        );

        expect(createMock).toHaveBeenCalledWith(
            [expect.objectContaining({
                userId,
                eventId,
                quantity: 2,
                totalPrice: 1000
            })],
            { session }
        );

        expect(session.withTransaction).toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalled();
    });

    test("should reject zero ticket quantity", async () => {

        await expect(
            bookTickets(userId, eventId, 0)
        ).rejects.toThrow("Invalid ticket quantity");
    });

    test("should reject negative ticket quantity", async () => {

        await expect(
            bookTickets(userId, eventId, -2)
        ).rejects.toThrow("Invalid ticket quantity");
    });

    test("should reject fractional ticket quantity", async () => {

        await expect(
            bookTickets(userId, eventId, 1.5)
        ).rejects.toThrow("Invalid ticket quantity");
    });

    test("should reject booking for a nonexistent event", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(null)
            });

        await expect(
            bookTickets(userId, eventId, 2)
        ).rejects.toThrow("Event not found");
    });

    test("should reject booking for a past event", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue({
                    ...createEventData(),
                    dateTime: new Date(Date.now() - 86400000)
                })
            });

        await expect(
            bookTickets(userId, eventId, 2)
        ).rejects.toThrow("Cannot book tickets for past events");
    });

    test("should reject booking when seats are insufficient", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue({
                    ...createEventData(),
                    availableSeats: 1
                })
            });

        await expect(
            bookTickets(userId, eventId, 2)
        ).rejects.toThrow("Insufficient available seats");
    });

    test("should reject booking when seats become unavailable", async () => {

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(
                    createEventData()
                )
            });

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue(null);

        const createMock = jest.spyOn(Booking, "create");

        await expect(
            bookTickets(userId, eventId, 2)
        ).rejects.toThrow("Event availability changed");

        expect(createMock).not.toHaveBeenCalled();
        expect(session.endSession).toHaveBeenCalled();
    });

    test("should calculate total price correctly", async () => {

        const event = createEventData();

        jest.spyOn(Event, "findById")
            .mockReturnValue({
                session: jest.fn().mockResolvedValue(event)
            });

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                ...event,
                availableSeats: 95
            });

        const createMock = jest.spyOn(Booking, "create")
            .mockImplementation(async (bookings) => bookings);

        const booking = await bookTickets(userId, eventId, 5);

        expect(booking.totalPrice).toBe(2500);

        expect(createMock).toHaveBeenCalledWith(
            [expect.objectContaining({
                quantity: 5,
                totalPrice: 2500
            })],
            { session }
        );
    });

    test("should return only the authenticated user's bookings", async () => {

        const bookings = [{
            userId,
            eventId,
            quantity: 2,
            totalPrice: 1000,
            status: "CONFIRMED"
        }];

        const findMock = jest.spyOn(Booking, "find")
            .mockReturnValue({
                populate: jest.fn().mockReturnValue({
                    sort: jest.fn().mockResolvedValue(bookings)
                })
            });

        const result = await getUserBookings(userId);

        expect(result).toEqual(bookings);

        expect(findMock).toHaveBeenCalledWith({
            userId
        });
    });
});