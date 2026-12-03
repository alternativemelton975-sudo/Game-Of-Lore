const { testConnection } = require("./config/database");

require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();

testConnection();
/*
 * Security Settings
 */

// Hide Express signature
app.disable("x-powered-by");

// Trust only the explicitly configured reverse proxy.
app.set("trust proxy", process.env.TRUST_PROXY || false);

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
 * API Endpoint
 */

app.post("/api/data", (req, res) => {
  const data = req.body;

  res.status(200).json({
    message: "Data received",
    data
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
