import {
    describe,
    test,
    expect,
    jest,
    afterEach
} from "@jest/globals";

import Event from "../models/Event.js";

import {
    createEvent,
    getUpcomingEvents,
    updateEvent,
    deleteEvent
} from "../services/eventService.js";

function createEventData() {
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

describe("Event Service", () => {

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test("should create a new event successfully", async () => {

        const eventData = createEventData();

        jest.spyOn(Event, "findOne").mockResolvedValue(null);

        jest.spyOn(Event, "create").mockResolvedValue({
            ...eventData,
            _id: "test-event-id"
        });

        const event = await createEvent(eventData);

        expect(event.eventCode).toBe("EVT001");
        expect(event.name).toBe("Music Concert");
        expect(event.availableSeats).toBe(100);
    });

    test("should reject duplicate event codes", async () => {

        jest.spyOn(Event, "findOne").mockResolvedValue({
            eventCode: "EVT001"
        });

        await expect(
            createEvent(createEventData())
        ).rejects.toThrow("Event code already exists");
    });

    test("should return upcoming events", async () => {

        const events = [createEventData()];

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue(events)
            });

        const result = await getUpcomingEvents();

        expect(result).toEqual(events);

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                dateTime: {
                    $gt: expect.any(Date)
                }
            })
        );
    });

    test("should update an existing event", async () => {

        jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                name: "Updated Music Concert"
            });

        const event = await updateEvent(
            "test-event-id",
            { name: "Updated Music Concert" }
        );

        expect(event.name).toBe("Updated Music Concert");
    });

    test("should reject updating a nonexistent event", async () => {

        jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue(null);

        await expect(
            updateEvent("test-event-id", {
                name: "Updated Event"
            })
        ).rejects.toThrow("Event not found");
    });

    test("should update an event image URL", async () => {

        const imageUrl = "https://example.com/concert.jpg";

        const updateMock = jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                imageUrl
            });

        const event = await updateEvent(
            "test-event-id",
            { imageUrl }
        );

        expect(updateMock).toHaveBeenCalledWith(
            "test-event-id",
            { $set: { imageUrl } },
            { new: true, runValidators: true }
        );

        expect(event.imageUrl).toBe(imageUrl);
    });

    test("should allow removing an event image URL", async () => {

        const updateMock = jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                imageUrl: ""
            });

        await updateEvent(
            "test-event-id",
            { imageUrl: "" }
        );

        expect(updateMock).toHaveBeenCalledWith(
            "test-event-id",
            { $set: { imageUrl: "" } },
            { new: true, runValidators: true }
        );
    });

    test("should preserve image when updating other event details", async () => {

        const imageUrl = "https://example.com/concert.jpg";

        const updateMock = jest.spyOn(Event, "findByIdAndUpdate")
            .mockResolvedValue({
                ...createEventData(),
                name: "Updated Concert",
                imageUrl
            });

        const event = await updateEvent(
            "test-event-id",
            { name: "Updated Concert" }
        );

        expect(updateMock).toHaveBeenCalledWith(
            "test-event-id",
            { $set: { name: "Updated Concert" } },
            { new: true, runValidators: true }
        );

        expect(event.imageUrl).toBe(imageUrl);
    });

    test("should delete an existing event", async () => {

        const deleteMock = jest.spyOn(Event, "findByIdAndDelete")
            .mockResolvedValue(createEventData());

        await deleteEvent("test-event-id");

        expect(deleteMock).toHaveBeenCalledWith("test-event-id");
    });

    test("should reject deleting a nonexistent event", async () => {

        jest.spyOn(Event, "findByIdAndDelete")
            .mockResolvedValue(null);

        await expect(
            deleteEvent("test-event-id")
        ).rejects.toThrow("Event not found");
    });
});

describe("Event Search and Filtering", () => {

    afterEach(() => {
        jest.restoreAllMocks();
    });

    test("should search upcoming events by name", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            name: "Music"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                name: {
                    $regex: "Music",
                    $options: "i"
                }
            })
        );
    });

    test("should filter upcoming events by category", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            category: "Music"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                category: {
                    $regex: "^Music$",
                    $options: "i"
                }
            })
        );
    });

    test("should filter upcoming events by venue", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            venue: "Pune"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                venue: {
                    $regex: "Pune",
                    $options: "i"
                }
            })
        );
    });

    test("should support multiple filters together", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            name: "Concert",
            category: "Music",
            venue: "Pune"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                dateTime: {
                    $gt: expect.any(Date)
                },
                name: {
                    $regex: "Concert",
                    $options: "i"
                },
                category: {
                    $regex: "^Music$",
                    $options: "i"
                },
                venue: {
                    $regex: "Pune",
                    $options: "i"
                }
            })
        );
    });

    // Date and price range filtering tests

    test("should filter upcoming events by date range", async () => {

        const startDate = new Date(
            Date.now() + 86400000
        );

        const endDate = new Date(
            Date.now() + 604800000
        );

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString()
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                dateTime: {
                    $gt: expect.any(Date),
                    $gte: startDate,
                    $lte: endDate
                }
            })
        );
    });

    test("should filter events by price range", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            minPrice: "100",
            maxPrice: "1000"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                ticketPrice: {
                    $gte: 100,
                    $lte: 1000
                }
            })
        );
    });

    test("should support a minimum price of zero", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            minPrice: "0"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                ticketPrice: {
                    $gte: 0
                }
            })
        );
    });

    test("should support filtering by maximum price only", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await getUpcomingEvents({
            maxPrice: "500"
        });

        expect(findMock).toHaveBeenCalledWith(
            expect.objectContaining({
                ticketPrice: {
                    $lte: 500
                }
            })
        );
    });

    test("should reject invalid date filters", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await expect(
            getUpcomingEvents({
                startDate: "invalid-date"
            })
        ).rejects.toThrow("Invalid date filter");

        expect(findMock).not.toHaveBeenCalled();
    });

    test("should reject reversed date ranges", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await expect(
            getUpcomingEvents({
                startDate: "2027-02-28",
                endDate: "2027-01-01"
            })
        ).rejects.toThrow("Invalid date range");

        expect(findMock).not.toHaveBeenCalled();
    });

    test("should reject invalid price filters", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await expect(
            getUpcomingEvents({
                minPrice: "-100"
            })
        ).rejects.toThrow("Invalid price filter");

        await expect(
            getUpcomingEvents({
                maxPrice: "abc"
            })
        ).rejects.toThrow("Invalid price filter");

        expect(findMock).not.toHaveBeenCalled();
    });

    test("should reject reversed price ranges", async () => {

        const findMock = jest.spyOn(Event, "find")
            .mockReturnValue({
                sort: jest.fn().mockResolvedValue([])
            });

        await expect(
            getUpcomingEvents({
                minPrice: "1000",
                maxPrice: "100"
            })
        ).rejects.toThrow("Invalid price range");

        expect(findMock).not.toHaveBeenCalled();
    });
});