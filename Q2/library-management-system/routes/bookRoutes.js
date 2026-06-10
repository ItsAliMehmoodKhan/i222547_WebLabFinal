const express = require("express");
const router = express.Router();
const { getAllBooks } = require("../controllers/bookController");
const { protect } = require("../middleware/authMiddleware");

// GET /api/books — all authenticated users can search/list books
router.get("/", protect, getAllBooks);

module.exports = router;
