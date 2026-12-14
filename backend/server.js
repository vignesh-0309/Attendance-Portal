
const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("attendance.db");

app.use(cors());
app.use(express.json());

db.prepare(`
  CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT NOT NULL
  )
`).run();

app.get("/", (req, res) => {
  res.send("Attendance Portal Backend is Running!");
});

app.get("/api/attendance", (req, res) => {
  const records = db.prepare(
    "SELECT * FROM attendance ORDER BY id DESC"
  ).all();

  res.json(records);
});

app.post("/api/attendance", (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Name is required" });
  }

  const date = new Date().toLocaleDateString("en-CA");
  const time = new Date().toLocaleTimeString();

  const existing = db.prepare(
    "SELECT id FROM attendance WHERE LOWER(name) = LOWER(?) AND date = ?"
  ).get(name.trim(), date);

  if (existing) {
    return res.status(409).json({
      message: "Attendance already marked!"
    });
  }

  const result = db.prepare(`
    INSERT INTO attendance (name, date, time, status)
    VALUES (?, ?, ?, ?)
  `).run(name.trim(), date, time, "Present");

  res.status(201).json({
    message: "Attendance marked successfully!",
    id: result.lastInsertRowid
  });
});
app.all("/api/attendance/:id", (req, res) => {
    console.log("DELETE API HIT");
  const id = Number(req.params.id);

  console.log("Deleting attendance ID:", id);

  const result = db.prepare(
    "DELETE FROM attendance WHERE id = ?"
  ).run(id);

  console.log("Deleted records:", result.changes);

  res.json({
    message: result.changes > 0
      ? "Attendance deleted successfully!"
      : "Record not found",
    deleted: result.changes
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
