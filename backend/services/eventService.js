import Event from "../models/Event.js";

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

export async function getUpcomingEvents() {

    return await Event.find({
        dateTime: {
            $gt: new Date()
        }
    }).sort({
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
        "ticketPrice"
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
            { $set: updates },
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