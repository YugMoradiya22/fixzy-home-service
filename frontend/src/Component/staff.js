import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { AuthShell, PasswordInput } from "./AuthShell";
import { API_BASE_URL } from "../config/api";

const STAFF_PERKS = [
  { icon: "fa-solid fa-clipboard-list", text: "View assigned customer jobs & schedules" },
  { icon: "fa-solid fa-bolt", text: "Update job completion status in real time" },
  { icon: "fa-solid fa-award", text: "Grow your profile with verified customer reviews" },
];

function Stafflogin() {
  const [showLogin, setShowLogin] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  // Registration State
  const [Firstname, setFirstname] = useState("");
  const [Lastname, setLastname] = useState("");
  const [Email, setEmail] = useState("");
  const [Phone, setPhone] = useState("");
  const [Skill, setSkill] = useState("");
  const [Experience, setExperience] = useState("");
  const [password, setPassword] = useState("");
  const [Confirm, setConfirm] = useState("");
  const [image, setImage] = useState(null);

  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const switchMode = (loginMode) => {
    setShowLogin(loginMode);
    setFeedback(null);
  };

  // --- Handle Register ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const cleanFirst = Firstname.trim();
    const cleanLast = Lastname.trim();
    const cleanEmail = Email.trim().toLowerCase();
    const cleanPhone = Phone.trim();
    const cleanSkill = Skill.trim();
    const cleanExperience = Experience.trim();
    const cleanPassword = password.trim();
    const cleanConfirm = Confirm.trim();

    if (
      !cleanFirst ||
      !cleanLast ||
      !cleanEmail ||
      !cleanPhone ||
      !cleanSkill ||
      !cleanExperience ||
      !cleanPassword ||
      !cleanConfirm
    ) {
      setFeedback({ type: "error", text: "All fields are required!" });
      return;
    }

    if (cleanPassword !== cleanConfirm) {
      setFeedback({ type: "error", text: "Passwords do not match!" });
      return;
    }

    if (!/^\d{10}$/.test(cleanPhone)) {
      setFeedback({ type: "error", text: "Phone number must be exactly 10 digits." });
      return;
    }

    if (!image) {
      setFeedback({ type: "error", text: "Please upload a profile photo." });
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("Firstname", cleanFirst);
      formData.append("Lastname", cleanLast);
      formData.append("Email", cleanEmail);
      formData.append("Phone", cleanPhone);
      formData.append("Skill", cleanSkill);
      formData.append("Experience", cleanExperience);
      formData.append("password", cleanPassword);
      formData.append("image", image);

      const res = await axios.post(
        `${API_BASE_URL}/api/staff/register`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setShowLogin(true);
      setLoginEmail(cleanEmail);
      setFeedback({
        type: "success",
        text: res.data.message || "Registered successfully! You can now sign in.",
      });

      // Reset form
      setFirstname("");
      setLastname("");
      setEmail("");
      setPhone("");
      setSkill("");
      setExperience("");
      setPassword("");
      setConfirm("");
      setImage(null);
    } catch (err) {
      console.error(err.response?.data || err);
      if (!err.response) {
        setFeedback({
          type: "error",
          text: `Cannot reach backend server (${API_BASE_URL}). If the Render server is waking up, please wait a few seconds and try again.`,
        });
      } else {
        setFeedback({
          type: "error",
          text: err.response?.data?.message || "Registration failed",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // --- Handle Login ---
  const handleLogin = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!loginEmail || !loginPassword) {
      setFeedback({ type: "error", text: "Please enter both email and password." });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/api/staff/login`, {
        Email: loginEmail.trim(),
        password: loginPassword.trim(),
      });

      if (res.data.staff) {
        localStorage.setItem("staff", JSON.stringify(res.data.staff));
        window.dispatchEvent(new Event("session-updated"));

        const redirectPath = location.state?.from || "/staff-dashboard";
        navigate(redirectPath);
      } else {
        setFeedback({ type: "error", text: res.data.message || "Invalid credentials" });
      }
    } catch (err) {
      console.error(err.response?.data || err);
      setFeedback({
        type: "error",
        text: err.response?.data?.message || "Login failed. Please check your credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      roleKey="staff"
      roleLabel="Technician Portal"
      roleIcon="fa-solid fa-user-gear"
      asideTitle="Manage your service jobs with ease."
      asideDescription="Sign in to view assigned bookings, customer locations, and update job progress on the go."
      perks={STAFF_PERKS}
    >
      <div className="fixzy-auth-tabs" role="tablist" aria-label="Staff authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={showLogin}
          className={`fixzy-auth-tab ${showLogin ? "is-active" : ""}`}
          onClick={() => switchMode(true)}
        >
          Staff Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!showLogin}
          className={`fixzy-auth-tab ${!showLogin ? "is-active" : ""}`}
          onClick={() => switchMode(false)}
        >
          Join as Staff
        </button>
      </div>

      {feedback && (
        <div className={`fixzy-auth-alert ${feedback.type === "error" ? "is-error" : "is-success"}`}>
          <i
            className={`fa-solid ${
              feedback.type === "error" ? "fa-circle-exclamation" : "fa-circle-check"
            }`}
            aria-hidden="true"
          ></i>
          <span>{feedback.text}</span>
        </div>
      )}

      {showLogin ? (
        <>
          <div className="fixzy-auth-heading">
            <h1>Staff Login</h1>
            <p>Access your Fixzy technician dashboard and assigned jobs.</p>
          </div>

          <form className="fixzy-auth-form" onSubmit={handleLogin}>
            <div className="fixzy-field">
              <label htmlFor="staff-login-email">Email Address</label>
              <div className="fixzy-input-wrap">
                <i className="fa-solid fa-envelope fixzy-input-icon" aria-hidden="true"></i>
                <input
                  id="staff-login-email"
                  type="email"
                  placeholder="technician@fixzy.com"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
            </div>

            <PasswordInput
              id="staff-login-password"
              label="Password"
              placeholder="Enter your password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />

            <button type="submit" className="fixzy-auth-submit is-staff" disabled={loading}>
              <span>{loading ? "Signing in..." : "Sign In to Dashboard"}</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </form>

          <p className="fixzy-auth-footer-note">
            New technician at Fixzy?{" "}
            <button type="button" onClick={() => switchMode(false)}>
              Register here
            </button>
          </p>
        </>
      ) : (
        <>
          <div className="fixzy-auth-heading">
            <h1>Register as Staff</h1>
            <p>Create your technician profile to start receiving service assignments.</p>
          </div>

          <form className="fixzy-auth-form" onSubmit={handleRegister}>
            <div className="fixzy-auth-row">
              <div className="fixzy-field">
                <label htmlFor="staff-first-name">First Name</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-user fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="staff-first-name"
                    type="text"
                    placeholder="First name"
                    required
                    value={Firstname}
                    onChange={(e) =>
                      /^[A-Za-z\s]*$/.test(e.target.value) && setFirstname(e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="fixzy-field">
                <label htmlFor="staff-last-name">Last Name</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-user fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="staff-last-name"
                    type="text"
                    placeholder="Last name"
                    required
                    value={Lastname}
                    onChange={(e) =>
                      /^[A-Za-z\s]*$/.test(e.target.value) && setLastname(e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="fixzy-auth-row">
              <div className="fixzy-field">
                <label htmlFor="staff-reg-email">Email Address</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-envelope fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="staff-reg-email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={Email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="fixzy-field">
                <label htmlFor="staff-reg-phone">Phone Number</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-phone fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="staff-reg-phone"
                    type="tel"
                    placeholder="10-digit number"
                    maxLength="10"
                    required
                    value={Phone}
                    onChange={(e) =>
                      /^[0-9]*$/.test(e.target.value) &&
                      e.target.value.length <= 10 &&
                      setPhone(e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="fixzy-auth-row">
              <div className="fixzy-field">
                <label htmlFor="staff-skill">Primary Skill</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-briefcase fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="staff-skill"
                    type="text"
                    placeholder="e.g. Plumber, Electrician"
                    required
                    value={Skill}
                    onChange={(e) =>
                      /^[A-Za-z\s&/-]*$/.test(e.target.value) && setSkill(e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="fixzy-field">
                <label htmlFor="staff-experience">Experience (Years)</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-star fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="staff-experience"
                    type="text"
                    placeholder="e.g. 3"
                    required
                    value={Experience}
                    onChange={(e) =>
                      /^[0-9]*$/.test(e.target.value) && setExperience(e.target.value)
                    }
                  />
                </div>
              </div>
            </div>

            <div className="fixzy-auth-row">
              <PasswordInput
                id="staff-reg-password"
                label="Password"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <PasswordInput
                id="staff-reg-confirm"
                label="Confirm Password"
                placeholder="Repeat password"
                value={Confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <div className="fixzy-field">
              <span style={{ fontSize: "0.84rem", fontWeight: 600, color: "#334155" }}>
                Profile Photo
              </span>
              <label className="fixzy-file-picker" htmlFor="staff-photo">
                <input
                  id="staff-photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImage(e.target.files[0] || null)}
                />
                <div className="fixzy-file-info">
                  <i className="fa-solid fa-image" aria-hidden="true"></i>
                  <span>{image ? image.name : "Choose a profile photo (JPG, PNG)"}</span>
                </div>
                <span className="fixzy-file-badge">{image ? "Change" : "Browse"}</span>
              </label>
            </div>

            <button type="submit" className="fixzy-auth-submit is-staff" disabled={loading}>
              <span>{loading ? "Registering..." : "Create Staff Account"}</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </form>

          <p className="fixzy-auth-footer-note">
            Already registered?{" "}
            <button type="button" onClick={() => switchMode(true)}>
              Sign in
            </button>
          </p>
        </>
      )}
    </AuthShell>
  );
}

export default Stafflogin;
