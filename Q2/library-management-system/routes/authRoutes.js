const express = require("express");
const router = express.Router();
const { body } = require("express-validator");

const {
  register,
  login,
  getProfile,
  updateProfile,
  resetPassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const validate = require("../middleware/validate");

// ─── Public routes ────────────────────────────────────────────────────────────

// POST /api/auth/register — member self-registration
router.post(
  "/register",
  [
    body("name").notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
  ],
  validate,
  register
);

// POST /api/auth/login — all roles
router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  validate,
  login
);

// ─── Protected routes (require valid JWT) ────────────────────────────────────

// GET /api/auth/profile
router.get("/profile", protect, getProfile);

// PATCH /api/auth/profile
router.patch("/profile", protect, updateProfile);

// PATCH /api/auth/reset-password
router.patch(
  "/reset-password",
  protect,
  [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword")
      .isLength({ min: 6 })
      .withMessage("New password must be at least 6 characters"),
  ],
  validate,
  resetPassword
);

module.exports = router;
