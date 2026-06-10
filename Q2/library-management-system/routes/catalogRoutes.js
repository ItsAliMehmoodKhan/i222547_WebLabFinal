const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const { addBook, updateBook, deleteBook } = require("../controllers/bookController");
const { protect, authorize } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");

// POST /api/catalog — add new book (librarian, admin)
router.post(
  "/",
  protect,
  authorize("librarian", "admin"),
  [
    body("title").notEmpty().withMessage("Title is required"),
    body("author").notEmpty().withMessage("Author is required"),
    body("isbn").notEmpty().withMessage("ISBN is required"),
    body("totalCopies")
      .isInt({ min: 1 })
      .withMessage("Total copies must be a positive integer"),
  ],
  validate,
  addBook
);

// PATCH /api/catalog/:id — update book (librarian, admin)
router.patch("/:id", protect, authorize("librarian", "admin"), updateBook);

// DELETE /api/catalog/:id — delete book (admin only)
router.delete("/:id", protect, authorize("admin"), deleteBook);

module.exports = router;
