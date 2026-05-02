import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.validationErrors) {
    return Object.values(data.validationErrors).join(" | ");
  }
  if (data?.message) {
    return data.message;
  }
  return error.message || "Unable to login";
}

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage("");

    try {
      const response = await api.post("/auth/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const { token, userId, name, email, role } = response.data || {};
      if (!token) {
        throw new Error("Login succeeded but no JWT token was returned.");
      }

      localStorage.setItem("token", token);
      localStorage.setItem("auth_user", JSON.stringify({ userId, name, email, role }));
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="card auth-card">
        <h1>Welcome Back</h1>
        <p className="muted">Login to access your task dashboard.</p>

        {errorMessage ? <p className="message error">{errorMessage}</p> : null}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-group">
            <span>Email</span>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="form-group">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Your password"
              required
            />
          </label>

          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="inline-link">
          Need an account? <Link to="/register">Register here</Link>
        </p>
      </section>
    </div>
  );
}

