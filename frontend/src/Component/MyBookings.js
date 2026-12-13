import { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../componentcss/MyBookings.css";
import { API_BASE_URL } from "../config/api";

const STATUS_FILTERS = ["All", "Pending", "Assigned", "Accepted", "Completed"];

function getCustomerFromStorage() {
  const raw = localStorage.getItem("customer");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function getStatusMeta(status) {
  switch (status) {
    case "Completed":
      return { className: "is-completed", icon: "fa-solid fa-circle-check" };
    case "Assigned":
      return { className: "is-assigned", icon: "fa-solid fa-user-check" };
    case "Accepted":
      return { className: "is-accepted", icon: "fa-solid fa-spinner" };
    default:
      return { className: "is-pending", icon: "fa-solid fa-clock" };
  }
}

function MyBookings() {
  const navigate = useNavigate();
  const [customer] = useState(() => getCustomerFromStorage());
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const customerEmail = customer?.Email || customer?.email || "";

  const fetchMyBookings = useCallback(async () => {
    if (!customerEmail) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setFeedback(null);
    try {
      const res = await axios.get(`${API_BASE_URL}/api/booking/customer`, {
        params: { email: customerEmail },
      });
      setBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching customer bookings:", err);
      setFeedback({
        type: "error",
        text: !err.response
          ? `Cannot reach backend server (${API_BASE_URL}). If the Render server is waking up, please wait a few seconds and try again.`
          : err.response?.data?.message || "Could not load your bookings right now. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }, [customerEmail]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const active = bookings.filter(
      (b) => b.status === "Assigned" || b.status === "Accepted"
    ).length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    return { total, pending, active, completed };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus =
        statusFilter === "All" || booking.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;

      return (
        booking.service?.toLowerCase().includes(q) ||
        booking.staffName?.toLowerCase().includes(q) ||
        booking.address?.toLowerCase().includes(q) ||
        booking.date?.toLowerCase().includes(q)
      );
    });
  }, [bookings, statusFilter, search]);

  const handleCancelBooking = async (booking) => {
    if (!window.confirm(`Cancel your "${booking.service}" booking on ${booking.date}?`)) {
      return;
    }

    setFeedback(null);
    setCancellingId(booking._id);
    try {
      await axios.delete(`${API_BASE_URL}/api/booking/${booking._id}`);
      setBookings((prev) => prev.filter((item) => item._id !== booking._id));
      setFeedback({
        type: "success",
        text: `Cancelled booking for ${booking.service}.`,
      });
    } catch (err) {
      console.error("Cancel booking error:", err);
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Failed to cancel booking.",
      });
    } finally {
      setCancellingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("customer");
    window.dispatchEvent(new Event("session-updated"));
    navigate("/");
  };

  const customerName = customer
    ? [customer.Firstname, customer.Lastname].filter(Boolean).join(" ").trim()
    : "";

  return (
    <div className="fixzy-mb-page">
      <header className="fixzy-mb-hero">
        <nav className="fixzy-mb-nav" aria-label="Customer bookings navigation">
          <Link to="/" className="fixzy-mb-brand">
            <span className="fixzy-mb-brand-mark" aria-hidden="true">
              <i className="fa-solid fa-screwdriver-wrench"></i>
            </span>
            <span>Fixzy</span>
          </Link>

          <ul className="fixzy-mb-nav-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/book-service">Services</Link></li>
            <li><Link to="/book-now">Book Now</Link></li>
            <li><Link to="/my-bookings" className="is-active">My Bookings</Link></li>
          </ul>

          <div className="fixzy-mb-nav-actions">
            <Link to="/book-now" className="fixzy-mb-nav-cta">
              <i className="fa-solid fa-calendar-plus" aria-hidden="true"></i>
              <span>New Booking</span>
            </Link>
            <button type="button" className="fixzy-mb-logout" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="fixzy-mb-hero-copy">
          <div className="fixzy-mb-badge">
            <i className="fa-solid fa-receipt" aria-hidden="true"></i>
            <span>{customerName ? `${customerName}'s Appointments` : "Customer Appointments"}</span>
          </div>
          <h1>My Bookings</h1>
          <p>
            Track your scheduled home services, check assigned technicians, and manage upcoming visits.
          </p>
        </div>
      </header>

      <main className="fixzy-mb-main">
        {/* Summary Stats */}
        <section className="fixzy-mb-stats" aria-label="Booking summary">
          <div className="fixzy-mb-stat-card">
            <div className="fixzy-mb-stat-icon is-blue" aria-hidden="true">
              <i className="fa-solid fa-list-check"></i>
            </div>
            <div>
              <strong>{stats.total}</strong>
              <span>Total Bookings</span>
            </div>
          </div>

          <div className="fixzy-mb-stat-card">
            <div className="fixzy-mb-stat-icon is-amber" aria-hidden="true">
              <i className="fa-solid fa-clock"></i>
            </div>
            <div>
              <strong>{stats.pending}</strong>
              <span>Pending</span>
            </div>
          </div>

          <div className="fixzy-mb-stat-card">
            <div className="fixzy-mb-stat-icon is-indigo" aria-hidden="true">
              <i className="fa-solid fa-user-gear"></i>
            </div>
            <div>
              <strong>{stats.active}</strong>
              <span>Assigned / In Progress</span>
            </div>
          </div>

          <div className="fixzy-mb-stat-card">
            <div className="fixzy-mb-stat-icon is-green" aria-hidden="true">
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <div>
              <strong>{stats.completed}</strong>
              <span>Completed</span>
            </div>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="fixzy-mb-toolbar" aria-label="Filter bookings">
          <div className="fixzy-mb-filters" role="group" aria-label="Filter by status">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                className={`fixzy-mb-chip ${statusFilter === status ? "is-active" : ""}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="fixzy-mb-search-wrap">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input
              type="text"
              placeholder="Search service, technician, or date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search bookings"
            />
          </div>
        </section>

        {feedback && (
          <div
            className={`fixzy-mb-alert ${
              feedback.type === "error" ? "is-error" : "is-success"
            }`}
            style={{ justifyContent: "space-between" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <i
                className={`fa-solid ${
                  feedback.type === "error" ? "fa-circle-exclamation" : "fa-circle-check"
                }`}
                aria-hidden="true"
              ></i>
              <span>{feedback.text}</span>
            </div>
            {feedback.type === "error" && (
              <button
                type="button"
                className="fixzy-mb-chip"
                onClick={fetchMyBookings}
              >
                Retry
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="fixzy-mb-state-box">
            <div className="fixzy-mb-state-icon" aria-hidden="true">
              <i className="fa-solid fa-spinner fa-spin"></i>
            </div>
            <h3>Loading your bookings...</h3>
            <p>Fetching your latest appointment history and technician updates.</p>
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="fixzy-mb-grid">
            {filteredBookings.map((booking) => {
              const statusMeta = getStatusMeta(booking.status);
              return (
                <article key={booking._id} className="fixzy-mb-card">
                  <div className="fixzy-mb-card-head">
                    <div>
                      <h2>{booking.service}</h2>
                      <span className="fixzy-mb-booking-id">
                        Booking #{booking._id?.slice(-6).toUpperCase()}
                      </span>
                    </div>
                    <span className={`fixzy-mb-status ${statusMeta.className}`}>
                      <i className={statusMeta.icon} aria-hidden="true"></i>
                      <span>{booking.status || "Pending"}</span>
                    </span>
                  </div>

                  <div className="fixzy-mb-details">
                    <div className="fixzy-mb-detail-row">
                      <i className="fa-solid fa-calendar-day" aria-hidden="true"></i>
                      <span>
                        <strong>{booking.date}</strong> at <strong>{booking.time}</strong>
                      </span>
                    </div>

                    {booking.address && (
                      <div className="fixzy-mb-detail-row">
                        <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                        <span>{booking.address}</span>
                      </div>
                    )}

                    {booking.issue && (
                      <div className="fixzy-mb-detail-row">
                        <i className="fa-solid fa-comment-dots" aria-hidden="true"></i>
                        <span>{booking.issue}</span>
                      </div>
                    )}
                  </div>

                  <div className="fixzy-mb-staff-box">
                    <div
                      className={`fixzy-mb-staff-avatar ${
                        booking.staffName ? "" : "is-waiting"
                      }`}
                      aria-hidden="true"
                    >
                      <i
                        className={`fa-solid ${
                          booking.staffName ? "fa-user-gear" : "fa-hourglass-half"
                        }`}
                      ></i>
                    </div>
                    <div>
                      <strong>
                        {booking.staffName ? booking.staffName : "Technician Assignment Pending"}
                      </strong>
                      <span>
                        {booking.staffName
                          ? [booking.skill, booking.staffPhone].filter(Boolean).join(" • ") ||
                            "Assigned Fixzy Specialist"
                          : "We will assign a verified technician shortly."}
                      </span>
                    </div>
                  </div>

                  <div className="fixzy-mb-card-actions">
                    <button
                      type="button"
                      className="fixzy-mb-btn-outline"
                      onClick={() =>
                        navigate("/book-booking", {
                          state: { serviceName: booking.service },
                        })
                      }
                    >
                      <i className="fa-solid fa-rotate-right" aria-hidden="true"></i>
                      <span>Book Again</span>
                    </button>

                    {booking.status === "Pending" && (
                      <button
                        type="button"
                        className="fixzy-mb-btn-danger"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancelBooking(booking)}
                      >
                        <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                        <span>
                          {cancellingId === booking._id ? "Cancelling..." : "Cancel"}
                        </span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="fixzy-mb-state-box">
            <div className="fixzy-mb-state-icon" aria-hidden="true">
              <i className="fa-solid fa-calendar-xmark"></i>
            </div>
            <h3>
              {bookings.length > 0 ? "No matching bookings found" : "You have no bookings yet"}
            </h3>
            <p>
              {bookings.length > 0
                ? "Try clearing your search or switching the status filter above."
                : "Schedule a trusted Fixzy technician for plumbing, electrical, cleaning, or AC maintenance."}
            </p>
            <Link to="/book-service" className="fixzy-mb-nav-cta">
              <i className="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i>
              <span>Browse Services</span>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

export default MyBookings;
