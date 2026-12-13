import { useEffect, useState } from "react";
import "../styles/events.css";

export default function EventCard({ event, onBook }) {

    const [failedImage, setFailedImage] = useState(null);

    const [currentTime, setCurrentTime] = useState(Date.now);

    const eventDate = new Date(event.dateTime);

    const isSoldOut = event.availableSeats <= 0;

    const hasStarted = eventDate.getTime() <= currentTime;

    const isBookingDisabled = isSoldOut || hasStarted;

    useEffect(() => {

        const interval = setInterval(() => {
            setCurrentTime(Date.now());
        }, 1000);

        return () => clearInterval(interval);

    }, []);

    const categoryIcons = {
        music: "🎵",
        sports: "🏆",
        technology: "💻",
        comedy: "🎭",
        food: "🍴",
        business: "💼"
    };

    const categoryIcon =
        categoryIcons[event.category?.toLowerCase()] || "🎟";

    const bookingButtonText = hasStarted
        ? "Event Started"
        : isSoldOut
            ? "Sold Out"
            : "Book Tickets";

    function handleBooking() {

        if (isBookingDisabled) {
            return;
        }

        onBook(event);
    }

    return (
        <article className="event-card">

            <div className="event-image-container">

                {event.imageUrl && failedImage !== event.imageUrl ? (
                    <img
                        src={event.imageUrl}
                        alt={event.name}
                        className="event-image"
                        loading="lazy"
                        onError={() => setFailedImage(event.imageUrl)}
                    />
                ) : (
                    <div className="event-image-fallback">
                        <span>{categoryIcon}</span>
                    </div>
                )}

                <span className="event-category">
                    {event.category}
                </span>

                {isBookingDisabled && (
                    <span className="sold-out-badge">
                        {bookingButtonText}
                    </span>
                )}

            </div>

            <div className="event-card-content">

                <h2 className="event-name">
                    {event.name}
                </h2>

                <div className="event-details">

                    <p>
                        📅 {eventDate.toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric"
                        })}
                    </p>

                    <p>
                        🕒 {eventDate.toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit"
                        })}
                    </p>

                    <p>📍 {event.venue}</p>

                </div>

                <div className="event-card-footer">

                    <div className="event-price">

                        <span className="price-label">
                            Per ticket
                        </span>

                        <strong>
                            ₹{event.ticketPrice.toLocaleString("en-IN")}
                        </strong>

                    </div>

                    <span className={
                        `seat-count ${
                            isBookingDisabled ? "no-seats" : ""
                        }`
                    }>
                        {hasStarted
                            ? "Booking Closed"
                            : isSoldOut
                                ? "Unavailable"
                                : `${event.availableSeats} seats left`
                        }
                    </span>

                </div>

                <button
                    type="button"
                    className="book-button"
                    disabled={isBookingDisabled}
                    onClick={handleBooking}
                >
                    {bookingButtonText}
                </button>

            </div>

        </article>
    );
}