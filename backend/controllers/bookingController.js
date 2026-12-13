import mongoose from "mongoose";

import {
    bookTickets,
    getUserBookings,
    cancelBooking
} from "../services/bookingService.js";


function handleBookingError(error, res) {

    switch (error.message) {

        case "Invalid ticket quantity":
        case "Cannot book tickets for past events":
        case "Cannot cancel booking after event starts":

            return res.status(400).json({
                message: error.message
            });

        case "Event not found":
        case "Booking not found":

            return res.status(404).json({
                message: error.message
            });

        case "You cannot cancel this booking":

            return res.status(403).json({
                message: error.message
            });

        case "Insufficient available seats":
        case "Booking already cancelled":
        case "Event availability changed":

            return res.status(409).json({
                message: error.message
            });

        default:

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
}


export async function create(req, res) {

    try {

        const body = req.body || {};

        const eventId = req.params.id ?? body.eventId;

        const quantity = req.params.id !== undefined
            ? body.tickets
            : body.quantity;

        if (!mongoose.isObjectIdOrHexString(eventId)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const booking = await bookTickets(
            req.user.userId,
            eventId,
            quantity
        );

        return res.status(201).json({
            message: "Tickets booked successfully",
            booking
        });

    } catch (error) {

        return handleBookingError(error, res);
    }
}


export async function getMyBookings(req, res) {

    try {

        const bookings = await getUserBookings(
            req.user.userId
        );

        return res.status(200).json({
            bookings
        });

    } catch (error) {

        return handleBookingError(error, res);
    }
}


export async function cancel(req, res) {

    try {

        const bookingId = req.params.id;

        if (!mongoose.isObjectIdOrHexString(bookingId)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await cancelBooking(
            req.user.userId,
            bookingId
        );

        return res.status(200).json({
            message: "Booking cancelled successfully",
            booking
        });

    } catch (error) {

        return handleBookingError(error, res);
    }
}