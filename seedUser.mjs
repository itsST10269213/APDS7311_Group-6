/* import bcrypt from "bcrypt";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const NEW_USER = {
  full_name: "John Doe",
  account_num: "12345678",
  password: "Password123"
};

async function seedUser() {
  try {
    const client = new MongoClient(process.env.ATLAS_URI);
    await client.connect();

    const db = client.db("APDS7311");
    const usersCollection = db.collection("users");

    const existingUser = await usersCollection.findOne({ account_num: NEW_USER.account_num });
    if (existingUser) {
      console.log("User already exists:", existingUser.full_name);
      await client.close();
      return;
    }

    const hashedPassword = await bcrypt.hash(NEW_USER.password, 10);

    const result = await usersCollection.insertOne({
      full_name: NEW_USER.full_name,
      account_num: NEW_USER.account_num,
      password: hashedPassword
    });

    console.log(`User created successfully! ID: ${result.insertedId}`);
    console.log(`Login credentials -> Name: ${NEW_USER.full_name}, Account #: ${NEW_USER.account_num}, Password: ${NEW_USER.password}`);

    await client.close();
  } catch (err) {
    console.error("Error seeding user:", err);
  }
}

seedUser();
*/
import bcrypt from "bcrypt";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

// Array of users to seed
const USERS = [
  { full_name: "John Doe", account_num: "12345678", password: "Password123" },
  { full_name: "Matthew Bishop", account_num: "23456789", password: "Password234" }
];

async function seedUsers() {
  try {
    const client = new MongoClient(process.env.ATLAS_URI);
    await client.connect();

    const db = client.db("APDS7311");
    const usersCollection = db.collection("users");

    for (const user of USERS) {
      const existingUser = await usersCollection.findOne({ account_num: user.account_num });
      if (existingUser) {
        console.log("User already exists:", existingUser.full_name);
        continue;
      }

      const hashedPassword = await bcrypt.hash(user.password, 10);
      const result = await usersCollection.insertOne({
        full_name: user.full_name,
        account_num: user.account_num,
        password: hashedPassword
      });

      console.log(`User created successfully! ID: ${result.insertedId}`);
      console.log(`Login credentials -> Name: ${user.full_name}, Account #: ${user.account_num}, Password: ${user.password}`);
    }

    await client.close();
  } catch (err) {
    console.error("Error seeding users:", err);
  }
}

seedUsers();
