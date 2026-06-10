/**
 * seed.js
 * -------
 * Creates the required admin and librarian accounts and adds sample books.
 * Run once with: node seed.js
 */

const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const Book = require("./models/Book");

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding...");

    // ── Seed Users ─────────────────────────────────────────────────────────────

    // Remove existing admin and librarian accounts to avoid duplicates
    await User.deleteMany({ role: { $in: ["admin", "librarian"] } });
    console.log("Cleared existing admin/librarian accounts.");

    // Create admin account
    const admin = await User.create({
      name: "Library Admin",
      email: "admin@library.com",
      password: "Admin@1234",
      role: "admin",
    });
    console.log(`Admin created: ${admin.email}`);

    // Create librarian account
    const librarian = await User.create({
      name: "Head Librarian",
      email: "librarian@library.com",
      password: "Lib@1234",
      role: "librarian",
    });
    console.log(`Librarian created: ${librarian.email}`);

    // ── Seed Sample Books ──────────────────────────────────────────────────────

    await Book.deleteMany({});
    console.log("Cleared existing books.");

    const sampleBooks = [
      {
        title: "The Great Gatsby",
        author: "F. Scott Fitzgerald",
        isbn: "978-0743273565",
        genre: "Classic Fiction",
        description: "A story of the mysteriously wealthy Jay Gatsby.",
        publishedYear: 1925,
        totalCopies: 5,
        availableCopies: 5,
        addedBy: librarian._id,
      },
      {
        title: "To Kill a Mockingbird",
        author: "Harper Lee",
        isbn: "978-0061935466",
        genre: "Classic Fiction",
        description: "A gripping tale of racial injustice and childhood.",
        publishedYear: 1960,
        totalCopies: 4,
        availableCopies: 4,
        addedBy: librarian._id,
      },
      {
        title: "1984",
        author: "George Orwell",
        isbn: "978-0451524935",
        genre: "Dystopian Fiction",
        description: "A chilling prophecy about the future.",
        publishedYear: 1949,
        totalCopies: 6,
        availableCopies: 6,
        addedBy: admin._id,
      },
      {
        title: "Clean Code",
        author: "Robert C. Martin",
        isbn: "978-0132350884",
        genre: "Technology",
        description: "A handbook of agile software craftsmanship.",
        publishedYear: 2008,
        totalCopies: 3,
        availableCopies: 3,
        addedBy: librarian._id,
      },
      {
        title: "The Pragmatic Programmer",
        author: "David Thomas, Andrew Hunt",
        isbn: "978-0135957059",
        genre: "Technology",
        description: "Your journey to mastery in software development.",
        publishedYear: 2019,
        totalCopies: 3,
        availableCopies: 3,
        addedBy: librarian._id,
      },
    ];

    await Book.insertMany(sampleBooks);
    console.log(`${sampleBooks.length} sample books added.`);

    console.log("\n✅ Seeding complete!");
    console.log("─────────────────────────────────────");
    console.log("Admin     → admin@library.com       / Admin@1234");
    console.log("Librarian → librarian@library.com   / Lib@1234");
    console.log("─────────────────────────────────────");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
};

seedData();
