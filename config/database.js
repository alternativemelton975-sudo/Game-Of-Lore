require("dotenv").config();

const { Pool } = require("pg");

if (!process.env.DB_PASSWORD) {
  throw new Error("DB_PASSWORD is required");
}

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || "gameoflore",
  user: process.env.DB_USER || "gameuser",
  password: process.env.DB_PASSWORD,
  application_name: "game-of-lore",
  ssl: process.env.DB_SSL === "true"
    ? { rejectUnauthorized: true }
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

pool.on("connect", () => {
  console.log("Connected to PostgreSQL");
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
    console.error("Database connection failed");
    console.error(err && err.code ? `PostgreSQL error code: ${err.code}` : "Unknown database error");
  }
}

module.exports = {
  pool,
  testConnection
};
