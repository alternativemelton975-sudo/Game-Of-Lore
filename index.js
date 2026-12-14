const { pool, testConnection } = require("./config/database");

require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const crypto = require("crypto");

const app = express();

testConnection();
/*
 * Security Settings
 */

// Hide Express signature
app.disable("x-powered-by");

// Trust only an explicitly configured proxy range.
const trustProxy = process.env.TRUST_PROXY;
app.set(
  "trust proxy",
  trustProxy && trustProxy !== "false" ? trustProxy : false
);

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        imgSrc: ["'self'", "data:"],
        mediaSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please try again later."
  }
});

app.use(apiLimiter);

const attemptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many attempts. Please try again later."
  }
});

/*
 * EJS Setup
 */

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

/*
 * Middleware
 */

// Limit JSON request size
app.use(express.json({ limit: "10kb" }));

// Limit form submissions
app.use(express.urlencoded({
  extended: false,
  limit: "10kb"
}));

/*
 * Static Files
 */

app.use(
  express.static(path.join(__dirname, "public"))
);

app.use(
  "/assets",
  express.static(path.join(__dirname, "assets"))
);

/*
 * Game Pages
 */

const pages = {
  "/ADeepCommunication.html": "ADeepCommunication",
  "/ACreekingSense.html": "ACreekingSense",
  "/DonotLaugh.html": "DonotLaugh",
  "/FIRE.html": "FIRE"
};

/*
 * Home Page
 */

app.get(["/", "/index.html"], (req, res) => {
  res.render("index", {
    title: "GameOfLore",
    minigames: [
      {
        href: "/ADeepCommunication.html",
        name: "A Deep Communication"
      }
    ]
  });
});

/*
 * Render Game Pages
 */

for (const [route, view] of Object.entries(pages)) {
  app.get(route, (req, res) => {
    res.render(view);
  });
}

/*
 * Server-side game validation
 */

app.post("/api/minigames/deep-communication/attempt", attemptLimiter, async (req, res, next) => {
  const origin = req.get("origin");
  if (origin) {
    const forwardedProtocol = req.get("x-forwarded-proto");
    const protocol = forwardedProtocol ? forwardedProtocol.split(",")[0].trim() : req.protocol;
    const expectedOrigin = `${protocol}://${req.get("host")}`;
    if (origin !== expectedOrigin) {
      return res.status(403).json({
        success: false,
        error: "Cross-origin requests are not allowed."
      });
    }
  }

  if (req.get("sec-fetch-site") === "cross-site") {
    return res.status(403).json({
      success: false,
      error: "Cross-origin requests are not allowed."
    });
  }

  const answer = typeof req.body.answer === "string"
    ? req.body.answer.replace(/[\s,]/g, "").slice(0, 255)
    : "";

  if (!/^\d{1,255}$/.test(answer)) {
    return res.status(400).json({
      error: "The answer must contain only numbers."
    });
  }

  if (!process.env.GAME_DEEP_COMMUNICATION_ANSWER) {
    console.error("GAME_DEEP_COMMUNICATION_ANSWER is not configured");
    return res.status(503).json({
      success: false,
      error: "The game is temporarily unavailable."
    });
  }

  const correctAnswer = process.env.GAME_DEEP_COMMUNICATION_ANSWER
    .replace(/[\s,]/g, "")
    .slice(0, 255);
  const answerHash = crypto.createHash("sha256").update(answer).digest();
  const correctAnswerHash = crypto.createHash("sha256").update(correctAnswer).digest();
  const success = crypto.timingSafeEqual(answerHash, correctAnswerHash);

  try {
    await pool.query(
      `INSERT INTO attempt_logs (page_name, submitted_answer, success)
       VALUES ($1, $2, $3)`,
      ["A Deep Communication", answer, success]
    );
  } catch (err) {
    console.error("Failed to record game attempt:", err && err.code ? err.code : err);
    return res.status(503).json({
      success: false,
      error: "The game is temporarily unavailable."
    });
  }

  if (success) {
    return res.json({ success: true, redirect: "/ACreekingSense.html" });
  }

  return res.status(422).json({
    success: false,
    error: "That code is not right. Try again."
  });
});

/*
 * 404 Handler
 */

app.use((req, res) => {
  res.status(404).render("index", {
    title: "GameOfLore",
    minigames: [
      {
        href: "/ADeepCommunication.html",
        name: "A Deep Communication"
      }
    ]
  });
});

/*
 * Error Handler
 */

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    error: "Internal Server Error"
  });
});

/*
 * Start Server
 */

if (require.main === module) {
  const port = process.env.PORT || 3000;

  app.listen(port, "0.0.0.0", () => {
    console.log(`Game Of Lore is running on port ${port}`);
  });
}

module.exports = app;
