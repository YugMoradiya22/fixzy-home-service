import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../componentcss/Bookingcus.css";
import { API_BASE_URL } from "../config/api";

const SERVICE_OPTIONS = [
  "Plumbing Service",
  "Photography Service",
  "Salon & Haircut Service",
  "Cleaning Services",
  "House Painting Service",
  "Electrician Service",
  "Packing Service",
];

function BookingCus() {
  const location = useLocation();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullname: "",
    email: "",
    phone: "",
    service: "",
    address: "",
    date: "",
    time: "",
    issue: "",
  });

  const [feedback, setFeedback] = useState(null);
  const [toast, setToast] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const customerSession = localStorage.getItem("customer");
    let customer = null;

    if (customerSession) {
      try {
        customer = JSON.parse(customerSession);
      } catch (error) {
        console.error("Invalid customer session found in storage:", error);
        localStorage.removeItem("customer");
      }
    }

    const serviceName = location.state?.serviceName || "";
    const fullNameFromCustomer = customer
      ? [customer.Firstname, customer.Lastname].filter(Boolean).join(" ").trim()
      : "";

    setFormData((prev) => ({
      ...prev,
      fullname: fullNameFromCustomer || prev.fullname,
      email: customer?.Email || prev.email,
      phone: customer?.Phone || prev.phone,
      service: serviceName || prev.service,
    }));
  }, [location.state]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogout = () => {
    localStorage.removeItem("customer");
    window.dispatchEvent(new Event("session-updated"));
    navigate("/");
  };

  // Validate phone number
  const validatePhone = (phone) => /^[0-9]{10}$/.test(phone);

  // Validate booking date and time
  const validateBookingTime = () => {
    if (!formData.date || !formData.time) {
      setFeedback({ type: "error", text: "Please select both date and time." });
      return false;
    }

    const bookingDate = new Date(`${formData.date}T${formData.time}`);
    const now = new Date();

    if (bookingDate < now) {
      setFeedback({ type: "error", text: "You cannot book a past date or time." });
      return false;
    }

    const day = bookingDate.getDay();
    const hour = bookingDate.getHours();
    const minute = bookingDate.getMinutes();

    if (day === 0) {
      setFeedback({ type: "error", text: "Bookings are not allowed on Sunday." });
      return false;
    }

    if (day >= 1 && day <= 5 && (hour < 8 || hour > 19 || (hour === 19 && minute > 0))) {
      setFeedback({
        type: "error",
        text: "On weekdays, bookings must be between 8:00 AM and 7:00 PM.",
      });
      return false;
    }

    if (day === 6 && (hour < 9 || hour > 17 || (hour === 17 && minute > 0))) {
      setFeedback({
        type: "error",
        text: "On Saturday, bookings must be between 9:00 AM and 5:00 PM.",
      });
      return false;
    }

    return true;
  };

  // Dynamic time limits for inputs
  const getTimeMin = (date) => {
    if (!date) return "00:00";
    const day = new Date(`${date}T00:00`).getDay();
    if (day >= 1 && day <= 5) return "08:00";
    if (day === 6) return "09:00";
    return "00:00";
  };

  const getTimeMax = (date) => {
    if (!date) return "23:59";
    const day = new Date(`${date}T00:00`).getDay();
    if (day >= 1 && day <= 5) return "19:00";
    if (day === 6) return "17:00";
    return "23:59";
  };

  // Submit booking form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!validatePhone(formData.phone)) {
      setFeedback({ type: "error", text: "Please enter a valid 10-digit phone number." });
      return;
    }

    if (!validateBookingTime()) return;

    setSubmitting(true);

    try {
      const payload = {
        ...formData,
        fullname: formData.fullname.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        issue: formData.issue.trim(),
      };
      await axios.post(`${API_BASE_URL}/api/booking/add`, payload);
      const summary = `Your ${formData.service} appointment on ${formData.date} at ${formData.time} is scheduled.`;

      setFeedback({
        type: "success",
        title: "Appointment Scheduled Successfully!",
        text: summary,
      });
      setToast({
        title: "Booking Confirmed",
        text: summary,
      });

      // Reset service-specific fields while keeping customer contact info
      setFormData((prev) => ({
        ...prev,
        service: "",
        address: "",
        date: "",
        time: "",
        issue: "",
      }));
    } catch (err) {
      console.error("Booking save error:", err);
      const errorText = !err.response
        ? `Cannot reach backend server (${API_BASE_URL}). If the Render server is waking up, please wait a few seconds and try again.`
        : err.response?.data?.message || "Error saving booking. Please try again.";
      setFeedback({
        type: "error",
        title: "Could Not Schedule Appointment",
        text: errorText,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixzy-booking-page">
      {toast && (
        <div className="fixzy-toast" role="status" aria-live="polite">
          <div className="fixzy-toast-icon" aria-hidden="true">
            <i className="fa-solid fa-circle-check"></i>
          </div>
          <div className="fixzy-toast-content">
            <strong>{toast.title}</strong>
            <p>{toast.text}</p>
            <Link to="/my-bookings" className="fixzy-toast-link">
              <span>View My Bookings</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </Link>
          </div>
          <button
            type="button"
            className="fixzy-toast-close"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
          >
            <i className="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>
      )}

      {/* Header + Hero */}
      <header className="fixzy-booking-hero-shell">
        <nav className="fixzy-booking-nav" aria-label="Booking navigation">
          <Link to="/" className="fixzy-booking-brand">
            <span className="fixzy-booking-brand-mark" aria-hidden="true">
              <i className="fa-solid fa-screwdriver-wrench"></i>
            </span>
            <span>Fixzy</span>
          </Link>

          <ul className="fixzy-booking-nav-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/book-service">Services</Link></li>
            <li><a href="#bookingForm" className="is-active">Book Now</a></li>
            <li><Link to="/my-bookings">My Bookings</Link></li>
          </ul>

          <div className="fixzy-booking-nav-actions">
            <Link to="/book-service" className="fixzy-booking-nav-cta">
              <i className="fa-solid fa-grid-2" aria-hidden="true"></i>
              <span>All Services</span>
            </Link>
            <button type="button" className="fixzy-booking-logout" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="fixzy-booking-hero-copy">
          <div className="fixzy-booking-badge">
            <i className="fa-solid fa-calendar-check" aria-hidden="true"></i>
            <span>Fast Online Scheduling</span>
          </div>
          <h1>Book Professional Home Services</h1>
          <p>
            Fast, reliable, and background-verified technicians delivered right to your doorstep.
          </p>
          <a href="#bookingForm" className="fixzy-booking-hero-btn">
            <span>Schedule Your Service</span>
            <i className="fa-solid fa-arrow-down" aria-hidden="true"></i>
          </a>
        </div>
      </header>

      {/* Main Booking Section */}
      <main className="fixzy-booking-main" id="bookingForm">
        <div className="fixzy-booking-grid">
          {/* Booking Form Card */}
          <section className="fixzy-booking-card" aria-labelledby="booking-form-heading">
            <div className="fixzy-booking-card-head">
              <h2 id="booking-form-heading">Schedule Appointment</h2>
              <p>
                Confirm your contact details, choose a service, and pick a convenient time slot.
              </p>
            </div>

            {feedback && (
              <div
                className={`fixzy-booking-alert ${
                  feedback.type === "error" ? "is-error" : "is-success"
                }`}
                role="alert"
              >
                <div className="fixzy-booking-alert-body">
                  <i
                    className={`fa-solid ${
                      feedback.type === "error" ? "fa-circle-exclamation" : "fa-circle-check"
                    }`}
                    aria-hidden="true"
                  ></i>
                  <div>
                    <span className="fixzy-booking-alert-title">
                      {feedback.title || (feedback.type === "error" ? "Notice" : "Success")}
                    </span>
                    <span className="fixzy-booking-alert-text">{feedback.text}</span>
                  </div>
                </div>

                <div className="fixzy-booking-alert-actions">
                  {feedback.type === "success" && (
                    <Link to="/my-bookings" className="fixzy-booking-alert-link">
                      My Bookings
                    </Link>
                  )}
                  <button
                    type="button"
                    className="fixzy-booking-alert-close"
                    onClick={() => setFeedback(null)}
                    aria-label="Close message"
                  >
                    <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                  </button>
                </div>
              </div>
            )}

            <form className="fixzy-booking-form" onSubmit={handleSubmit}>
              <div className="fixzy-booking-row">
                <div className="fixzy-b-field">
                  <label htmlFor="booking-fullname">Full Name</label>
                  <div className="fixzy-b-input-wrap">
                    <i className="fa-solid fa-user" aria-hidden="true"></i>
                    <input
                      id="booking-fullname"
                      type="text"
                      name="fullname"
                      value={formData.fullname}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                <div className="fixzy-b-field">
                  <label htmlFor="booking-email">Email Address</label>
                  <div className="fixzy-b-input-wrap">
                    <i className="fa-solid fa-envelope" aria-hidden="true"></i>
                    <input
                      id="booking-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="fixzy-booking-row">
                <div className="fixzy-b-field">
                  <label htmlFor="booking-phone">Phone Number</label>
                  <div className="fixzy-b-input-wrap">
                    <i className="fa-solid fa-phone" aria-hidden="true"></i>
                    <input
                      id="booking-phone"
                      type="tel"
                      name="phone"
                      maxLength="10"
                      value={formData.phone}
                      onChange={(e) => {
                        if (/^[0-9]*$/.test(e.target.value) && e.target.value.length <= 10) {
                          handleChange(e);
                        }
                      }}
                      placeholder="10-digit mobile number"
                      required
                    />
                  </div>
                </div>

                <div className="fixzy-b-field">
                  <label htmlFor="booking-service">Select Service</label>
                  <div className="fixzy-b-input-wrap">
                    <i className="fa-solid fa-screwdriver-wrench" aria-hidden="true"></i>
                    <select
                      id="booking-service"
                      name="service"
                      value={formData.service}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose a service</option>
                      {formData.service && !SERVICE_OPTIONS.includes(formData.service) && (
                        <option value={formData.service}>{formData.service}</option>
                      )}
                      {SERVICE_OPTIONS.map((serviceName) => (
                        <option key={serviceName} value={serviceName}>
                          {serviceName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="fixzy-b-field">
                <label htmlFor="booking-address">Service Address</label>
                <div className="fixzy-b-input-wrap">
                  <i className="fa-solid fa-location-dot" aria-hidden="true"></i>
                  <input
                    id="booking-address"
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="House/Flat No., Street, Area, Landmark"
                  />
                </div>
              </div>

              <div className="fixzy-booking-row">
                <div className="fixzy-b-field">
                  <label htmlFor="booking-date">Preferred Date</label>
                  <div className="fixzy-b-input-wrap">
                    <i className="fa-solid fa-calendar" aria-hidden="true"></i>
                    <input
                      id="booking-date"
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      required
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                </div>

                <div className="fixzy-b-field">
                  <label htmlFor="booking-time">Preferred Time</label>
                  <div className="fixzy-b-input-wrap">
                    <i className="fa-solid fa-clock" aria-hidden="true"></i>
                    <input
                      id="booking-time"
                      type="time"
                      name="time"
                      value={formData.time}
                      onChange={handleChange}
                      required
                      min={getTimeMin(formData.date)}
                      max={getTimeMax(formData.date)}
                    />
                  </div>
                  <span className="fixzy-b-hint">
                    Mon–Fri: 8 AM–7 PM • Sat: 9 AM–5 PM • Sun: Closed
                  </span>
                </div>
              </div>

              <div className="fixzy-b-field">
                <label htmlFor="booking-issue">Issue Description (Optional)</label>
                <div className="fixzy-b-input-wrap is-textarea">
                  <i className="fa-solid fa-comment-dots" aria-hidden="true"></i>
                  <textarea
                    id="booking-issue"
                    name="issue"
                    rows="3"
                    value={formData.issue}
                    onChange={handleChange}
                    placeholder="Describe the issue or any special instructions for our technician..."
                  ></textarea>
                </div>
              </div>

              <button type="submit" className="fixzy-booking-submit" disabled={submitting}>
                <span>{submitting ? "Scheduling..." : "Schedule Appointment"}</span>
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </button>
            </form>
          </section>

          {/* Info Sidebar */}
          <aside className="fixzy-info-stack">
            <div className="fixzy-info-card">
              <h3>
                <i className="fa-solid fa-clock" aria-hidden="true"></i>
                <span>Booking Information</span>
              </h3>

              <ul className="fixzy-hours-list">
                <li>
                  <span>Monday – Friday</span>
                  <span>8:00 AM – 7:00 PM</span>
                </li>
                <li>
                  <span>Saturday</span>
                  <span>9:00 AM – 5:00 PM</span>
                </li>
                <li>
                  <span>Sunday</span>
                  <span className="is-closed">Closed</span>
                </li>
              </ul>

              <div className="fixzy-response-box">
                <i className="fa-solid fa-bolt" aria-hidden="true"></i>
                <div>
                  <strong>Fast Confirmation:</strong> We confirm bookings within 2 hours during business hours.
                </div>
              </div>
            </div>

            <div className="fixzy-info-card">
              <h3>
                <i className="fa-solid fa-shield-halved" aria-hidden="true"></i>
                <span>Why Choose Fixzy?</span>
              </h3>

              <ul className="fixzy-trust-list">
                <li>
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                  <span>Background-checked technicians</span>
                </li>
                <li>
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                  <span>Upfront, transparent pricing</span>
                </li>
                <li>
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                  <span>90-day service quality guarantee</span>
                </li>
                <li>
                  <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                  <span>Licensed & insured professionals</span>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default BookingCus;
