import {
    describe,
    test,
    expect,
    jest,
    afterEach
} from "@jest/globals";

import mongoose from "mongoose";
import Event from "../models/Event.js";
import { addSeats } from "../services/eventService.js";

const eventId = new mongoose.Types.ObjectId().toString();

describe("Admin Seat Management", () => {

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test("should successfully add seats to an event", async () => {

        const updateMock = jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue({
                _id: eventId,
                name: "Music Concert",
                availableSeats: 120
            });

        const event = await addSeats(eventId, 20);

        expect(event.availableSeats).toBe(120);

        expect(updateMock).toHaveBeenCalledWith(
            expect.objectContaining({
                _id: eventId
            }),
            {
                $inc: {
                    availableSeats: 20
                }
            },
            expect.objectContaining({
                new: true
            })
        );
    });

    test("should reject adding zero seats", async () => {

        await expect(
            addSeats(eventId, 0)
        ).rejects.toThrow("Invalid seat quantity");
    });

    test("should reject adding negative seats", async () => {

        await expect(
            addSeats(eventId, -10)
        ).rejects.toThrow("Invalid seat quantity");
    });

    test("should reject fractional seats", async () => {

        await expect(
            addSeats(eventId, 2.5)
        ).rejects.toThrow("Invalid seat quantity");
    });

    test("should reject string seat quantity", async () => {

        await expect(
            addSeats(eventId, "20")
        ).rejects.toThrow("Invalid seat quantity");
    });

    test("should reject adding seats to a nonexistent event", async () => {

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue(null);

        jest.spyOn(Event, "findById")
            .mockResolvedValue(null);

        await expect(
            addSeats(eventId, 20)
        ).rejects.toThrow("Event not found");
    });

    test("should reject unsafe integer seat quantity", async () => {

        await expect(
            addSeats(eventId, Number.MAX_SAFE_INTEGER + 1)
        ).rejects.toThrow("Invalid seat quantity");
    });

    test("should reject exceeding the maximum safe seat count", async () => {

        jest.spyOn(Event, "findOneAndUpdate")
            .mockResolvedValue(null);

        jest.spyOn(Event, "findById")
            .mockResolvedValue({
                _id: eventId,
                availableSeats: Number.MAX_SAFE_INTEGER
            });

        await expect(
            addSeats(eventId, 1)
        ).rejects.toThrow("Seat capacity limit exceeded");
    });
});