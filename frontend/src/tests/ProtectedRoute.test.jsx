import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";

import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../context/AuthContext";

vi.mock("../context/AuthContext", () => ({
    useAuth: vi.fn()
}));

describe("ProtectedRoute Component", () => {

    it("should redirect unauthenticated users to login", () => {

        useAuth.mockReturnValue({
            isAuthenticated: false,
            isAdmin: false
        });

        render(
            <MemoryRouter initialEntries={["/events"]}>

                <Routes>

                    <Route
                        path="/login"
                        element={<h1>Login Page</h1>}
                    />

                    <Route
                        path="/events"
                        element={
                            <ProtectedRoute>
                                <h1>Events Page</h1>
                            </ProtectedRoute>
                        }
                    />

                </Routes>

            </MemoryRouter>
        );

        expect(
            screen.getByText("Login Page")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("Events Page")
        ).not.toBeInTheDocument();
    });
});