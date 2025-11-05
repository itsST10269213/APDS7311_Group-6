// backend/routes/post.mjs
import express from "express";
import checkauth from "../check-auth.mjs";
import db from "../db/conn.mjs";
import validator from "validator";
import { ObjectId } from "mongodb";

const router = express.Router();

const USERNAME_REGEX = /^[A-Za-z\s.'-]{2,80}$/;
const CONTENT_REGEX = /^[\w\s.,'"()\-:;]{1,1000}$/;
const PAYMENT_REGEX = /^(SWIFT|MASTERCARD|VISA)$/i;
const STATUS_VALUES = ["Pending", "Approved", "Rejected"];

/**
 * Create new post — only customers
 */
router.post("/", checkauth, async (req, res) => {
  try {
    const { content, paymentType } = req.body ?? {};
    const user = req.userData?.full_name;
    const role = req.userData?.role;

    if (role !== "customer") {
      return res.status(403).json({ message: "Only customers can create posts." });
    }

    if (!user || !content || !paymentType) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (!USERNAME_REGEX.test(user)) return res.status(400).json({ message: "Invalid username format." });
    if (!CONTENT_REGEX.test(content)) return res.status(400).json({ message: "Invalid content." });
    if (!PAYMENT_REGEX.test(paymentType)) return res.status(400).json({ message: "Invalid payment type." });

    const newPost = {
      user: validator.escape(user),
      content: validator.escape(content),
      paymentType: validator.escape(paymentType.toUpperCase()),
      status: "Pending",
      createdAt: new Date(),
    };

    const collection = await db.collection("posts");
    const result = await collection.insertOne(newPost);

    res.status(201).json({
      message: "Post submitted for approval.",
      postId: result.insertedId,
      ...newPost,
    });
  } catch (error) {
    console.error("Error creating post:", error);
    res.status(500).json({ message: "Error creating post." });
  }
});

/**
 * Get posts — admin sees all, customer sees only their posts
 */
router.get("/", checkauth, async (req, res) => {
  try {
    const { full_name, role } = req.userData;
    const collection = await db.collection("posts");

    const query = role === "customer" ? { user: full_name } : {};
    const posts = await collection.find(query).sort({ createdAt: -1 }).toArray();

    res.status(200).json(posts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ message: "Error fetching posts." });
  }
});

/**
 * Update post content/payment (optional) — allow only customers updating their own posts
 * Kept for completeness; not used for the demo approve/reject flow
 */
router.put("/:id", checkauth, async (req, res) => {
  try {
    const { id } = req.params;
    const { content, paymentType } = req.body ?? {};
    const user = req.userData?.full_name;
    const role = req.userData?.role;

    if (!user || !content || !paymentType) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (!USERNAME_REGEX.test(user)) return res.status(400).json({ message: "Invalid username format." });
    if (!CONTENT_REGEX.test(content)) return res.status(400).json({ message: "Invalid content." });
    if (!PAYMENT_REGEX.test(paymentType)) return res.status(400).json({ message: "Invalid payment type." });

    const collection = await db.collection("posts");

    // Ensure only the post owner (customer) or admin can update content (optional)
    const existing = await collection.findOne({ _id: new ObjectId(id) });
    if (!existing) return res.status(404).json({ message: "Post not found." });

    // If not admin and not owner, forbid
    if (role !== "admin" && existing.user !== user) {
      return res.status(403).json({ message: "Not authorized to edit this post." });
    }

    const sanitizedUser = validator.escape(user);
    const sanitizedContent = validator.escape(content);
    const sanitizedPaymentType = validator.escape(paymentType.toUpperCase());

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { user: sanitizedUser, content: sanitizedContent, paymentType: sanitizedPaymentType, updatedAt: new Date() } }
    );

    res.status(200).json({ message: "Post updated successfully." });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ message: "Error updating post." });
  }
});

/**
 * PATCH /:id — update status (Admin only: Approve/Reject)
 */
router.patch("/:id", checkauth, async (req, res) => {
  try {
    const { role } = req.userData;
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (role !== "admin") {
      return res.status(403).json({ message: "Only admins can change post status." });
    }

    if (!STATUS_VALUES.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const collection = await db.collection("posts");
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Post not found." });
    }

    res.status(200).json({ message: `Post marked as ${status}.` });
  } catch (error) {
    console.error("Error updating post status:", error);
    res.status(500).json({ message: "Status update failed." });
  }
});

/**
 * Delete post (optional) — admin or owner can delete
 */
router.delete("/:id", checkauth, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, full_name } = req.userData;
    const collection = await db.collection("posts");

    const existing = await collection.findOne({ _id: new ObjectId(id) });
    if (!existing) return res.status(404).json({ message: "Post not found." });

    if (role !== "admin" && existing.user !== full_name) {
      return res.status(403).json({ message: "Not authorized to delete this post." });
    }

    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return res.status(404).json({ message: "Post not found." });

    res.status(200).json({ message: "Post deleted successfully." });
  } catch (error) {
    console.error("Error deleting post:", error);
    res.status(500).json({ message: "Error deleting post." });
  }
});

export default router;
