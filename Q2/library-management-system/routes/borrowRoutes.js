const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const {
  borrowBook,
  getBorrowHistory,
  returnBook,
  renewBorrow,
  getOverdueBorrows,
} = require("../controllers/borrowController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");

// GET /api/borrow/overdue — must be defined BEFORE /:id routes to avoid conflict
// Access: librarian, admin
router.get("/overdue", protect, authorize("librarian", "admin"), getOverdueBorrows);

// POST /api/borrow — borrow a book (member only)
router.post(
  "/",
  protect,
  authorize("member"),
  [body("bookId").notEmpty().withMessage("bookId is required")],
  validate,
  borrowBook
);

// GET /api/borrow — view borrow history
// Member sees own history; librarian sees all
router.get("/", protect, authorize("member", "librarian"), getBorrowHistory);

// PATCH /api/borrow/:id/return — return a book (member or librarian)
router.patch("/:id/return", protect, authorize("member", "librarian"), returnBook);

// PATCH /api/borrow/:id/renew — renew borrowing (member only)
router.patch("/:id/renew", protect, authorize("member"), renewBorrow);

module.exports = router;
