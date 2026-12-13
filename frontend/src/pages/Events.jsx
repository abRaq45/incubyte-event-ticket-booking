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
    const [filterError, setFilterError] = useState("");

    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [venue, setVenue] = useState("");

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const [filters, setFilters] = useState({});
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        async function fetchEvents() {

            setLoading(true);
            setError("");

            try {

                const response = await api.get("/events/search", {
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
        setFilterError("");

        if (startDate && endDate && startDate > endDate) {

            setFilterError(
                "Start date cannot be after end date."
            );

            return;
        }

        if (
            minPrice !== "" &&
            maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice)
        ) {

            setFilterError(
                "Minimum price cannot exceed maximum price."
            );

            return;
        }

        const nextFilters = {};

        if (name.trim()) {
            nextFilters.name = name.trim();
        }

        if (category.trim()) {
            nextFilters.category = category.trim();
        }

        if (venue.trim()) {
            nextFilters.venue = venue.trim();
        }

        if (startDate) {

            nextFilters.startDate = new Date(
                `${startDate}T00:00:00`
            ).toISOString();
        }

        if (endDate) {

            nextFilters.endDate = new Date(
                `${endDate}T23:59:59.999`
            ).toISOString();
        }

        if (minPrice !== "") {
            nextFilters.minPrice = minPrice;
        }

        if (maxPrice !== "") {
            nextFilters.maxPrice = maxPrice;
        }

        setFilters(nextFilters);
    }

    function clearFilters() {

        setName("");
        setCategory("");
        setVenue("");

        setStartDate("");
        setEndDate("");
        setMinPrice("");
        setMaxPrice("");

        setFilters({});
        setSuccess("");
        setFilterError("");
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

                <div className="filter-field">

                    <label htmlFor="start-date-filter">
                        From Date
                    </label>

                    <input
                        id="start-date-filter"
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />

                </div>

                <div className="filter-field">

                    <label htmlFor="end-date-filter">
                        To Date
                    </label>

                    <input
                        id="end-date-filter"
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                    />

                </div>

                <div className="filter-field">

                    <label htmlFor="min-price-filter">
                        Min Price (₹)
                    </label>

                    <input
                        id="min-price-filter"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                    />

                </div>

                <div className="filter-field">

                    <label htmlFor="max-price-filter">
                        Max Price (₹)
                    </label>

                    <input
                        id="max-price-filter"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Any price"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                    />

                </div>

                <div className="filter-actions">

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

                </div>

                {filterError && (

                    <p className="filter-error" role="alert">
                        {filterError}
                    </p>

                )}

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