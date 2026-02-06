const express = require("express");
const cors = require("cors");
const fs = require("fs");
const bodyParser = require("body-parser");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SCORES_FILE = "scores.json";

// Helper: read scores
function readScores() {
  if (!fs.existsSync(SCORES_FILE)) return [];
  const data = fs.readFileSync(SCORES_FILE);
  return JSON.parse(data);
}

// Helper: write scores
function writeScores(scores) {
  fs.writeFileSync(SCORES_FILE, JSON.stringify(scores, null, 2));
}

// Get leaderboard
app.get("/leaderboard", (req, res) => {
  const scores = readScores();
  scores.sort((a, b) => b.score - a.score);
  res.json(scores);
});

// Post score
app.post("/score", (req, res) => {
  const { firstName, lastName, score } = req.body;
  if (!firstName || !lastName || typeof score !== "number") {
    return res.status(400).json({ error: "Invalid data" });
  }
  const scores = readScores();
  scores.push({ firstName, lastName, score });
  writeScores(scores);
  res.json({ message: "Score saved" });
});

app.listen(5000, () => console.log("Server running on port 5000"));
