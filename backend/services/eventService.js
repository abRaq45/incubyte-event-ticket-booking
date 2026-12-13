import Event from "../models/Event.js";


function escapeRegex(value) {

    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}


function parseDateFilter(value, isEndDate = false) {

    if (typeof value !== "string" || !value.trim()) {
        throw new Error("Invalid date filter");
    }

    const input = value.trim();

    const date = new Date(input);

    if (Number.isNaN(date.getTime())) {
        throw new Error("Invalid date filter");
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {

        if (date.toISOString().slice(0, 10) !== input) {
            throw new Error("Invalid date filter");
        }

        if (isEndDate) {
            date.setUTCHours(23, 59, 59, 999);
        }
    }

    return date;
}


function parsePriceFilter(value) {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        throw new Error("Invalid price filter");
    }

    if (typeof value === "string" && !value.trim()) {
        throw new Error("Invalid price filter");
    }

    const price = Number(value);

    if (!Number.isFinite(price) || price < 0) {
        throw new Error("Invalid price filter");
    }

    return price;
}


export async function createEvent(eventData) {

    const newEvent = new Event(eventData);

    await newEvent.validate();

    const existingEvent = await Event.findOne({
        eventCode: newEvent.eventCode
    });

    if (existingEvent) {
        throw new Error("Event code already exists");
    }

    try {

        return await Event.create(newEvent.toObject());

    } catch (error) {

        if (error.code === 11000) {
            throw new Error("Event code already exists");
        }

        throw error;
    }
}


export async function getUpcomingEvents(filters = {}) {

    const query = {
        dateTime: {
            $gt: new Date()
        }
    };

    if (typeof filters.name === "string" && filters.name.trim()) {

        query.name = {
            $regex: escapeRegex(filters.name.trim()),
            $options: "i"
        };
    }

    if (typeof filters.category === "string" && filters.category.trim()) {

        query.category = {
            $regex: `^${escapeRegex(filters.category.trim())}$`,
            $options: "i"
        };
    }

    if (typeof filters.venue === "string" && filters.venue.trim()) {

        query.venue = {
            $regex: escapeRegex(filters.venue.trim()),
            $options: "i"
        };
    }

    // Date range filtering

    let startDate;
    let endDate;

    if (filters.startDate !== undefined) {

        startDate = parseDateFilter(filters.startDate);

        query.dateTime.$gte = startDate;
    }

    if (filters.endDate !== undefined) {

        endDate = parseDateFilter(filters.endDate, true);

        query.dateTime.$lte = endDate;
    }

    if (startDate && endDate && startDate > endDate) {

        throw new Error("Invalid date range");
    }

    // Price range filtering

    let minPrice;
    let maxPrice;

    if (filters.minPrice !== undefined) {

        minPrice = parsePriceFilter(filters.minPrice);

        query.ticketPrice = {
            ...query.ticketPrice,
            $gte: minPrice
        };
    }

    if (filters.maxPrice !== undefined) {

        maxPrice = parsePriceFilter(filters.maxPrice);

        query.ticketPrice = {
            ...query.ticketPrice,
            $lte: maxPrice
        };
    }

    if (
        minPrice !== undefined &&
        maxPrice !== undefined &&
        minPrice > maxPrice
    ) {
        throw new Error("Invalid price range");
    }

    return await Event.find(query).sort({
        dateTime: 1
    });
}


export async function updateEvent(eventId, eventData) {

    const allowedFields = [
        "eventCode",
        "name",
        "venue",
        "category",
        "dateTime",
        "ticketPrice",
        "imageUrl"
    ];

    const updates = {};

    for (const field of allowedFields) {

        if (Object.hasOwn(eventData, field)) {
            updates[field] = eventData[field];
        }
    }

    try {

        const event = await Event.findByIdAndUpdate(
            eventId,
            {
                $set: updates
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!event) {
            throw new Error("Event not found");
        }

        return event;

    } catch (error) {

        if (error.code === 11000) {
            throw new Error("Event code already exists");
        }

        throw error;
    }
}


export async function deleteEvent(eventId) {

    const event = await Event.findByIdAndDelete(eventId);

    if (!event) {
        throw new Error("Event not found");
    }

    return event;
}


export async function addSeats(eventId, quantity) {

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
        throw new Error("Invalid seat quantity");
    }

    const event = await Event.findOneAndUpdate(
        {
            _id: eventId,
            availableSeats: {
                $lte: Number.MAX_SAFE_INTEGER - quantity
            }
        },
        {
            $inc: {
                availableSeats: quantity
            }
        },
        {
            new: true
        }
    );

    if (!event) {

        const existingEvent = await Event.findById(eventId);

        if (!existingEvent) {
            throw new Error("Event not found");
        }

        throw new Error("Seat capacity limit exceeded");
    }

    return event;
}