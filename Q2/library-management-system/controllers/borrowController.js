const Borrow = require("../models/Borrow");
const Book = require("../models/Book");

// Default borrow period in days
const BORROW_DAYS = 14;
// Max renewals allowed per borrow
const MAX_RENEWALS = 2;
// Days added per renewal
const RENEWAL_DAYS = 7;

/**
 * @desc    Borrow a book
 * @route   POST /api/borrow
 * @access  Private (member only)
 */
const borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: "No copies available for this book" });
    }

    // Prevent member from borrowing the same book twice simultaneously
    const alreadyBorrowed = await Borrow.findOne({
      member: req.user._id,
      book: bookId,
      status: "active",
    });
    if (alreadyBorrowed) {
      return res.status(400).json({ message: "You already have an active borrow for this book" });
    }

    // Calculate due date
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + BORROW_DAYS);

    // Create the borrow record
    const borrow = await Borrow.create({
      member: req.user._id,
      book: bookId,
      dueDate,
    });

    // Decrement available copies
    book.availableCopies -= 1;
    await book.save();

    await borrow.populate("book", "title author isbn");

    res.status(201).json({
      message: "Book borrowed successfully",
      borrow,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    View own borrow history (member) or all borrow history (librarian)
 * @route   GET /api/borrow
 * @access  Private (member sees own; librarian sees all)
 */
const getBorrowHistory = async (req, res) => {
  try {
    const query =
      req.user.role === "member"
        ? { member: req.user._id } // Members see only their own
        : {}; // Librarians see all

    const borrows = await Borrow.find(query)
      .populate("member", "name email")
      .populate("book", "title author isbn")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: borrows.length, borrows });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Return a borrowed book
 * @route   PATCH /api/borrow/:id/return
 * @access  Private (member returns own; librarian can return any)
 */
const returnBook = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id).populate("book");
    if (!borrow) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    // Members can only return their own borrows
    if (
      req.user.role === "member" &&
      borrow.member.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "You can only return your own borrowed books" });
    }

    if (borrow.status === "returned") {
      return res.status(400).json({ message: "This book has already been returned" });
    }

    // Mark as returned
    borrow.status = "returned";
    borrow.returnedAt = new Date();
    await borrow.save();

    // Increment available copies
    await Book.findByIdAndUpdate(borrow.book._id, { $inc: { availableCopies: 1 } });

    res.status(200).json({ message: "Book returned successfully", borrow });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Renew a borrowing period
 * @route   PATCH /api/borrow/:id/renew
 * @access  Private (member only)
 */
const renewBorrow = async (req, res) => {
  try {
    const borrow = await Borrow.findById(req.params.id);
    if (!borrow) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    // Members can only renew their own borrows
    if (borrow.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only renew your own borrowed books" });
    }

    if (borrow.status !== "active") {
      return res.status(400).json({ message: "Only active borrows can be renewed" });
    }

    if (borrow.renewals >= MAX_RENEWALS) {
      return res.status(400).json({
        message: `Maximum renewals (${MAX_RENEWALS}) reached for this borrow`,
      });
    }

    // Extend due date from current due date
    const newDueDate = new Date(borrow.dueDate);
    newDueDate.setDate(newDueDate.getDate() + RENEWAL_DAYS);

    borrow.dueDate = newDueDate;
    borrow.renewals += 1;
    await borrow.save();

    res.status(200).json({
      message: `Borrow renewed successfully. New due date: ${newDueDate.toDateString()}`,
      borrow,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    View all overdue borrowings
 * @route   GET /api/borrow/overdue
 * @access  Private (librarian, admin)
 */
const getOverdueBorrows = async (req, res) => {
  try {
    const now = new Date();

    // Find active borrows whose due date has passed
    const overdue = await Borrow.find({
      status: "active",
      dueDate: { $lt: now },
    })
      .populate("member", "name email phone")
      .populate("book", "title author isbn")
      .sort({ dueDate: 1 });

    // Mark them as overdue in DB (batch update)
    await Borrow.updateMany(
      { status: "active", dueDate: { $lt: now } },
      { status: "overdue" }
    );

    res.status(200).json({ count: overdue.length, overdue });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { borrowBook, getBorrowHistory, returnBook, renewBorrow, getOverdueBorrows };
