import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { AuthShell, PasswordInput } from "./AuthShell";
import { API_BASE_URL } from "../config/api";

const CUSTOMER_PERKS = [
  { icon: "fa-solid fa-calendar-check", text: "Book verified home experts in seconds" },
  { icon: "fa-solid fa-clock-rotate-left", text: "Track your active & past service requests" },
  { icon: "fa-solid fa-shield-halved", text: "Transparent pricing with quality guarantee" },
];

function Customerlogin({ defaultMode = "login" }) {
  const [showLogin, setShowLogin] = useState(defaultMode !== "register");
  const [feedback, setFeedback] = useState(null);

  // Registration State
  const [Firstname, setFirstname] = useState("");
  const [Lastname, setLastname] = useState("");
  const [Email, setEmail] = useState("");
  const [Phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [Confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  // Login State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const navigate = useNavigate();
  const location = useLocation();
  const routeNotice = location.state?.notice;

  const switchMode = (loginMode) => {
    setShowLogin(loginMode);
    setFeedback(null);
  };

  useEffect(() => {
    setShowLogin(defaultMode !== "register");
    setFeedback(null);
  }, [defaultMode]);

  // --- Handle Register ---
  const handleRegister = async (e) => {
    e.preventDefault();
    setFeedback(null);

    const cleanFirst = Firstname.trim();
    const cleanLast = Lastname.trim();
    const cleanEmail = Email.trim().toLowerCase();
    const cleanPhone = Phone.trim();
    const cleanPassword = password.trim();
    const cleanConfirm = Confirm.trim();

    if (!cleanFirst || !cleanLast || !cleanEmail || !cleanPhone || !cleanPassword || !cleanConfirm) {
      setFeedback({ type: "error", text: "All fields are required!" });
      return;
    }

    if (!/^[A-Za-z\s]+$/.test(cleanFirst)) {
      setFeedback({ type: "error", text: "First name can only contain letters!" });
      return;
    }

    if (!/^[A-Za-z\s]+$/.test(cleanLast)) {
      setFeedback({ type: "error", text: "Last name can only contain letters!" });
      return;
    }

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      setFeedback({ type: "error", text: "Phone number must be exactly 10 digits!" });
      return;
    }

    if (cleanPassword !== cleanConfirm) {
      setFeedback({ type: "error", text: "Passwords do not match!" });
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/customers/register`, {
        Firstname: cleanFirst,
        Lastname: cleanLast,
        Email: cleanEmail,
        Phone: cleanPhone,
        password: cleanPassword,
      });

      setShowLogin(true);
      setLoginEmail(cleanEmail);
      setFeedback({
        type: "success",
        text: res.data.message || "Registered successfully! Please sign in.",
      });

      // Reset registration form
      setFirstname("");
      setLastname("");
      setEmail("");
      setPhone("");
      setPassword("");
      setConfirm("");
    } catch (err) {
      console.error(err.response?.data || err);
      if (!err.response) {
        setFeedback({
          type: "error",
          text: `Cannot reach backend server (${API_BASE_URL}). If the Render server is waking up, please wait a few seconds and try again.`,
        });
      } else if (err.response?.status === 409) {
        setFeedback({
          type: "error",
          text: err.response?.data?.message || "Email or Phone already exists!",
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
      setFeedback({ type: "error", text: "Please enter both email and password!" });
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE_URL}/api/customers/login`, {
        Email: loginEmail.trim().toLowerCase(),
        password: loginPassword.trim(),
      });

      if (res.data.success) {
        localStorage.setItem("customer", JSON.stringify(res.data.customer));
        window.dispatchEvent(new Event("session-updated"));

        const redirectPath = location.state?.from || "/";
        navigate(redirectPath);
      } else {
        setFeedback({ type: "error", text: res.data.message || "Invalid credentials!" });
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
      roleKey="customer"
      roleLabel="Customer Portal"
      roleIcon="fa-solid fa-user"
      asideTitle="Home care without the hassle."
      asideDescription="Sign in or create your Fixzy account to schedule trusted plumbers, electricians, cleaners, and AC specialists."
      perks={CUSTOMER_PERKS}
    >
      <div className="fixzy-auth-tabs" role="tablist" aria-label="Authentication mode">
        <button
          type="button"
          role="tab"
          aria-selected={showLogin}
          className={`fixzy-auth-tab ${showLogin ? "is-active" : ""}`}
          onClick={() => switchMode(true)}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!showLogin}
          className={`fixzy-auth-tab ${!showLogin ? "is-active" : ""}`}
          onClick={() => switchMode(false)}
        >
          Create Account
        </button>
      </div>

      {(feedback || (showLogin && routeNotice)) && (
        <div
          className={`fixzy-auth-alert ${
            feedback
              ? feedback.type === "error"
                ? "is-error"
                : "is-success"
              : "is-info"
          }`}
        >
          <i
            className={`fa-solid ${
              feedback
                ? feedback.type === "error"
                  ? "fa-circle-exclamation"
                  : "fa-circle-check"
                : "fa-circle-info"
            }`}
            aria-hidden="true"
          ></i>
          <span>{feedback ? feedback.text : routeNotice}</span>
        </div>
      )}

      {showLogin ? (
        <>
          <div className="fixzy-auth-heading">
            <h1>Welcome Back</h1>
            <p>Sign in with your customer email and password to book a service.</p>
          </div>

          <form className="fixzy-auth-form" onSubmit={handleLogin}>
            <div className="fixzy-field">
              <label htmlFor="customer-login-email">Email Address</label>
              <div className="fixzy-input-wrap">
                <i className="fa-solid fa-envelope fixzy-input-icon" aria-hidden="true"></i>
                <input
                  id="customer-login-email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
            </div>

            <PasswordInput
              id="customer-login-password"
              label="Password"
              placeholder="Enter your password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />

            <button type="submit" className="fixzy-auth-submit" disabled={loading}>
              <span>{loading ? "Signing in..." : "Sign In"}</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </form>

          <p className="fixzy-auth-footer-note">
            Don’t have an account?{" "}
            <button type="button" onClick={() => switchMode(false)}>
              Register now
            </button>
          </p>
        </>
      ) : (
        <>
          <div className="fixzy-auth-heading">
            <h1>Create Customer Account</h1>
            <p>Join Fixzy to book doorstep home services whenever you need them.</p>
          </div>

          <form className="fixzy-auth-form" onSubmit={handleRegister}>
            <div className="fixzy-auth-row">
              <div className="fixzy-field">
                <label htmlFor="customer-first-name">First Name</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-user fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="customer-first-name"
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
                <label htmlFor="customer-last-name">Last Name</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-user fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="customer-last-name"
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
                <label htmlFor="customer-reg-email">Email Address</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-envelope fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="customer-reg-email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={Email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="fixzy-field">
                <label htmlFor="customer-reg-phone">Phone Number</label>
                <div className="fixzy-input-wrap">
                  <i className="fa-solid fa-phone fixzy-input-icon" aria-hidden="true"></i>
                  <input
                    id="customer-reg-phone"
                    type="tel"
                    placeholder="10-digit number"
                    required
                    maxLength="10"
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
              <PasswordInput
                id="customer-reg-password"
                label="Password"
                placeholder="Create password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <PasswordInput
                id="customer-reg-confirm"
                label="Confirm Password"
                placeholder="Repeat password"
                value={Confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <button type="submit" className="fixzy-auth-submit" disabled={loading}>
              <span>{loading ? "Creating account..." : "Register Account"}</span>
              <i className="fa-solid fa-arrow-right" aria-hidden="true"></i>
            </button>
          </form>

          <p className="fixzy-auth-footer-note">
            Already have an account?{" "}
            <button type="button" onClick={() => switchMode(true)}>
              Sign in
            </button>
          </p>
        </>
      )}
    </AuthShell>
  );
}

export default Customerlogin;
