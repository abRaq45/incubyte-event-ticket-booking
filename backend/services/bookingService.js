import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";

export async function bookTickets(userId, eventId, quantity) {

    if (!Number.isSafeInteger(quantity) || quantity < 1) {
        throw new Error("Invalid ticket quantity");
    }

    const session = await mongoose.startSession();

    try {

        const booking = await session.withTransaction(async () => {

            const event = await Event.findById(eventId)
                .session(session);

            if (!event) {
                throw new Error("Event not found");
            }

            if (new Date(event.dateTime) <= new Date()) {
                throw new Error("Cannot book tickets for past events");
            }

            if (event.availableSeats < quantity) {
                throw new Error("Insufficient available seats");
            }

            const updatedEvent = await Event.findOneAndUpdate(
                {
                    _id: eventId,
                    availableSeats: {
                        $gte: quantity
                    },
                    dateTime: {
                        $gt: new Date()
                    }
                },
                {
                    $inc: {
                        availableSeats: -quantity
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedEvent) {
                throw new Error("Event availability changed");
            }

            const totalPrice = Math.round(
                updatedEvent.ticketPrice * quantity * 100
            ) / 100;

            const bookings = await Booking.create(
                [{
                    userId,
                    eventId,
                    quantity,
                    totalPrice,
                    status: "CONFIRMED"
                }],
                {
                    session
                }
            );

            return bookings[0];
        });

        return booking;

    } finally {

        await session.endSession();
    }
}


export async function getUserBookings(userId) {

    return await Booking.find({
        userId
    })
        .populate("eventId")
        .sort({
            bookingDate: -1
        });
}


export async function cancelBooking(userId, bookingId) {

    const session = await mongoose.startSession();

    try {

        const cancelledBooking = await session.withTransaction(async () => {

            const booking = await Booking.findById(bookingId)
                .session(session);

            if (!booking) {
                throw new Error("Booking not found");
            }

            if (booking.userId.toString() !== userId.toString()) {
                throw new Error("You cannot cancel this booking");
            }

            if (booking.status === "CANCELLED") {
                throw new Error("Booking already cancelled");
            }

            const event = await Event.findById(booking.eventId)
                .session(session);

            if (!event) {
                throw new Error("Event not found");
            }

            if (new Date(event.dateTime) <= new Date()) {
                throw new Error(
                    "Cannot cancel booking after event starts"
                );
            }

            const updatedBooking = await Booking.findOneAndUpdate(
                {
                    _id: bookingId,
                    userId,
                    status: "CONFIRMED"
                },
                {
                    $set: {
                        status: "CANCELLED"
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedBooking) {
                throw new Error("Booking already cancelled");
            }

            const updatedEvent = await Event.findOneAndUpdate(
                {
                    _id: booking.eventId,
                    dateTime: {
                        $gt: new Date()
                    }
                },
                {
                    $inc: {
                        availableSeats: booking.quantity
                    }
                },
                {
                    new: true,
                    session
                }
            );

            if (!updatedEvent) {
                throw new Error("Event availability changed");
            }

            return updatedBooking;
        });

        return cancelledBooking;

    } finally {

        await session.endSession();
    }
}