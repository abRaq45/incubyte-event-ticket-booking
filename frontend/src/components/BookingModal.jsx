import { useState } from "react";
import api from "../api/axios";
import "../styles/booking.css";

export default function BookingModal({
    event,
    onClose,
    onSuccess
}) {

    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const totalPrice = event.ticketPrice * quantity;

    function increaseQuantity() {

        if (quantity < event.availableSeats) {
            setQuantity(quantity + 1);
        }
    }

    function decreaseQuantity() {

        if (quantity > 1) {
            setQuantity(quantity - 1);
        }
    }

    async function handleBooking(e) {

        e.preventDefault();
        setError("");

        if (
            !Number.isSafeInteger(quantity) ||
            quantity < 1 ||
            quantity > event.availableSeats
        ) {
            setError("Please select a valid ticket quantity");
            return;
        }

        setLoading(true);

        try {

            const response = await api.post("/bookings", {
                eventId: event._id,
                quantity
            });

            onSuccess(response.data.booking);

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to complete booking"
            );

        } finally {

            setLoading(false);
        }
    }

    return (
        <div
            className="booking-overlay"
            onClick={() => !loading && onClose()}
        >

            <section
                className="booking-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="booking-title"
                onClick={(e) => e.stopPropagation()}
            >

                <div className="booking-modal-header">

                    <div>
                        <span className="booking-label">
                            RESERVE YOUR EXPERIENCE
                        </span>

                        <h2 id="booking-title">Book Tickets</h2>
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        aria-label="Close booking"
                        disabled={loading}
                        onClick={onClose}
                    >
                        ×
                    </button>

                </div>

                <div className="booking-event-info">

                    <h3>{event.name}</h3>

                    <p>📍 {event.venue}</p>

                    <p>
                        📅 {new Date(event.dateTime)
                            .toLocaleString("en-IN")}
                    </p>

                    <span className="booking-availability">
                        {event.availableSeats} seats available
                    </span>

                </div>

                {error && (
                    <div className="auth-error" role="alert">
                        {error}
                    </div>
                )}

                <form onSubmit={handleBooking}>

                    <div className="quantity-section">

                        <div>
                            <h4>Number of tickets</h4>
                            <p>Select your ticket quantity</p>
                        </div>

                        <div className="quantity-control">

                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={decreaseQuantity}
                                disabled={quantity <= 1 || loading}
                            >
                                −
                            </button>

                            <span>{quantity}</span>

                            <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={increaseQuantity}
                                disabled={
                                    quantity >= event.availableSeats ||
                                    loading
                                }
                            >
                                +
                            </button>

                        </div>

                    </div>

                    <div className="booking-summary">

                        <div className="summary-row">

                            <span>Price per ticket</span>

                            <span>
                                ₹{event.ticketPrice.toLocaleString("en-IN")}
                            </span>

                        </div>

                        <div className="summary-row">

                            <span>Quantity</span>

                            <span>× {quantity}</span>

                        </div>

                        <div className="summary-total">

                            <span>Total Amount</span>

                            <strong>
                                ₹{totalPrice.toLocaleString("en-IN", {
                                    maximumFractionDigits: 2
                                })}
                            </strong>

                        </div>

                    </div>

                    <button
                        type="submit"
                        className="confirm-booking-button"
                        disabled={loading || event.availableSeats <= 0}
                    >
                        {loading
                            ? "Confirming Booking..."
                            : "Confirm Booking"}
                    </button>

                    <p className="booking-note">
                        Your tickets will be reserved upon confirmation.
                    </p>

                </form>

            </section>

        </div>
    );
}