const User = require("../models/User");

/**
 * @desc    View all members
 * @route   GET /api/members
 * @access  Private (librarian, admin)
 */
const getAllMembers = async (req, res) => {
  try {
    const members = await User.find({ role: "member" }).select("-password").sort({ createdAt: -1 });

    res.status(200).json({ count: members.length, members });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

/**
 * @desc    Suspend or activate a member account
 * @route   PATCH /api/members/:id/status
 * @access  Private (admin only)
 */
const updateMemberStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "'isActive' must be a boolean (true or false)" });
    }

    const member = await User.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Prevent admins from suspending other admins or librarians accidentally
    if (member.role !== "member") {
      return res.status(400).json({
        message: "This endpoint can only be used to suspend or activate members",
      });
    }

    member.isActive = isActive;
    await member.save();

    res.status(200).json({
      message: `Member account ${isActive ? "activated" : "suspended"} successfully`,
      member: {
        _id: member._id,
        name: member.name,
        email: member.email,
        isActive: member.isActive,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getAllMembers, updateMemberStatus };
