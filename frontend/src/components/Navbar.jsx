import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/navbar.css";

export default function Navbar() {

    const { user, isAdmin, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {

        logout();
        navigate("/login", { replace: true });
    }

    return (
        <header className="navbar">

            <div className="navbar-container">

                <NavLink to="/events" className="navbar-brand">
                    <span className="brand-icon">🎟</span>
                    BookMyEvent
                </NavLink>

                <nav className="navbar-links">

                    <NavLink to="/events">
                        Explore Events
                    </NavLink>

                    <NavLink to="/bookings">
                        My Bookings
                    </NavLink>

                    {isAdmin && (
                        <NavLink to="/admin">
                            Admin Dashboard
                        </NavLink>
                    )}

                </nav>

                <div className="navbar-user">

                    <div className="user-avatar">
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <div className="user-details">
                        <span className="user-name">
                            {user?.name}
                        </span>

                        <span className="user-role">
                            {isAdmin ? "Administrator" : "Member"}
                        </span>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>

                </div>

            </div>

        </header>
    );
}