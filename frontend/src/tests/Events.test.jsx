import { describe, it, expect, vi, beforeEach } from "vitest";
import {
    render,
    screen,
    fireEvent,
    waitFor
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Events from "../pages/Events";
import api from "../api/axios";

vi.mock("../api/axios", () => ({
    default: {
        get: vi.fn()
    }
}));

describe("Events Filtering", () => {

    beforeEach(() => {

        vi.clearAllMocks();

        api.get.mockResolvedValue({
            data: {
                events: []
            }
        });
    });

    it("should expand and collapse advanced filters", async () => {

        const user = userEvent.setup();

        render(<Events />);

        await screen.findByText("No events found");

        expect(
            screen.queryByLabelText("From Date")
        ).not.toBeInTheDocument();

        await user.click(
            screen.getByRole("button", {
                name: /^Filters/
            })
        );

        expect(
            screen.getByLabelText("From Date")
        ).toBeInTheDocument();

        expect(
            screen.getByLabelText("Min Price (₹)")
        ).toBeInTheDocument();

        await user.click(
            screen.getByRole("button", {
                name: /^Filters/
            })
        );

        expect(
            screen.queryByLabelText("From Date")
        ).not.toBeInTheDocument();
    });

    it("should send selected filters to the search API", async () => {

        const user = userEvent.setup();

        render(<Events />);

        await screen.findByText("No events found");

        await user.type(
            screen.getByLabelText("Search events"),
            "Music"
        );

        await user.click(
            screen.getByRole("button", {
                name: /^Filters/
            })
        );

        fireEvent.change(
            screen.getByLabelText("From Date"),
            {
                target: { value: "2027-01-01" }
            }
        );

        fireEvent.change(
            screen.getByLabelText("To Date"),
            {
                target: { value: "2027-01-31" }
            }
        );

        fireEvent.change(
            screen.getByLabelText("Min Price (₹)"),
            {
                target: { value: "100" }
            }
        );

        fireEvent.change(
            screen.getByLabelText("Max Price (₹)"),
            {
                target: { value: "1000" }
            }
        );

        await user.click(
            screen.getByRole("button", {
                name: "Apply Filters"
            })
        );

        await waitFor(() => {

            expect(api.get).toHaveBeenLastCalledWith(
                "/events/search",
                expect.objectContaining({
                    params: {
                        name: "Music",
                        startDate: new Date(
                            "2027-01-01T00:00:00"
                        ).toISOString(),
                        endDate: new Date(
                            "2027-01-31T23:59:59.999"
                        ).toISOString(),
                        minPrice: "100",
                        maxPrice: "1000"
                    }
                })
            );
        });
    });

    it("should reject an invalid price range", async () => {

        const user = userEvent.setup();

        render(<Events />);

        await screen.findByText("No events found");

        const initialCalls = api.get.mock.calls.length;

        await user.click(
            screen.getByRole("button", {
                name: /^Filters/
            })
        );

        fireEvent.change(
            screen.getByLabelText("Min Price (₹)"),
            {
                target: { value: "1000" }
            }
        );

        fireEvent.change(
            screen.getByLabelText("Max Price (₹)"),
            {
                target: { value: "100" }
            }
        );

        await user.click(
            screen.getByRole("button", {
                name: "Apply Filters"
            })
        );

        expect(
            screen.getByRole("alert")
        ).toHaveTextContent(
            "Minimum price cannot exceed maximum price."
        );

        expect(api.get).toHaveBeenCalledTimes(initialCalls);
    });

    it("should reset applied filters", async () => {

        const user = userEvent.setup();

        render(<Events />);

        await screen.findByText("No events found");

        await user.type(
            screen.getByLabelText("Search events"),
            "Music"
        );

        await user.click(
            screen.getByRole("button", {
                name: "Search",
                exact: true
            })
        );

        await waitFor(() => {

            expect(api.get).toHaveBeenLastCalledWith(
                "/events/search",
                expect.objectContaining({
                    params: {
                        name: "Music"
                    }
                })
            );
        });

        await user.click(
            screen.getByRole("button", {
                name: "Reset all filters"
            })
        );

        expect(
            screen.getByLabelText("Search events")
        ).toHaveValue("");

        await waitFor(() => {

            expect(api.get).toHaveBeenLastCalledWith(
                "/events/search",
                expect.objectContaining({
                    params: {}
                })
            );
        });
    });
});