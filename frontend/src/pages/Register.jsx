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
  return error.message || "Something went wrong";
}

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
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
    setSuccessMessage("");

    try {
      await api.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      setSuccessMessage("Registration successful. Redirecting to login...");
      setFormData({ name: "", email: "", password: "" });
      localStorage.removeItem("token");
      localStorage.removeItem("auth_user");
      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="card auth-card">
        <h1>Create Account</h1>
        <p className="muted">Sign up to start managing your tasks.</p>

        {successMessage ? <p className="message success">{successMessage}</p> : null}
        {errorMessage ? <p className="message error">{errorMessage}</p> : null}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="form-group">
            <span>Name</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={100}
              placeholder="Your full name"
              required
            />
          </label>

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
              minLength={8}
              maxLength={64}
              placeholder="Minimum 8 characters"
              required
            />
          </label>

          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? "Creating..." : "Register"}
          </button>
        </form>

        <p className="inline-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </section>
    </div>
  );
}

