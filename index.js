const express = require("express");
const path = require("path");

const app = express();

// EJS setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.json());

// Serve public files and game assets
app.use(express.static(path.join(__dirname, "public")));
app.use("/assets", express.static(path.join(__dirname, "assets")));

const pages = {
  "/ADeepCommunication.html": "ADeepCommunication",
  "/ACreekingSense.html": "ACreekingSense",
  "/DonotLaugh.html": "DonotLaugh",
  "/FIRE.html": "FIRE",
};

// Home page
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

// Render game pages
for (const [route, view] of Object.entries(pages)) {
  app.get(route, (req, res) => {
    res.render(view);
  });
}

// API route
app.post("/api/data", (req, res) => {
  const data = req.body;

  res.json({
    message: "Data received",
    data
  });
});

// Start server
if (require.main === module) {
  const port = process.env.PORT || 3000;

  app.listen(port, () => {
    console.log(`Game Of Lore is running on port ${port}`);
  });
}

module.exports = app;