import {
    createEvent,
    getUpcomingEvents,
    updateEvent,
    deleteEvent,
    addSeats
} from "../services/eventService.js";


function handleEventError(error, res) {

    if (error.message === "Event code already exists") {
        return res.status(409).json({
            message: error.message
        });
    }

    if (error.message === "Event not found") {
        return res.status(404).json({
            message: error.message
        });
    }

    if (
        error.message === "Invalid seat quantity" ||
        error.message === "Invalid date filter" ||
        error.message === "Invalid date range" ||
        error.message === "Invalid price filter" ||
        error.message === "Invalid price range"
    ) {
        return res.status(400).json({
            message: error.message
        });
    }

    if (error.message === "Seat capacity limit exceeded") {
        return res.status(409).json({
            message: error.message
        });
    }

    if (
        error.name === "ValidationError" ||
        error.name === "CastError"
    ) {
        return res.status(400).json({
            message: error.message
        });
    }

    return res.status(500).json({
        message: "Internal server error"
    });
}


export async function create(req, res) {

    try {

        const event = await createEvent(req.body);

        return res.status(201).json({
            message: "Event created successfully",
            event
        });

    } catch (error) {

        return handleEventError(error, res);
    }
}


export async function getAll(req, res) {

    try {

        const events = await getUpcomingEvents(req.query);

        return res.status(200).json({
            events
        });

    } catch (error) {

        return handleEventError(error, res);
    }
}


export async function update(req, res) {

    try {

        const event = await updateEvent(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            message: "Event updated successfully",
            event
        });

    } catch (error) {

        return handleEventError(error, res);
    }
}


export async function remove(req, res) {

    try {

        await deleteEvent(req.params.id);

        return res.status(200).json({
            message: "Event deleted successfully"
        });

    } catch (error) {

        return handleEventError(error, res);
    }
}


export async function increaseSeats(req, res) {

    try {

        const body = req.body || {};

        const quantity = req.method === "POST"
            ? body.seats
            : body.quantity;

        const event = await addSeats(
            req.params.id,
            quantity
        );

        return res.status(200).json({
            message: "Seats added successfully",
            event
        });

    } catch (error) {

        return handleEventError(error, res);
    }
}