const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/moodcalendar", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => console.log("MongoDB connected ✅"));

// Mongoose Schema
const MoodSchema = new mongoose.Schema({
  dateKey: String,
  mood: {
    label: String,
    color: String,
  },
});

const NoteSchema = new mongoose.Schema({
  dateKey: String,
  note: String,
  password: String,
});

const Mood = mongoose.model("Mood", MoodSchema);
const Note = mongoose.model("Note", NoteSchema);

// Save mood
app.post("/api/mood", async (req, res) => {
  const { dateKey, mood } = req.body;
  try {
    const existing = await Mood.findOne({ dateKey });
    if (existing) {
      existing.mood = mood;
      await existing.save();
    } else {
      await Mood.create({ dateKey, mood });
    }
    res.json({ message: "Mood saved successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to save mood" });
  }
});

// Get all moods
app.get("/api/moods", async (req, res) => {
  try {
    const moods = await Mood.find();
    res.json(moods);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch moods" });
  }
});

// Save note
app.post("/api/note", async (req, res) => {
  const { dateKey, note, password } = req.body;
  try {
    const existing = await Note.findOne({ dateKey });
    if (existing) {
      existing.note = note;
      existing.password = password;
      await existing.save();
    } else {
      await Note.create({ dateKey, note, password });
    }
    res.json({ message: "Note saved successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to save note" });
  }
});

// Get a note (with password check)
app.post("/api/note/view", async (req, res) => {
  const { dateKey, password } = req.body;
  try {
    const note = await Note.findOne({ dateKey });
    if (!note) return res.status(404).json({ error: "Note not found" });
    if (note.password !== password) {
      return res.status(403).json({ error: "Incorrect password" });
    }
    res.json({ note: note.note });
  } catch (err) {
    res.status(500).json({ error: "Failed to view note" });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
