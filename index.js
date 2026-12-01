const express = require("express");
const path = require("path");

const app = express();
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

const pages = {
  "/ADeepCommunication.html": "ADeepCommunication.html",
  "/ACreekingSense.html": "ACreekingSense.html",
  "/DonotLaugh.html": "DonotLaugh.html",
};

app.use(express.json());
app.use("/assets", express.static(path.join(__dirname, "assets")));

app.get(["/", "/index.html"], (req, res) => {
  res.render("index", {
    title: "GameOfLore",
    minigames: [
      { href: "/ADeepCommunication.html", name: "A Deep Communication" },
    ],
  });
});

app.get(Object.keys(pages), (req, res) => {
  res.sendFile(path.join(__dirname, pages[req.path]));
});

app.get("/GameOfLore.CSS", (req, res) => {
  res.sendFile(path.join(__dirname, "GameOfLore.CSS"));
});

app.post("/api/data", (req, res) => {
  const data = req.body;
  res.json({ message: "Data received", data });
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Game Of Lore is running on port ${port}`);
  });
}

module.exports = app;
