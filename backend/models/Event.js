import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({

    eventCode: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        uppercase: true
    },

    name: {
        type: String,
        required: true,
        trim: true
    },

    venue: {
        type: String,
        required: true,
        trim: true
    },

    category: {
        type: String,
        required: true,
        trim: true
    },

    dateTime: {
        type: Date,
        required: true
    },

    ticketPrice: {
        type: Number,
        required: true,
        min: 0,
        validate: {
            validator: Number.isFinite,
            message: "Ticket price must be a valid number"
        }
    },

    availableSeats: {
        type: Number,
        required: true,
        min: 0,
        validate: {
            validator: Number.isSafeInteger,
            message: "Available seats must be a whole number"
        }
    },

    imageUrl: {
        type: String,
        trim: true,
        default: "",
        validate: {
            validator: function (value) {

                if (value === "") {
                    return true;
                }

                try {

                    const url = new URL(value);

                    return (
                        url.protocol === "http:" ||
                        url.protocol === "https:"
                    );

                } catch {

                    return false;
                }
            },
            message: "Image URL must be a valid HTTP or HTTPS URL"
        }
    }

}, {
    timestamps: true
});

const Event = mongoose.model("Event", eventSchema);

export default Event;