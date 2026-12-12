import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import "../styles/events.css";
import "../styles/myBookings.css";

export default function MyBookings() {

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [cancellingId, setCancellingId] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        async function fetchBookings() {

            setLoading(true);
            setError("");

            try {

                const response = await api.get("/bookings/my", {
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setBookings(response.data.bookings);
                }

            } catch (error) {

                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load bookings"
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchBookings();

        return () => controller.abort();

    }, [refreshKey]);

    async function handleCancel(bookingId) {

        const confirmed = window.confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (!confirmed) {
            return;
        }

        setCancellingId(bookingId);
        setError("");
        setSuccess("");

        try {

            await api.patch(`/bookings/${bookingId}/cancel`);

            setBookings((previous) =>
                previous.map((booking) =>
                    booking._id === bookingId
                        ? { ...booking, status: "CANCELLED" }
                        : booking
                )
            );

            setSuccess(
                "Booking cancelled successfully. Your seats have been released."
            );

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to cancel booking"
            );

        } finally {

            setCancellingId(null);
        }
    }

    const confirmedBookings = bookings.filter(
        (booking) => booking.status === "CONFIRMED"
    ).length;

    const cancelledBookings = bookings.filter(
        (booking) => booking.status === "CANCELLED"
    ).length;

    return (
        <main className="page-container my-bookings-page">

            <section className="events-hero">

                <span className="hero-label">
                    YOUR EXPERIENCES
                </span>

                <h1>My <span>Bookings</span></h1>

                <p>
                    Manage your tickets and keep track of
                    your booked events.
                </p>

            </section>

            <div className="booking-stats">

                <div className="booking-stat-card">
                    <span>Total Bookings</span>
                    <strong>{bookings.length}</strong>
                </div>

                <div className="booking-stat-card">
                    <span>Confirmed</span>
                    <strong className="confirmed-text">
                        {confirmedBookings}
                    </strong>
                </div>

                <div className="booking-stat-card">
                    <span>Cancelled</span>
                    <strong className="cancelled-text">
                        {cancelledBookings}
                    </strong>
                </div>

            </div>

            {success && (
                <div className="booking-success" role="status">

                    <span>✓ {success}</span>

                    <button
                        aria-label="Dismiss notification"
                        onClick={() => setSuccess("")}
                    >
                        ×
                    </button>

                </div>
            )}

            {error && (
                <div className="auth-error" role="alert">

                    <p>{error}</p>

                    <button
                        className="clear-button"
                        onClick={() =>
                            setRefreshKey((previous) => previous + 1)
                        }
                    >
                        Refresh Bookings
                    </button>

                </div>
            )}

            <div className="section-heading">

                <div>
                    <h2>Booking History</h2>
                    <p>All your event reservations in one place.</p>
                </div>

                <Link to="/events" className="search-button">
                    Explore Events
                </Link>

            </div>

            {loading ? (

                <div className="events-message">
                    <div className="loading-spinner"></div>
                    <p>Loading your bookings...</p>
                </div>

            ) : bookings.length === 0 && !error ? (

                <div className="events-message">

                    <span className="empty-icon">🎟</span>

                    <h3>No bookings yet</h3>

                    <p>
                        Explore upcoming events and book your
                        first experience.
                    </p>

                    <Link to="/events" className="search-button">
                        Browse Events
                    </Link>

                </div>

            ) : (

                <div className="booking-list">

                    {bookings.map((booking) => {

                        const event = booking.eventId;

                        const canCancel =
                            booking.status === "CONFIRMED" &&
                            event?.dateTime &&
                            new Date(event.dateTime) > new Date();

                        return (

                            <article
                                className="history-card"
                                key={booking._id}
                            >

                                <div className="history-image">

                                    {event?.imageUrl ? (

                                        <img
                                            src={event.imageUrl}
                                            alt={event.name}
                                            onError={(e) => {
                                                e.currentTarget.style.display =
                                                    "none";
                                            }}
                                        />

                                    ) : null}

                                    <span>🎟</span>

                                </div>

                                <div className="history-content">

                                    <div className="history-heading">

                                        <div>

                                            <span className="history-category">
                                                {event?.category || "Event"}
                                            </span>

                                            <h3>
                                                {event?.name ||
                                                    "Event no longer available"}
                                            </h3>

                                        </div>

                                        <span className={
                                            `booking-status ${
                                                booking.status.toLowerCase()
                                            }`
                                        }>
                                            {booking.status}
                                        </span>

                                    </div>

                                    <div className="history-details">

                                        <p>
                                            📍 {event?.venue || "Unavailable"}
                                        </p>

                                        {event?.dateTime && (
                                            <p>
                                                📅 {new Date(event.dateTime)
                                                    .toLocaleString("en-IN")}
                                            </p>
                                        )}

                                    </div>

                                    <div className="history-summary">

                                        <div>
                                            <span>Tickets</span>
                                            <strong>{booking.quantity}</strong>
                                        </div>

                                        <div>
                                            <span>Total Amount</span>
                                            <strong>
                                                ₹{booking.totalPrice
                                                    .toLocaleString("en-IN")}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Booked On</span>
                                            <strong>
                                                {new Date(booking.bookingDate)
                                                    .toLocaleDateString("en-IN")}
                                            </strong>
                                        </div>

                                    </div>

                                    <div className="history-footer">

                                        <span className="booking-reference">
                                            Booking ID: {booking._id}
                                        </span>

                                        {canCancel && (

                                            <button
                                                className="cancel-booking-button"
                                                disabled={cancellingId !== null}
                                                onClick={() =>
                                                    handleCancel(booking._id)
                                                }
                                            >
                                                {cancellingId === booking._id
                                                    ? "Cancelling..."
                                                    : "Cancel Booking"}
                                            </button>

                                        )}

                                    </div>

                                </div>

                            </article>
                        );
                    })}

                </div>

            )}

        </main>
    );
}