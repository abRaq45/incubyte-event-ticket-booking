import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import MyBookings from "./pages/MyBookings";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import { useAuth } from "./context/AuthContext";

function App() {

    const { isAuthenticated, isAdmin } = useAuth();

    const homeRoute = isAdmin ? "/admin" : "/events";

    return (
        <>
            {isAuthenticated && <Navbar />}

            <Routes>

                <Route
                    path="/"
                    element={
                        <Navigate
                            to={isAuthenticated ? homeRoute : "/login"}
                            replace
                        />
                    }
                />

                <Route
                    path="/login"
                    element={
                        isAuthenticated
                            ? <Navigate to={homeRoute} replace />
                            : <Login />
                    }
                />

                <Route
                    path="/register"
                    element={
                        isAuthenticated
                            ? <Navigate to={homeRoute} replace />
                            : <Register />
                    }
                />

                <Route
                    path="/events"
                    element={
                        <ProtectedRoute>
                            <Events />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/bookings"
                    element={
                        <ProtectedRoute>
                            <MyBookings />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute adminOnly>
                            <main className="page-container">
                                <h1>Admin Dashboard</h1>
                            </main>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>
        </>
    );
}

export default App;