const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load env variables before anything else
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json()); // Parse JSON request bodies

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/books", require("./routes/bookRoutes"));
app.use("/api/catalog", require("./routes/catalogRoutes"));
app.use("/api/borrow", require("./routes/borrowRoutes"));
app.use("/api/members", require("./routes/memberRoutes"));

// ─── Root health check ────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "Library Management System API is running" });
});

// ─── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error", error: err.message });
});

// ─── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
