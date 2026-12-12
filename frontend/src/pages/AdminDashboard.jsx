import { useEffect, useState } from "react";
import api from "../api/axios";
import "../styles/events.css";
import "../styles/admin.css";

const emptyForm = {
    eventCode: "",
    name: "",
    venue: "",
    category: "",
    dateTime: "",
    ticketPrice: "",
    availableSeats: "",
    imageUrl: ""
};

function toLocalDateTime(value) {
    const date = new Date(value);

    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return localDate.toISOString().slice(0, 16);
}

export default function AdminDashboard() {

    const [events, setEvents] = useState([]);
    const [form, setForm] = useState({ ...emptyForm });
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [seatEvent, setSeatEvent] = useState(null);
    const [seatQuantity, setSeatQuantity] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        async function fetchEvents() {

            setLoading(true);

            try {

                const response = await api.get("/events", {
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

    }, [refreshKey]);

    function refreshEvents() {
        setRefreshKey((previous) => previous + 1);
    }

    function clearMessages() {
        setError("");
        setSuccess("");
    }

    function handleChange(e) {

        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    }

    function openCreateForm() {

        clearMessages();
        setEditingId(null);
        setForm({ ...emptyForm });
        setShowForm(true);
        setSeatEvent(null);
    }

    function openEditForm(event) {

        clearMessages();

        setEditingId(event._id);

        setForm({
            eventCode: event.eventCode,
            name: event.name,
            venue: event.venue,
            category: event.category,
            dateTime: toLocalDateTime(event.dateTime),
            ticketPrice: event.ticketPrice,
            availableSeats: event.availableSeats,
            imageUrl: event.imageUrl || ""
        });

        setShowForm(true);
        setSeatEvent(null);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    function closeForm() {

        setShowForm(false);
        setEditingId(null);
        setForm({ ...emptyForm });
    }

    async function handleSubmit(e) {

        e.preventDefault();
        clearMessages();

        setBusy(true);

        try {

            const payload = {
                eventCode: form.eventCode.trim(),
                name: form.name.trim(),
                venue: form.venue.trim(),
                category: form.category.trim(),
                dateTime: new Date(form.dateTime).toISOString(),
                ticketPrice: Number(form.ticketPrice),
                imageUrl: form.imageUrl.trim()
            };

            if (editingId) {

                await api.put(`/events/${editingId}`, payload);

                setSuccess("Event updated successfully.");

            } else {

                payload.availableSeats = Number(form.availableSeats);

                await api.post("/events", payload);

                setSuccess("Event created successfully.");
            }

            closeForm();
            refreshEvents();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to save event"
            );

        } finally {

            setBusy(false);
        }
    }

    async function handleDelete(event) {

        const confirmed = window.confirm(
            `Are you sure you want to delete "${event.name}"?`
        );

        if (!confirmed) {
            return;
        }

        clearMessages();
        setBusy(true);

        try {

            await api.delete(`/events/${event._id}`);

            setSuccess("Event deleted successfully.");

            closeForm();
            setSeatEvent(null);
            refreshEvents();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to delete event"
            );

        } finally {

            setBusy(false);
        }
    }

    function openSeatForm(event) {

        clearMessages();
        closeForm();
        setSeatEvent(event);
        setSeatQuantity("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    async function handleAddSeats(e) {

        e.preventDefault();
        clearMessages();

        const quantity = Number(seatQuantity);

        if (!Number.isSafeInteger(quantity) || quantity < 1) {
            setError("Enter a valid whole number of seats.");
            return;
        }

        setBusy(true);

        try {

            await api.patch(`/events/${seatEvent._id}/seats`, {
                quantity
            });

            setSuccess(`${quantity} seats added successfully.`);

            setSeatEvent(null);
            setSeatQuantity("");
            refreshEvents();

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to add seats"
            );

        } finally {

            setBusy(false);
        }
    }

    const totalSeats = events.reduce(
        (total, event) => total + event.availableSeats,
        0
    );

    const soldOutEvents = events.filter(
        (event) => event.availableSeats === 0
    ).length;

    return (
        <main className="page-container admin-page">

            <section className="events-hero">

                <span className="hero-label">
                    ADMINISTRATION PANEL
                </span>

                <h1>Admin <span>Dashboard</span></h1>

                <p>
                    Manage events, ticket availability and
                    upcoming experiences.
                </p>

            </section>

            <div className="admin-stats">

                <div className="admin-stat-card">
                    <span>Upcoming Events</span>
                    <strong>{events.length}</strong>
                </div>

                <div className="admin-stat-card">
                    <span>Available Seats</span>
                    <strong>{totalSeats}</strong>
                </div>

                <div className="admin-stat-card">
                    <span>Sold Out Events</span>
                    <strong>{soldOutEvents}</strong>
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
                    {error}
                </div>
            )}

            <div className="section-heading">

                <div>
                    <h2>Manage Events</h2>
                    <p>Create and manage your upcoming events.</p>
                </div>

                <button
                    className="search-button"
                    onClick={openCreateForm}
                    disabled={busy}
                >
                    + Create Event
                </button>

            </div>

            {showForm && (

                <section className="admin-form-panel">

                    <div className="section-heading">

                        <h2>
                            {editingId ? "Edit Event" : "Create Event"}
                        </h2>

                        <button
                            className="clear-button"
                            onClick={closeForm}
                            disabled={busy}
                        >
                            Close
                        </button>

                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="admin-form-grid">

                            <div className="form-group">

                                <label htmlFor="eventCode">
                                    Event Code
                                </label>

                                <input
                                    id="eventCode"
                                    name="eventCode"
                                    value={form.eventCode}
                                    onChange={handleChange}
                                    placeholder="EVT002"
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="name">
                                    Event Name
                                </label>

                                <input
                                    id="name"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Music Festival"
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="venue">Venue</label>

                                <input
                                    id="venue"
                                    name="venue"
                                    value={form.venue}
                                    onChange={handleChange}
                                    placeholder="Pune"
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="category">
                                    Category
                                </label>

                                <input
                                    id="category"
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    placeholder="Music"
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="dateTime">
                                    Date and Time
                                </label>

                                <input
                                    id="dateTime"
                                    type="datetime-local"
                                    name="dateTime"
                                    value={form.dateTime}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label htmlFor="ticketPrice">
                                    Ticket Price (₹)
                                </label>

                                <input
                                    id="ticketPrice"
                                    type="number"
                                    name="ticketPrice"
                                    min="0"
                                    step="0.01"
                                    value={form.ticketPrice}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            {!editingId && (

                                <div className="form-group">

                                    <label htmlFor="availableSeats">
                                        Available Seats
                                    </label>

                                    <input
                                        id="availableSeats"
                                        type="number"
                                        name="availableSeats"
                                        min="0"
                                        step="1"
                                        value={form.availableSeats}
                                        onChange={handleChange}
                                        required
                                    />

                                </div>

                            )}

                            <div className="form-group">

                                <label htmlFor="imageUrl">
                                    Image URL (Optional)
                                </label>

                                <input
                                    id="imageUrl"
                                    type="url"
                                    name="imageUrl"
                                    value={form.imageUrl}
                                    onChange={handleChange}
                                    placeholder="https://example.com/event.jpg"
                                />

                            </div>

                        </div>

                        <div className="admin-form-actions">

                            <button
                                type="submit"
                                className="search-button"
                                disabled={busy}
                            >
                                {busy
                                    ? "Saving..."
                                    : editingId
                                        ? "Update Event"
                                        : "Create Event"}
                            </button>

                            <button
                                type="button"
                                className="clear-button"
                                onClick={closeForm}
                                disabled={busy}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </section>

            )}

            {seatEvent && (

                <section className="admin-form-panel">

                    <div className="section-heading">

                        <div>

                            <h2>Add Seats</h2>

                            <p>
                                {seatEvent.name} — {" "}
                                {seatEvent.availableSeats} seats available
                            </p>

                        </div>

                        <button
                            className="clear-button"
                            onClick={() => setSeatEvent(null)}
                            disabled={busy}
                        >
                            Close
                        </button>

                    </div>

                    <form onSubmit={handleAddSeats}>

                        <div className="form-group">

                            <label htmlFor="seatQuantity">
                                Additional Seats
                            </label>

                            <input
                                id="seatQuantity"
                                type="number"
                                min="1"
                                step="1"
                                value={seatQuantity}
                                onChange={(e) =>
                                    setSeatQuantity(e.target.value)
                                }
                                required
                            />

                        </div>

                        <button
                            className="search-button"
                            disabled={busy}
                        >
                            {busy ? "Adding..." : "Add Seats"}
                        </button>

                    </form>

                </section>

            )}

            {loading ? (

                <div className="events-message">
                    <div className="loading-spinner"></div>
                    <p>Loading events...</p>
                </div>

            ) : events.length === 0 ? (

                <div className="events-message">

                    <h3>No upcoming events found</h3>

                    <button
                        className="search-button"
                        onClick={openCreateForm}
                        disabled={busy}
                    >
                        Create Event
                    </button>

                </div>

            ) : (

                <div className="admin-events-grid">

                    {events.map((event) => (

                        <article
                            className="admin-event-card"
                            key={event._id}
                        >

                            <div className="admin-event-image">

                                <span>🎟</span>

                                {event.imageUrl && (

                                    <img
                                        key={event.imageUrl}
                                        src={event.imageUrl}
                                        alt={event.name}
                                        onError={(e) => {
                                            e.currentTarget.style.display =
                                                "none";
                                        }}
                                    />

                                )}

                            </div>

                            <div className="admin-event-content">

                                <span className="admin-event-code">
                                    {event.eventCode} · {event.category}
                                </span>

                                <h3>{event.name}</h3>

                                <p>📍 {event.venue}</p>

                                <p>
                                    📅 {new Date(event.dateTime)
                                        .toLocaleString("en-IN")}
                                </p>

                                <div className="admin-event-summary">

                                    <div>
                                        <span>Ticket Price</span>
                                        <strong>
                                            ₹{event.ticketPrice
                                                .toLocaleString("en-IN")}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Available Seats</span>
                                        <strong>
                                            {event.availableSeats}
                                        </strong>
                                    </div>

                                </div>

                                <div className="admin-event-actions">

                                    <button
                                        className="edit-event-button"
                                        onClick={() => openEditForm(event)}
                                        disabled={busy}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        className="add-seats-button"
                                        onClick={() => openSeatForm(event)}
                                        disabled={busy}
                                    >
                                        + Seats
                                    </button>

                                    <button
                                        className="delete-event-button"
                                        onClick={() => handleDelete(event)}
                                        disabled={busy}
                                    >
                                        Delete
                                    </button>

                                </div>

                            </div>

                        </article>

                    ))}

                </div>

            )}

        </main>
    );
}