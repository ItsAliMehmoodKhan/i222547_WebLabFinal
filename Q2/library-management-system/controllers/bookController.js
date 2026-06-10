const Book = require("../models/Book");

/**
 * @desc    Search / list all books with optional filters
 * @route   GET /api/books
 * @access  Private (all roles)
 * @query   search, genre, author, page, limit
 */
const getAllBooks = async (req, res) => {
  try {
    const { search, genre, author, page = 1, limit = 10 } = req.query;

    // Build dynamic query object
    const query = {};

    if (search) {
      // Case-insensitive partial match on title or author
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
      ];
    }
    if (genre) query.genre = { $regex: genre, $options: "i" };
    if (author) query.author = { $regex: author, $options: "i" };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    res.status(200).json({
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      books,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Add a new book to the catalog
 * @route   POST /api/catalog
 * @access  Private (librarian, admin)
 */
const addBook = async (req, res) => {
  try {
    const { title, author, isbn, genre, description, publishedYear, totalCopies } = req.body;

    // Check for duplicate ISBN
    const existing = await Book.findOne({ isbn });
    if (existing) {
      return res.status(400).json({ message: "A book with this ISBN already exists" });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      genre,
      description,
      publishedYear,
      totalCopies,
      availableCopies: totalCopies, // Initially all copies are available
      addedBy: req.user._id,
    });

    res.status(201).json({ message: "Book added successfully", book });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Update book details
 * @route   PATCH /api/catalog/:id
 * @access  Private (librarian, admin)
 */
const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    const { title, author, isbn, genre, description, publishedYear, totalCopies } = req.body;

    // If totalCopies is being updated, adjust availableCopies proportionally
    if (totalCopies !== undefined) {
      const borrowedCopies = book.totalCopies - book.availableCopies;
      const newAvailable = totalCopies - borrowedCopies;
      if (newAvailable < 0) {
        return res.status(400).json({
          message: `Cannot reduce total copies below the number currently borrowed (${borrowedCopies})`,
        });
      }
      book.availableCopies = newAvailable;
      book.totalCopies = totalCopies;
    }

    // Update other fields if provided
    if (title) book.title = title;
    if (author) book.author = author;
    if (isbn) book.isbn = isbn;
    if (genre) book.genre = genre;
    if (description) book.description = description;
    if (publishedYear) book.publishedYear = publishedYear;

    await book.save();

    res.status(200).json({ message: "Book updated successfully", book });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Delete a book from the catalog
 * @route   DELETE /api/catalog/:id
 * @access  Private (admin only)
 */
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    // Prevent deletion if copies are currently borrowed
    if (book.availableCopies < book.totalCopies) {
      return res.status(400).json({
        message: "Cannot delete book — some copies are currently borrowed",
      });
    }

    await book.deleteOne();

    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getAllBooks, addBook, updateBook, deleteBook };
