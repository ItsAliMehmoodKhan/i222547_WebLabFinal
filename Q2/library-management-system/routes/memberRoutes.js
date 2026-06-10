const express = require("express");
const router = express.Router();

const { getAllMembers, updateMemberStatus } = require("../controllers/memberController");
const { protect, authorize } = require("../middleware/authMiddleware");

// GET /api/members — view all members (librarian, admin)
router.get("/", protect, authorize("librarian", "admin"), getAllMembers);

// PATCH /api/members/:id/status — suspend or activate a member (admin only)
router.patch("/:id/status", protect, authorize("admin"), updateMemberStatus);

module.exports = router;
