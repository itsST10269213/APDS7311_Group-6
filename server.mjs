import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRouter from "./routes/user.mjs";
import postRouter from "./routes/post.mjs";
import db from "./db/conn.mjs";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors()); // allows requests from frontend
app.use(express.json()); // parse JSON bodies

// Routes
app.use("/user", userRouter);
app.use("/post", postRouter);

// Test route
app.get("/", (req, res) => res.send("Backend is running"));

// Connect to MongoDB and start server
async function startServer() {
  try {
    await db.client.connect(); // if your conn.mjs exports client
    console.log("MongoDB connected locally!");
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err);
  }
}

startServer();
