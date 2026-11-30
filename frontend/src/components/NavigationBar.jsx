import { useState } from "react";
import { NavLink } from "react-router-dom";

const API_BASE = "http://localhost:5005/api";

export default function NavigationBar({ currentUser, onAuthSuccess, onLogout }) {
    const [mode, setMode] = useState("login"); // "login" | "register"
    const [form, setForm] = useState({
        fname: "",
        lname: "",
        username: "",
        password: "",
    });
    const [errorMsg, setErrorMsg] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const openModalMode = (nextMode) => {
        setMode(nextMode);
        setErrorMsg("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg("");
        setSubmitting(true);

        const endpoint = mode === "login" ? "/login" : "/register";
        const payload =
            mode === "login"
                ? { username: form.username.trim(), password: form.password }
                : {
                    fname: form.fname.trim(),
                    lname: form.lname.trim(),
                    username: form.username.trim(),
                    password: form.password,
                };

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            if (!response.ok) {
                setErrorMsg(data.message || "Authentication failed");
                return;
            }

            const userObj = data.user ?? data;
            onAuthSuccess?.(userObj);
            setForm({ fname: "", lname: "", username: "", password: "" });

            const modalEl = document.getElementById("auth-modal");
            const modalInstance = window.bootstrap?.Modal?.getInstance(modalEl);
            modalInstance?.hide();

            window.location = `/my-items`;


        } catch (err) {
            setErrorMsg("Network error connecting to server");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">

                <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                        `btn btn-sm me-2 ${isActive ? "btn-warning" : "btn-outline-light"}`
                    }
                >
                    All Items
                </NavLink>

                {currentUser ? (
                    <NavLink
                        to="/my-items"
                        className={({ isActive }) =>
                            `btn btn-sm me-2 ${isActive ? "btn-success" : "btn-outline-light"}`
                        }
                    >
                        My Items
                    </NavLink>
                ) : (
                    <span className="text-light small me-2">Log in to view your items</span>
                )}

                <div className="d-flex align-items-center ms-auto gap-2">
                    {currentUser ? (
                        <>
                            <span className="text-light small me-2">
                                Signed In: <strong>{currentUser.username}</strong>
                            </span>
                            <button
                                type="button"
                                className="btn btn-outline-light btn-sm"
                                onClick={onLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                className="btn btn-outline-light btn-sm"
                                data-bs-toggle="modal"
                                data-bs-target="#auth-modal"
                                onClick={() => openModalMode("login")}
                            >
                                Login
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                data-bs-toggle="modal"
                                data-bs-target="#auth-modal"
                                onClick={() => openModalMode("register")}
                            >
                                Register
                            </button>
                        </>
                    )}
                </div>
            </nav>

            {/* LOGIN / REGISTER MODAL */}
            <div
                className="modal fade"
                id="auth-modal"
                tabIndex={-1}
                aria-labelledby="auth-modal-label"
                aria-hidden="true"
            >
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content bg-dark text-light">
                        <div className="modal-header border-secondary">
                            <ul className="nav nav-pills" id="auth-modal-label">
                                <li className="nav-item">
                                    <button
                                        type="button"
                                        className={`nav-link ${mode === "login" ? "active" : "text-light"}`}
                                        onClick={() => openModalMode("login")}
                                    >
                                        Login
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button
                                        type="button"
                                        className={`nav-link ${mode === "register" ? "active" : "text-light"}`}
                                        onClick={() => openModalMode("register")}
                                    >
                                        Register
                                    </button>
                                </li>
                            </ul>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                data-bs-dismiss="modal"
                                aria-label="Close"
                            />
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                {errorMsg && (
                                    <div className="alert alert-danger py-2 small">{errorMsg}</div>
                                )}

                                {mode === "register" && (
                                    <>
                                        <div className="mb-3">
                                            <label className="form-label" htmlFor="auth-fname">
                                                First Name
                                            </label>
                                            <input
                                                id="auth-fname"
                                                type="text"
                                                className="form-control form-control-sm"
                                                name="fname"
                                                value={form.fname}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label" htmlFor="auth-lname">
                                                Last Name
                                            </label>
                                            <input
                                                id="auth-lname"
                                                type="text"
                                                className="form-control form-control-sm"
                                                name="lname"
                                                value={form.lname}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </>
                                )}

                                <div className="mb-3">
                                    <label className="form-label" htmlFor="auth-username">
                                        Username
                                    </label>
                                    <input
                                        id="auth-username"
                                        type="text"
                                        className="form-control form-control-sm"
                                        name="username"
                                        value={form.username}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label" htmlFor="auth-password">
                                        Password
                                    </label>
                                    <input
                                        id="auth-password"
                                        type="password"
                                        className="form-control form-control-sm"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="modal-footer border-secondary">
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    data-bs-dismiss="modal"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-success btn-sm"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : mode === "login"
                                            ? "Login"
                                            : "Create Account"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
}