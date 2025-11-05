// backend/resetDB.mjs
import db from "./db/conn.mjs"; // corrected path

async function reset() {
  try {
    const postsCollection = await db.collection("posts");
    await postsCollection.deleteMany({});
    console.log("Posts collection cleared.");

    const usersCollection = await db.collection("users");
    await usersCollection.deleteMany({});
    console.log("Users collection cleared.");
    
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

reset();
