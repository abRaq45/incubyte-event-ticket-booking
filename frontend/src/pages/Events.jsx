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

    const [showAdvancedFilters, setShowAdvancedFilters] =
        useState(false);

    const [filters, setFilters] = useState({});
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [refreshKey, setRefreshKey] = useState(0);

    const activeFilterCount = [
        filters.startDate,
        filters.endDate,
        filters.minPrice,
        filters.maxPrice
    ].filter(value =>
        value !== undefined && value !== ""
    ).length;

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

            setShowAdvancedFilters(true);
            return;
        }

        const prices = [minPrice, maxPrice];

        if (
            prices.some(price =>
                price !== "" &&
                (
                    !Number.isFinite(Number(price)) ||
                    Number(price) < 0
                )
            )
        ) {

            setFilterError("Please enter valid ticket prices.");
            setShowAdvancedFilters(true);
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

            setShowAdvancedFilters(true);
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
        setShowAdvancedFilters(false);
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
        setShowAdvancedFilters(false);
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

        setRefreshKey(previous => previous + 1);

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

                <div className="compact-filter-row grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto] gap-3 items-center">

                    <div className="compact-search-field">

                        <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <path d="m16 16 4 4" />
                        </svg>

                        <input
                            id="event-search"
                            type="text"
                            aria-label="Search events"
                            placeholder="Search events..."
                            value={name}
                            onChange={e => setName(e.target.value)}
                        />

                    </div>

                    <div className="filter-field">

                        <input
                            id="category-filter"
                            type="text"
                            aria-label="Category"
                            placeholder="Category"
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                        />

                    </div>

                    <div className="filter-field">

                        <input
                            id="venue-filter"
                            type="text"
                            aria-label="Venue"
                            placeholder="Venue"
                            value={venue}
                            onChange={e => setVenue(e.target.value)}
                        />

                    </div>

                    <div className="compact-filter-actions flex gap-2">

                        <button
                            type="button"
                            className={`advanced-filter-button ${
                                showAdvancedFilters ||
                                activeFilterCount > 0
                                    ? "active"
                                    : ""
                            }`}
                            aria-expanded={showAdvancedFilters}
                            aria-controls="advanced-filters"
                            onClick={() =>
                                setShowAdvancedFilters(previous => !previous)
                            }
                        >

                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                aria-hidden="true"
                            >
                                <path d="M4 7h16M4 17h16" />
                                <circle cx="9" cy="7" r="2" />
                                <circle cx="15" cy="17" r="2" />
                            </svg>

                            Filters

                            {activeFilterCount > 0 && (

                                <span className="active-filter-count">
                                    {activeFilterCount}
                                </span>

                            )}

                            <span className={`filter-chevron ${
                                showAdvancedFilters ? "expanded" : ""
                            }`}>
                                ▾
                            </span>

                        </button>

                        <button
                            type="submit"
                            className="search-button"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            className="compact-reset-button"
                            onClick={clearFilters}
                            title="Reset all filters"
                            aria-label="Reset all filters"
                        >
                            ↻
                        </button>

                    </div>

                </div>

                {showAdvancedFilters && (

                    <div
                        id="advanced-filters"
                        className="advanced-filter-panel"
                    >

                        <div className="advanced-filter-heading">

                            <h3>Advanced Filters</h3>

                            <p>
                                Narrow your search by date and ticket price.
                            </p>

                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">

                            <div className="filter-field">

                                <label htmlFor="start-date-filter">
                                    From Date
                                </label>

                                <input
                                    id="start-date-filter"
                                    type="date"
                                    value={startDate}
                                    onChange={e =>
                                        setStartDate(e.target.value)
                                    }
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
                                    onChange={e =>
                                        setEndDate(e.target.value)
                                    }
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
                                    onChange={e =>
                                        setMinPrice(e.target.value)
                                    }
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
                                    onChange={e =>
                                        setMaxPrice(e.target.value)
                                    }
                                />

                            </div>

                        </div>

                        <div className="advanced-filter-footer flex justify-end gap-2">

                            <button
                                type="button"
                                className="clear-button"
                                onClick={clearFilters}
                            >
                                Reset All
                            </button>

                            <button
                                type="submit"
                                className="search-button"
                            >
                                Apply Filters
                            </button>

                        </div>

                    </div>

                )}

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
                                setRefreshKey(previous => previous + 1)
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

                        {events.map(event => (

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