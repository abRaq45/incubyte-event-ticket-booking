import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventCard from "../components/EventCard";

const sampleEvent = {
    _id: "event123",
    eventCode: "EVT001",
    name: "Music Concert",
    venue: "Pune Convention Centre",
    category: "Music",
    dateTime: new Date(
        Date.now() + 24 * 60 * 60 * 1000
    ).toISOString(),
    ticketPrice: 500,
    availableSeats: 100,
    imageUrl: "https://example.com/concert.jpg"
};

describe("EventCard Component", () => {

    it("should display event details correctly", () => {

        render(
            <EventCard
                event={sampleEvent}
                onBook={vi.fn()}
            />
        );

        expect(
            screen.getByText("Music Concert")
        ).toBeInTheDocument();

        expect(
            screen.getByText(/Pune Convention Centre/)
        ).toBeInTheDocument();

        expect(
            screen.getByText("₹500")
        ).toBeInTheDocument();

        expect(
            screen.getByText("100 seats left")
        ).toBeInTheDocument();
    });

    it("should call booking handler when Book Tickets is clicked", async () => {

        const onBook = vi.fn();
        const user = userEvent.setup();

        render(
            <EventCard
                event={sampleEvent}
                onBook={onBook}
            />
        );

        await user.click(
            screen.getByRole("button", {
                name: "Book Tickets"
            })
        );

        expect(onBook).toHaveBeenCalledTimes(1);

        expect(onBook).toHaveBeenCalledWith(sampleEvent);
    });

    it("should disable booking when event is sold out", () => {

        const soldOutEvent = {
            ...sampleEvent,
            availableSeats: 0
        };

        render(
            <EventCard
                event={soldOutEvent}
                onBook={vi.fn()}
            />
        );

        expect(
            screen.getByRole("button", {
                name: "Sold Out"
            })
        ).toBeDisabled();

        expect(
            screen.getByText("Unavailable")
        ).toBeInTheDocument();
    });

    it("should display the event image", () => {

        render(
            <EventCard
                event={sampleEvent}
                onBook={vi.fn()}
            />
        );

        const image = screen.getByRole("img", {
            name: "Music Concert"
        });

        expect(image).toBeInTheDocument();

        expect(image).toHaveAttribute(
            "src",
            sampleEvent.imageUrl
        );
    });

    it("should disable booking when event has already started", async () => {

        const onBook = vi.fn();
        const user = userEvent.setup();

        const startedEvent = {
            ...sampleEvent,
            dateTime: new Date(
                Date.now() - 60 * 60 * 1000
            ).toISOString()
        };

        render(
            <EventCard
                event={startedEvent}
                onBook={onBook}
            />
        );

        const bookingButton = screen.getByRole("button", {
            name: "Event Started"
        });

        expect(bookingButton).toBeDisabled();

        expect(
            screen.getByText("Booking Closed")
        ).toBeInTheDocument();

        await user.click(bookingButton);

        expect(onBook).not.toHaveBeenCalled();
    });

    it("should not call booking handler when event is sold out", async () => {

        const onBook = vi.fn();
        const user = userEvent.setup();

        const soldOutEvent = {
            ...sampleEvent,
            availableSeats: 0
        };

        render(
            <EventCard
                event={soldOutEvent}
                onBook={onBook}
            />
        );

        const bookingButton = screen.getByRole("button", {
            name: "Sold Out"
        });

        await user.click(bookingButton);

        expect(onBook).not.toHaveBeenCalled();
    });
});