
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [form, setForm] = useState({ full_name: "", account_num: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:3001";

  function updateForm(value) {
    setForm(prev => ({ ...prev, ...value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          account_num: form.account_num,
          password: form.password
        }),
      });

      const text = await response.text();
      let data;
      try { data = JSON.parse(text); } catch { data = { message: text }; }

      if (!response.ok) {
        throw new Error(data?.message || "Login failed.");
      }

      // Save token, name, and role
      localStorage.setItem("jwt", data.token);
      localStorage.setItem("name", data.name || form.full_name);
      localStorage.setItem("role", data.role || "customer"); // Default to customer

      // Redirect based on role
      if (data.role === "admin") {
        navigate("/");       // Admin → Notice Board
      } else {
        navigate("/create"); // Customer → Create Post
      }

    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "Login failed: Invalid credentials or server error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card p-4 shadow" style={{ width: 420 }}>
        <h3 className="card-title text-center mb-3">Account Login</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={form.full_name}
              onChange={(e) => updateForm({ full_name: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Account Number</label>
            <input
              type="text"
              className="form-control"
              value={form.account_num}
              onChange={(e) => updateForm({ account_num: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={form.password}
              onChange={(e) => updateForm({ password: e.target.value })}
              required
            />
          </div>

          <button className="btn btn-primary w-100" type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
}
