import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import BookingModal from "../components/BookingModal";
import api from "../api/axios";

vi.mock("../api/axios", () => ({
    default: {
        post: vi.fn()
    }
}));

const sampleEvent = {
    _id: "event123",
    eventCode: "EVT001",
    name: "Music Concert",
    venue: "Pune Convention Centre",
    category: "Music",
    dateTime: "2027-01-20T18:00:00+05:30",
    ticketPrice: 500,
    availableSeats: 100,
    imageUrl: ""
};

describe("BookingModal Component", () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("should display event details and initial ticket price", () => {

        render(
            <BookingModal
                event={sampleEvent}
                onClose={vi.fn()}
                onSuccess={vi.fn()}
            />
        );

        expect(
            screen.getByText("Music Concert")
        ).toBeInTheDocument();

        expect(
            screen.getAllByText(/^₹\s*500(?:\.00)?$/).length
        ).toBeGreaterThan(0);
    });

    it("should update total price when ticket quantity increases", async () => {

        const user = userEvent.setup();

        render(
            <BookingModal
                event={sampleEvent}
                onClose={vi.fn()}
                onSuccess={vi.fn()}
            />
        );

        await user.click(
            screen.getByRole("button", {
                name: /increase/i
            })
        );

        expect(
            screen.getAllByText(/^₹\s*1,000(?:\.00)?$/).length
        ).toBeGreaterThan(0);
    });

    it("should submit booking successfully", async () => {

        const user = userEvent.setup();
        const onSuccess = vi.fn();

        const booking = {
            _id: "booking123",
            eventId: sampleEvent._id,
            quantity: 1,
            totalPrice: 500,
            status: "CONFIRMED"
        };

        api.post.mockResolvedValueOnce({
            data: {
                message: "Booking successful",
                booking
            }
        });

        render(
            <BookingModal
                event={sampleEvent}
                onClose={vi.fn()}
                onSuccess={onSuccess}
            />
        );

        await user.click(
            screen.getByRole("button", {
                name: /confirm booking/i
            })
        );

        await waitFor(() => {

            expect(api.post).toHaveBeenCalledWith(
                "/bookings",
                {
                    eventId: sampleEvent._id,
                    quantity: 1
                }
            );

            expect(onSuccess).toHaveBeenCalledWith(booking);
        });
    });
});