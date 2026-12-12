import { useEffect, useState } from "react";
import api from "../api/axios";
import EventCard from "../components/EventCard";
import BookingModal from "../components/BookingModal";
import "../styles/events.css";

export default function Events() {

    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [venue, setVenue] = useState("");

    const [filters, setFilters] = useState({});
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        async function fetchEvents() {

            setLoading(true);
            setError("");

            try {

                const response = await api.get("/events", {
                    params: filters,
                    signal: controller.signal
                });

                if (!controller.signal.aborted) {
                    setEvents(response.data.events);
                }

            } catch (error) {

                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load events"
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchEvents();

        return () => controller.abort();

    }, [filters, refreshKey]);

    function handleSearch(e) {

        e.preventDefault();
        setSuccess("");

        setFilters({
            name: name.trim(),
            category: category.trim(),
            venue: venue.trim()
        });
    }

    function clearFilters() {

        setName("");
        setCategory("");
        setVenue("");
        setFilters({});
        setSuccess("");
    }

    function handleOpenBooking(event) {

        setSuccess("");
        setSelectedEvent(event);
    }

    function handleBookingSuccess(booking) {

        setSelectedEvent(null);

        setSuccess(
            `Booking successful! ${booking.quantity} ticket(s) reserved.`
        );

        setRefreshKey((previous) => previous + 1);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    return (
        <main className="page-container events-page">

            <section className="events-hero">

                <span className="hero-label">
                    YOUR NEXT EXPERIENCE STARTS HERE
                </span>

                <h1>
                    Discover. Explore. <span>Experience.</span>
                </h1>

                <p>
                    Find exciting events, book your tickets and
                    make unforgettable memories.
                </p>

            </section>

            {success && (

                <div className="booking-success" role="status">

                    <span>✓ {success}</span>

                    <button
                        type="button"
                        aria-label="Dismiss notification"
                        onClick={() => setSuccess("")}
                    >
                        ×
                    </button>

                </div>

            )}

            <form
                className="event-filters"
                onSubmit={handleSearch}
            >

                <div className="filter-field">

                    <label htmlFor="event-search">
                        Search events
                    </label>

                    <input
                        id="event-search"
                        type="text"
                        placeholder="Search by event name..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />

                </div>

                <div className="filter-field">

                    <label htmlFor="category-filter">
                        Category
                    </label>

                    <input
                        id="category-filter"
                        type="text"
                        placeholder="All categories"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    />

                </div>

                <div className="filter-field">

                    <label htmlFor="venue-filter">
                        Venue
                    </label>

                    <input
                        id="venue-filter"
                        type="text"
                        placeholder="Search location..."
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                    />

                </div>

                <button
                    type="submit"
                    className="search-button"
                >
                    Search
                </button>

                <button
                    type="button"
                    className="clear-button"
                    onClick={clearFilters}
                >
                    Reset
                </button>

            </form>

            <section className="events-section">

                <div className="section-heading">

                    <div>
                        <h2>Upcoming Events</h2>
                        <p>Find something worth experiencing.</p>
                    </div>

                    {!loading && !error && (
                        <span className="event-count">
                            {events.length} events found
                        </span>
                    )}

                </div>

                {loading ? (

                    <div className="events-message">

                        <div className="loading-spinner"></div>

                        <p>Loading events...</p>

                    </div>

                ) : error ? (

                    <div className="events-message" role="alert">

                        <h3>Unable to load events</h3>

                        <p>{error}</p>

                        <button
                            className="search-button"
                            onClick={() =>
                                setRefreshKey((previous) => previous + 1)
                            }
                        >
                            Try Again
                        </button>

                    </div>

                ) : events.length === 0 ? (

                    <div className="events-message">

                        <span className="empty-icon">🎟</span>

                        <h3>No events found</h3>

                        <p>
                            Try changing your search or filters.
                        </p>

                        <button
                            className="search-button"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    <div className="events-grid">

                        {events.map((event) => (

                            <EventCard
                                key={event._id}
                                event={event}
                                onBook={handleOpenBooking}
                            />

                        ))}

                    </div>
                )}

            </section>

            {selectedEvent && (

                <BookingModal
                    key={selectedEvent._id}
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onSuccess={handleBookingSuccess}
                />

            )}

        </main>
    );
}