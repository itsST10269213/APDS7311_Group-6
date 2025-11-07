import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

const CONTENT_REGEX = /^[\w\s.,'"()\-:;]{1,1000}$/;
const PAYMENT_TYPES = ["SWIFT", "MASTERCARD", "VISA"];

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ content: "", paymentType: PAYMENT_TYPES[0] });
  const [error, setError] = useState("");
  const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:3001";

  useEffect(() => {
    async function fetchPost() {
      try {
        const response = await fetch(`${apiUrl}/post/`);
        if (!response.ok) throw new Error("Failed to fetch posts");
        const posts = await response.json();
        const post = posts.find(p => p._id === id);
        if (!post) throw new Error("Post not found");
        setForm({
          content: post.content,
          paymentType: post.paymentType
        });
      } catch (err) {
        console.error(err);
        setError(err.message);
      }
    }
    fetchPost();
  }, [apiUrl, id]);

  function updateForm(value) {
    setForm(prev => ({ ...prev, ...value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!CONTENT_REGEX.test(form.content)) return setError("Invalid content.");
    if (!PAYMENT_TYPES.includes(form.paymentType)) return setError("Invalid payment type.");

    const token = localStorage.getItem("jwt");
    try {
      const resp = await fetch(`${apiUrl}/post/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({
          content: form.content,
          paymentType: form.paymentType
        })
      });
      if (!resp.ok) throw new Error("Failed to update post.");
      navigate("/");
    } catch (err) {
      console.error(err);
      setError(err.message || "Update failed.");
    }
  }

  return (
    <div className="d-flex justify-content-center mt-5">
      <div className="card p-4 shadow" style={{ width: 500 }}>
        <h3 className="card-title text-center mb-3">Edit Payment Notice</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={onSubmit} noValidate>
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
          <button className="btn btn-primary w-100" type="submit">Update</button>
        </form>
      </div>
    </div>
  );
}
