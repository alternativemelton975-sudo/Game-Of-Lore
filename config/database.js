require("dotenv").config();

const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "gameoflore",
  user: process.env.DB_USER || "gameuser",
  password: process.env.DB_PASSWORD,
  ssl: process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: false }
    : false
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL database");
});

pool.on("error", (err) => {
  console.error("Database error:", err);
});

async function testConnection() {
  try {
    const client = await pool.connect();
    console.log("Database connection successful");
    client.release();
  } catch (err) {
    console.error("Database connection failed:", err.message);
  }
}

module.exports = {
  pool,
  testConnection
};
