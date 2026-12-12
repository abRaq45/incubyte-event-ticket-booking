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