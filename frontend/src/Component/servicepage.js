import React, { useEffect, useMemo, useState, useCallback } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import "../componentcss/Serpage.css";
import { API_BASE_URL, getUploadUrl } from "../config/api";

const getFallbackImage = (category = "", serviceName = "") => {
  const key = `${category} ${serviceName}`.toLowerCase();
  if (key.includes("plumb") || key.includes("basin")) return "/images/services/plumbing.jpg";
  if (key.includes("clean") || key.includes("sofa") || key.includes("wash")) return "/images/services/cleaning.jpg";
  if (key.includes("electr") || key.includes("switch") || key.includes("fan")) return "/images/services/electrical.jpg";
  if (key.includes("ac")) return "/images/services/ac.jpg";
  return "/images/img1.jpg";
};

const Servicesbooking = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");
  const [search, setSearch] = useState("");

  // Fetch all services from backend
  const fetchServices = useCallback(() => {
    setLoading(true);
    setFetchError("");
    axios
      .get(`${API_BASE_URL}/api/service`)
      .then((res) => {
        setServices(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching services:", err);
        setFetchError(
          !err.response
            ? `Cannot reach backend server (${API_BASE_URL}). If the Render server is waking up, please wait a few seconds and try again.`
            : err.response?.data?.message || "Failed to load services from server."
        );
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const filteredServices = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    if (!searchTerm) return services;

    return services.filter((service) => {
      const matchesName = service.serviceName?.toLowerCase().includes(searchTerm);
      const matchesCategory = service.category?.toLowerCase().includes(searchTerm);
      const matchesPrice = service.visitCharge?.toString().includes(searchTerm);

      return matchesName || matchesCategory || matchesPrice;
    });
  }, [services, search]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  const handleLogout = () => {
    localStorage.removeItem("customer");
    window.dispatchEvent(new Event("session-updated"));
    navigate("/");
  };

  return (
    <div className="fixzy-sp-page">
      {/* Header + Hero */}
      <header className="fixzy-sp-hero">
        <nav className="fixzy-sp-nav" aria-label="Services navigation">
          <Link to="/" className="fixzy-sp-brand">
            <span className="fixzy-sp-brand-mark" aria-hidden="true">
              <i className="fa-solid fa-screwdriver-wrench"></i>
            </span>
            <span>Fixzy</span>
          </Link>

          <ul className="fixzy-sp-nav-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/book-service" className="is-active">Services</Link></li>
            <li><Link to="/book-now">Book Now</Link></li>
            <li><Link to="/my-bookings">My Bookings</Link></li>
          </ul>

          <div className="fixzy-sp-nav-actions">
            <Link to="/book-now" className="fixzy-sp-nav-cta">
              <i className="fa-solid fa-calendar-plus" aria-hidden="true"></i>
              <span>Quick Book</span>
            </Link>
            <button type="button" className="fixzy-sp-logout" onClick={handleLogout}>
              <i className="fa-solid fa-right-from-bracket" aria-hidden="true"></i>
              <span>Logout</span>
            </button>
          </div>
        </nav>

        <div className="fixzy-sp-hero-content">
          <div className="fixzy-sp-badge">
            <i className="fa-solid fa-sparkles" aria-hidden="true"></i>
            <span>Verified Professionals • Upfront Pricing</span>
          </div>

          <h1>Discover Trusted Home Services</h1>
          <p>
            Book professional home and lifestyle services with just one click.
            Reliable, affordable, and delivered right to your doorstep.
          </p>
        </div>
      </header>

      {/* Main Catalog */}
      <main className="fixzy-sp-main">
        {/* Single Search Section Above Cards */}
        <section className="fixzy-sp-search-section" aria-label="Search services">
          <form className="fixzy-sp-search-form" onSubmit={handleSearchSubmit}>
            <div className="fixzy-sp-search-field">
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              <input
                type="text"
                placeholder="Search by service name, category, or price..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search services"
              />
              {search && (
                <button
                  type="button"
                  className="fixzy-sp-clear-btn"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
              )}
            </div>
            <button type="submit" className="fixzy-sp-search-btn">
              Search
            </button>
          </form>

          {!loading && (
            <span className="fixzy-sp-count">
              {filteredServices.length} of {services.length} Services
            </span>
          )}
        </section>

        {loading ? (
          <div className="fixzy-sp-state-box">
            <div className="fixzy-sp-state-icon" aria-hidden="true">
              <i className="fa-solid fa-spinner fa-spin"></i>
            </div>
            <h3>Loading services...</h3>
            <p>Fetching the latest available services and pricing for you.</p>
          </div>
        ) : fetchError ? (
          <div className="fixzy-sp-state-box">
            <div className="fixzy-sp-state-icon" aria-hidden="true" style={{ background: "#fef2f2", color: "#dc2626" }}>
              <i className="fa-solid fa-triangle-exclamation"></i>
            </div>
            <h3>Unable to Load Services</h3>
            <p>{fetchError}</p>
            <div className="fixzy-sp-state-actions">
              <button
                type="button"
                className="fixzy-sp-book-btn"
                onClick={fetchServices}
              >
                <i className="fa-solid fa-rotate" aria-hidden="true"></i>
                <span>Retry</span>
              </button>
            </div>
          </div>
        ) : filteredServices.length > 0 ? (
          <div className="fixzy-sp-grid">
            {filteredServices.map((service) => {
              const fallbackImage = getFallbackImage(service.category, service.serviceName);
              const imageUrl = service.image
                ? getUploadUrl(service.image)
                : fallbackImage;

              return (
                <article key={service._id} className="fixzy-sp-card">
                  <div className="fixzy-sp-img-wrap">
                    <img
                      src={imageUrl}
                      alt={service.serviceName}
                      loading="lazy"
                      decoding="async"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallbackImage;
                      }}
                    />
                    {service.category && (
                      <span className="fixzy-sp-cat-badge">{service.category}</span>
                    )}
                    {service.offers && (
                      <span className="fixzy-sp-offer-badge">
                        <i className="fa-solid fa-tag" aria-hidden="true"></i>
                        <span>{service.offers}</span>
                      </span>
                    )}
                  </div>

                  <div className="fixzy-sp-card-body">
                    <h2>{service.serviceName}</h2>
                    <p className="fixzy-sp-desc">{service.description}</p>

                    <div className="fixzy-sp-meta-row">
                      <span>
                        <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
                        Verified Pro
                      </span>
                      <span>
                        <i className="fa-solid fa-house" aria-hidden="true"></i>
                        Doorstep Visit
                      </span>
                    </div>

                    <div className="fixzy-sp-card-footer">
                      <div className="fixzy-sp-price">
                        <span>Visit Charge</span>
                        <strong>₹{service.visitCharge}</strong>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigate("/book-booking", {
                            state: { serviceName: service.serviceName },
                          })
                        }
                        className="fixzy-sp-book-btn"
                      >
                        <span>Book Now</span>
                        <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="fixzy-sp-state-box">
            <div className="fixzy-sp-state-icon" aria-hidden="true">
              <i className="fa-solid fa-magnifying-glass"></i>
            </div>
            <h3>No matching services found</h3>
            <p>
              {services.length > 0
                ? "Try adjusting your search keywords or clear the search to view all services."
                : "No services are currently listed in the catalog yet. You can still schedule a custom appointment directly."}
            </p>
            <div className="fixzy-sp-state-actions">
              {search && (
                <button
                  type="button"
                  className="fixzy-sp-secondary-btn"
                  onClick={() => setSearch("")}
                >
                  Clear Search
                </button>
              )}
              <Link to="/book-now" className="fixzy-sp-book-btn" style={{ textDecoration: "none" }}>
                <span>Schedule Custom Booking</span>
                <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Servicesbooking;
