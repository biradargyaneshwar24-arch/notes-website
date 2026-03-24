const express = require("express");
const multer = require("multer");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

// ✅ Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

// ✅ MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log(err));

// =======================
// MODELS
// =======================

const UserSchema = new mongoose.Schema({
  username: String,
  password: String
});

const NoteSchema = new mongoose.Schema({
  username: String,
  title: String,
  file: String
});

const User = mongoose.model("User", UserSchema);
const Note = mongoose.model("Note", NoteSchema);

// =======================
// FILE UPLOAD
// =======================

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

// =======================
// AUTH ROUTES
// =======================

// Signup
app.post("/signup", async (req, res) => {
  const { username, password } = req.body;

  const existing = await User.findOne({ username });
  if (existing) return res.send("User already exists");

  const user = new User({ username, password });
  await user.save();

  res.send("Signup successful");
});

// Login
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username, password });

  if (!user) return res.send("Invalid credentials");

  res.send("Login successful");
});

// =======================
// NOTES ROUTES
// =======================

// Upload Note
app.post("/upload", upload.single("file"), async (req, res) => {
  const { username, title } = req.body;

  const note = new Note({
    username,
    title,
    file: req.file.filename
  });

  await note.save();

  res.send("Uploaded successfully");
});

// Get Notes (only user's notes)
app.get("/notes/:username", async (req, res) => {
  const notes = await Note.find({ username: req.params.username });
  res.json(notes);
});

// =======================
// START SERVER
// =======================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running 🚀"));