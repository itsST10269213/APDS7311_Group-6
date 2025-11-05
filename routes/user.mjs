// backend/routes/user.mjs
import express from "express";
import db from "../db/conn.mjs";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ExpressBrute from "express-brute";

const router = express.Router();
const store = new ExpressBrute.MemoryStore();
const bruteforce = new ExpressBrute(store);

// Helper to map certain users to roles (demo-only)
function getRoleForUser(fullName) {
  const normalized = String(fullName).trim();
  if (/^Matthew Bishop$/i.test(normalized)) return "admin";
  if (/^John Doe$/i.test(normalized)) return "customer";
  // default role for any other pre-seeded accounts (demo)
  return "customer";
}

// Login — requires full_name, account_num, and password
router.post("/login", bruteforce.prevent, async (req, res) => {
  try {
    const { full_name, account_num, password } = req.body ?? {};

    // Presence check: all three required
    if (!full_name || !account_num || !password) {
      return res.status(400).json({ message: "All fields are required: full_name, account_num, password." });
    }

    // Normalize full_name: collapse whitespace and trim
    const normalizedName = String(full_name).replace(/\s+/g, " ").trim();

    // Validate name: letters, spaces, dot, apostrophe, hyphen (2-80 chars)
    const nameRegex = /^[A-Za-z\s.'-]{2,80}$/;
    if (!nameRegex.test(normalizedName)) {
      return res.status(400).json({ message: "Invalid username format." });
    }

    // Validate account number: 8-12 digits
    const accountStr = String(account_num).trim();
    const accountRegex = /^\d{8,12}$/;
    if (!accountRegex.test(accountStr)) {
      return res.status(400).json({ message: "Account number must be 8-12 digits." });
    }

    const usersCollection = await db.collection("users");

    // Query by both full_name and account_num (exact normalized name match first)
    let user = await usersCollection.findOne({
      full_name: normalizedName,
      account_num: accountStr
    });

    // If no exact match, try case-insensitive name match with same account number
    if (!user) {
      user = await usersCollection.findOne({
        full_name: { $regex: `^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" },
        account_num: accountStr
      });
    }

    if (!user) {
      return res.status(401).json({ message: "Authentication failed: User not found" });
    }

    // Compare password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Authentication failed: Incorrect password" });
    }

    // Determine role for this user (demo mapping)
    const role = getRoleForUser(user.full_name);

    // Sign token (include role)
    const token = jwt.sign(
      {
        userId: user._id.toString(),
        full_name: user.full_name,
        account_num: user.account_num,
        role
      },
      process.env.JWT_SECRET || "this_secret_should_be_longer_than_it_is",
      { expiresIn: "1h" }
    );

    return res.status(200).json({
      name: user.full_name,
      role,
      message: "Authentication successful",
      token
    });

  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Login failed" });
  }
});

export default router;
