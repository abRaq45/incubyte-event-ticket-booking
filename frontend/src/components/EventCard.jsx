import { useState } from "react";
import "../styles/events.css";

export default function EventCard({ event, onBook }) {

    const [failedImage, setFailedImage] = useState(null);

    const eventDate = new Date(event.dateTime);

    const isSoldOut = event.availableSeats <= 0;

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

                {isSoldOut && (
                    <span className="sold-out-badge">
                        Sold Out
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
                            isSoldOut ? "no-seats" : ""
                        }`
                    }>
                        {isSoldOut
                            ? "Unavailable"
                            : `${event.availableSeats} seats left`
                        }
                    </span>

                </div>

                <button
                    className="book-button"
                    disabled={isSoldOut}
                    onClick={() => onBook(event)}
                >
                    {isSoldOut ? "Sold Out" : "Book Tickets"}
                </button>

            </div>

        </article>
    );
}