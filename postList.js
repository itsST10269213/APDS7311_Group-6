import React, { useEffect, useState } from "react";
import "../App.css";

function getBadgeColor(paymentType) {
  switch (paymentType) {
    case "SWIFT": return "bg-primary";
    case "MASTERCARD": return "bg-warning";
    case "VISA": return "bg-info";
    default: return "bg-secondary";
  }
}

function PostRow({ post, onApprove, onReject, role }) {
  const isCustomer = role === "customer";
  const isAdmin = role === "admin";

  return (
    <tr>
      <td>{post.user}</td>
      <td>{post.content}</td>
      <td>
        <span className={`badge ${getBadgeColor(post.paymentType)} text-dark`}>
          {post.paymentType}
        </span>
      </td>
      <td>
        {isCustomer && (
          <>
            {post.status ? (
              <span
                className={`badge ${
                  post.status === "Approved" ? "bg-success" :
                  post.status === "Rejected" ? "bg-danger" :
                  "bg-secondary"
                }`}
              >
                {post.status || "Pending"}
              </span>
            ) : (
              <span className="badge bg-secondary">Pending</span>
            )}
          </>
        )}

        {isAdmin && (
          <>
            {post.status === "Pending" && (
              <>
                <button
                  className="btn btn-sm btn-success me-2"
                  onClick={() => onApprove(post._id)}
                >
                  Approve
                </button>
                <button
                  className="btn btn-sm btn-danger me-2"
                  onClick={() => onReject(post._id)}
                >
                  Reject
                </button>
              </>
            )}
            {post.status === "Approved" && (
              <span className="badge bg-success">Approved</span>
            )}
            {post.status === "Rejected" && (
              <span className="badge bg-danger">Rejected</span>
            )}
          </>
        )}
      </td>
    </tr>
  );
}

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const apiUrl = process.env.REACT_APP_API_URL || "http://localhost:3001";

  const name = localStorage.getItem("name");
  const role = localStorage.getItem("role");

  // 🔹 Load posts
  useEffect(() => {
    let mounted = true;
    async function getPosts() {
      const token = localStorage.getItem("jwt");
      try {
        const response = await fetch(`${apiUrl}/post/`, {
          headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });
        if (!response.ok) throw new Error(`Error: ${response.statusText}`);
        const data = await response.json();

        // Customers see only their posts; Admin sees all
        const filtered = role === "customer"
          ? data.filter(p => p.user === name)
          : data;

        if (mounted) setPosts(filtered);
      } catch (err) {
        console.error(err);
        setError("Failed to load posts.");
      }
    }
    getPosts();
    return () => { mounted = false; };
  }, [apiUrl, name, role]);

  // 🔹 Approve a post (Admin only)
  async function approvePost(id) {
    await updateStatus(id, "Approved");
  }

  // 🔹 Reject a post (Admin only)
  async function rejectPost(id) {
    await updateStatus(id, "Rejected");
  }

  // 🔹 Update post status helper
  async function updateStatus(id, status) {
    const token = localStorage.getItem("jwt");
    try {
      const resp = await fetch(`${apiUrl}/post/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: JSON.stringify({ status }),
      });
      if (!resp.ok) throw new Error("Failed to update status.");

      setPosts(prev =>
        prev.map(p => (p._id === id ? { ...p, status } : p))
      );
    } catch (err) {
      console.error(err);
      setError("Failed to update post status.");
    }
  }

  return (
    <div className="container mt-3">
      <h3 className="header">International Payment Notice Board</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      <table className="table table-striped" style={{ marginTop: 20 }}>
        <thead>
          <tr>
            <th>User</th>
            <th>Caption</th>
            <th>Payment Type</th>
            <th>Status / Action</th>
          </tr>
        </thead>
        <tbody>
          {posts.length ? (
            posts.map(post => (
              <PostRow
                key={post._id}
                post={post}
                onApprove={approvePost}
                onReject={rejectPost}
                role={role}
              />
            ))
          ) : (
            <tr><td colSpan="4">No posts found.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
