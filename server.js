const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");

const app = express();
const mongoose = require("mongoose");

mongoose.connect("mongodb+srv://gyaneshwarbiradar78_db_user:7842249107@cluster0.7mvlcfq.mongodb.net/?appName=Cluster0")
  .then(() => console.log("MongoDB Connected ✅"))
  .catch(err => console.log(err));
app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("uploads"));

/* =========================
   LOAD NOTES
========================= */
let notes = [];
if (fs.existsSync("notes.json")) {
  notes = JSON.parse(fs.readFileSync("notes.json"));
}

/* =========================
   FILE UPLOAD SETUP
========================= */
const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* =========================
   SIGNUP (NEW USER)
========================= */
app.post("/signup", (req, res) => {
  const { username, password } = req.body;

  let users = [];
  if (fs.existsSync("users.json")) {
    users = JSON.parse(fs.readFileSync("users.json"));
  }

  // check if user exists
  const exists = users.find(u => u.username === username);
  if (exists) {
    return res.send("User already exists ❌");
  }

  // add new user
  users.push({ username, password });

  // save to file
  fs.writeFileSync("users.json", JSON.stringify(users, null, 2));

  res.send("Signup successful ✅");
});

/* =========================
   GET USERS (FOR LOGIN)
========================= */
app.get("/users", (req, res) => {
  if (!fs.existsSync("users.json")) {
    return res.json([]);
  }

  const users = JSON.parse(fs.readFileSync("users.json"));
  res.json(users);
});

/* =========================
   UPLOAD NOTES
========================= */
app.post("/upload", upload.single("file"), (req, res) => {
  const { title, subject, username } = req.body;

  if (!req.file) {
    return res.send("No file uploaded ❌");
  }

  const file = req.file.filename;

  const newNote = {
    title,
    subject,
    file,
    username
  };

  notes.push(newNote);

  fs.writeFileSync("notes.json", JSON.stringify(notes, null, 2));

  res.send("Uploaded successfully ✅");
});

/* =========================
   GET NOTES (USER-WISE)
========================= */
app.get("/notes", (req, res) => {
  const username = req.query.username;

  const userNotes = notes.filter(n => n.username === username);

  res.json(userNotes);
});

/* =========================
   START SERVER
========================= */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});