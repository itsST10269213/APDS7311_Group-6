import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const USERNAME_REGEX = /^[A-Za-z0-9_.\-\s]{3,60}$/; // allow spaces
const CONTENT_REGEX = /^[\w\s.,'"()\-:;]{1,1000}$/;
const PAYMENT_TYPES = ["SWIFT", "MASTERCARD", "VISA"];

export default function CreatePost() {
  const [form, setForm] = useState({
    user: localStorage.getItem("name") || "",
    content: "",
    paymentType: PAYMENT_TYPES[0],
    status: "Pending"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:3001";
  const role = localStorage.getItem("role");

  useEffect(() => {
    // Only customers (John Doe) should access this page
    if (role !== "customer") {
      navigate("/"); // Redirect admin or unauth users to notice board
    }
  }, [role, navigate]);

  function updateForm(value) {
    setForm(prev => ({ ...prev, ...value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!USERNAME_REGEX.test(form.user)) return setError("Invalid username.");
    if (!CONTENT_REGEX.test(form.content)) return setError("Invalid content.");
    if (!PAYMENT_TYPES.includes(form.paymentType)) return setError("Invalid payment type.");

    setLoading(true);
    try {
      const token = localStorage.getItem("jwt");
      const resp = await fetch(`${apiUrl}/post/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` })
        },
        body: JSON.stringify({
          user: form.user,
          content: form.content,
          paymentType: form.paymentType,
          status: "Pending" // always pending for customer-created posts
        })
      });

      const text = await resp.text();
      let data;
      try { data = JSON.parse(text); } catch { data = { message: text }; }

      if (!resp.ok) {
        throw new Error(data?.message || "Failed to create post.");
      }

      alert("Post submitted successfully and is now pending approval.");
      navigate("/");

    } catch (err) {
      console.error("Create post error:", err);
      setError(err.message || "Create failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="d-flex justify-content-center mt-5">
      <div className="card p-4 shadow" style={{ width: 500 }}>
        <h3 className="card-title text-center mb-3">Create Payment Notice</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={onSubmit} noValidate>
          <div className="mb-3">
            <label className="form-label">User</label>
            <input
              type="text"
              className="form-control"
              value={form.user}
              onChange={(e) => updateForm({ user: e.target.value })}
              required
              readOnly
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Content</label>
            <textarea
              className="form-control"
              rows="4"
              value={form.content}
              onChange={(e) => updateForm({ content: e.target.value })}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Payment Type</label>
            <select
              className="form-select"
              value={form.paymentType}
              onChange={(e) => updateForm({ paymentType: e.target.value })}
            >
              {PAYMENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
            </select>
          </div>

          <button className="btn btn-primary w-100" type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
      </div>
    </div>
  );
}
