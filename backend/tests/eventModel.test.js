import {
    describe,
    test,
    expect
} from "@jest/globals";

import Event from "../models/Event.js";

function createValidEvent() {
    return {
        eventCode: "EVT001",
        name: "Music Concert",
        venue: "Pune",
        category: "Music",
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        availableSeats: 100
    };
}

describe("Event Model", () => {

    test("should create a valid event", async () => {

        const event = new Event(createValidEvent());

        await expect(event.validate()).resolves.toBeUndefined();
    });

    test("should reject an event without an event code", async () => {

        const event = new Event({
            ...createValidEvent(),
            eventCode: ""
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should reject an event without a name", async () => {

        const event = new Event({
            ...createValidEvent(),
            name: ""
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should reject a negative ticket price", async () => {

        const event = new Event({
            ...createValidEvent(),
            ticketPrice: -500
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should reject negative available seats", async () => {

        const event = new Event({
            ...createValidEvent(),
            availableSeats: -10
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should reject fractional available seats", async () => {

        const event = new Event({
            ...createValidEvent(),
            availableSeats: 10.5
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should allow an event with zero available seats", async () => {

        const event = new Event({
            ...createValidEvent(),
            availableSeats: 0
        });

        await expect(event.validate()).resolves.toBeUndefined();
    });

    test("should reject an invalid event date", async () => {

        const event = new Event({
            ...createValidEvent(),
            dateTime: "invalid-date"
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should allow an event with a valid image URL", async () => {

        const imageUrl = "https://example.com/concert.jpg";

        const event = new Event({
            ...createValidEvent(),
            imageUrl
        });

        await expect(event.validate()).resolves.toBeUndefined();

        expect(event.imageUrl).toBe(imageUrl);
    });

    test("should allow an event without an image URL", async () => {

        const event = new Event(createValidEvent());

        await expect(event.validate()).resolves.toBeUndefined();

        expect(event.imageUrl).toBe("");
    });

    test("should reject an invalid image URL", async () => {

        const event = new Event({
            ...createValidEvent(),
            imageUrl: "invalid-image-url"
        });

        await expect(event.validate()).rejects.toThrow();
    });

    test("should reject an unsupported image URL protocol", async () => {

        const event = new Event({
            ...createValidEvent(),
            imageUrl: "javascript:alert(1)"
        });

        await expect(event.validate()).rejects.toThrow();
    });
});