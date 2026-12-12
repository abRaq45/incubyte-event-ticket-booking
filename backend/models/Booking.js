import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true
    },

    quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: {
            validator: Number.isSafeInteger,
            message: "Ticket quantity must be a whole number"
        }
    },

    totalPrice: {
        type: Number,
        required: true,
        min: 0,
        validate: {
            validator: Number.isFinite,
            message: "Total price must be a valid number"
        }
    },

    bookingDate: {
        type: Date,
        required: true,
        default: Date.now
    },

    status: {
        type: String,
        enum: ["CONFIRMED", "CANCELLED"],
        default: "CONFIRMED",
        required: true
    }

}, {
    timestamps: true
});

bookingSchema.index({ userId: 1, bookingDate: -1 });
bookingSchema.index({ eventId: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;