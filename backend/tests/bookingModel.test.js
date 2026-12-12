import {
    describe,
    test,
    expect
} from "@jest/globals";

import mongoose from "mongoose";
import Booking from "../models/Booking.js";

function createBookingData() {
    return {
        userId: new mongoose.Types.ObjectId(),
        eventId: new mongoose.Types.ObjectId(),
        quantity: 2,
        totalPrice: 1000
    };
}

describe("Booking Model", () => {

    test("should create a valid booking", async () => {

        const booking = new Booking(createBookingData());

        await expect(
            booking.validate()
        ).resolves.toBeUndefined();

        expect(booking.quantity).toBe(2);
        expect(booking.totalPrice).toBe(1000);
    });

    test("should assign CONFIRMED as the default status", () => {

        const booking = new Booking(createBookingData());

        expect(booking.status).toBe("CONFIRMED");
    });

    test("should automatically assign booking date", () => {

        const booking = new Booking(createBookingData());

        expect(booking.bookingDate).toBeInstanceOf(Date);
    });

    test("should reject a booking without userId", async () => {

        const booking = new Booking({
            ...createBookingData(),
            userId: undefined
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should reject a booking without eventId", async () => {

        const booking = new Booking({
            ...createBookingData(),
            eventId: undefined
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should reject zero ticket quantity", async () => {

        const booking = new Booking({
            ...createBookingData(),
            quantity: 0
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should reject negative ticket quantity", async () => {

        const booking = new Booking({
            ...createBookingData(),
            quantity: -2
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should reject fractional ticket quantity", async () => {

        const booking = new Booking({
            ...createBookingData(),
            quantity: 1.5
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should reject negative total price", async () => {

        const booking = new Booking({
            ...createBookingData(),
            totalPrice: -500
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should reject an invalid booking status", async () => {

        const booking = new Booking({
            ...createBookingData(),
            status: "INVALID"
        });

        await expect(
            booking.validate()
        ).rejects.toThrow();
    });

    test("should allow CANCELLED booking status", async () => {

        const booking = new Booking({
            ...createBookingData(),
            status: "CANCELLED"
        });

        await expect(
            booking.validate()
        ).resolves.toBeUndefined();
    });
});