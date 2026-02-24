// backend/server.js
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const Task = require("./models/Task");

const app = express();
const PORT = 3000;

// --- Middleware ---
app.use(express.json());

// Serve static frontend from ../public
app.use(express.static(path.join(__dirname, "..", "public")));

// --- MongoDB connection ---
async function start() {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/daywise_todo");


    console.log("✅ Connected to MongoDB");

    // Start server AFTER DB is connected
    app.listen(PORT, () => {
      console.log(`✅ Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
}

// --- API Routes ---
// Get all tasks
app.get("/api/tasks", async (req, res) => {
  try {
    const tasks = await Task.find().sort({ date: 1, createdAt: 1 });
    res.json(tasks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Create task
app.post("/api/tasks", async (req, res) => {
  try {
    const { date, text, done } = req.body;
    if (!date || !text) {
      return res.status(400).json({ error: "date and text are required" });
    }
    const task = new Task({
      date,
      text,
      done: !!done,
    });

    const saved = await task.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Update task (text or done)
app.patch("/api/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body; // { text?, done? }

    const updated = await Task.findByIdAndUpdate(id, updates, {
      new: true,
    });

    if (!updated) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Delete one task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Task.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Clear all tasks for a given date (YYYY-MM-DD)
app.delete("/api/tasks/day/:date", async (req, res) => {
  try {
    const { date } = req.params;
    await Task.deleteMany({ date });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start the app
start();
