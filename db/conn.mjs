// backend/db/conn.mjs
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
dotenv.config();

const uri = process.env.ATLAS_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri, {
  // local dev doesn't need TLS options
});

try {
  // connect once at module load time (top-level await is fine in .mjs)
  await client.connect();
  console.log("MongoDB connected locally!");
} catch (err) {
  console.error("MongoDB connection error:", err);
  throw err;
}

// Export the database instance (Db) — routes expect this
const db = client.db(process.env.DB_NAME || "APDS7311");
export default db;

