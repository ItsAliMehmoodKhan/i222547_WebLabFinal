const jwt = require("jsonwebtoken");
const User = require("../models/User");

/**
 * protect — verifies the JWT token from the Authorization header.
 * Attaches the authenticated user to req.user.
 * Must be used before any role-based middleware.
 */
const protect = async (req, res, next) => {
  let token;

  // Extract token from Bearer header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }

  try {
    // Verify token and decode payload
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user (excluding password) to request
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(401).json({ message: "User belonging to this token no longer exists" });
    }

    // Prevent suspended members from accessing protected routes
    if (!req.user.isActive) {
      return res.status(403).json({ message: "Your account has been suspended. Contact the library." });
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, token invalid or expired" });
  }
};

/**
 * authorize — restricts access to specific roles.
 * Must be used after protect middleware.
 * @param {...string} roles - allowed roles (e.g. 'admin', 'librarian')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Role '${req.user.role}' is not permitted to perform this action.`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
