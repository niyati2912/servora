
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    let token = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    } else if (req.headers.cookie) {
      const match = req.headers.cookie.match(/(?:^|;\s*)(?:token|sevora_token)=([^;]+)/);

      if (match) {
        try {
          token = decodeURIComponent(match[1]);
        } catch {
          token = match[1];
        }
      }
    }

    if (!token) {
      return res.status(401).json({
        message: "Authentication is required"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return res.status(401).json({
        message: "Invalid or inactive session"
      });
    }

    req.user = user;
    req.tokenRole = decoded.role || (user.roles && user.roles[0]) || "customer";
    req.tokenRoles = decoded.roles || user.roles || ["customer"];

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid token"
    });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        message: "Authentication is required"
      });
    }

    const userRoles = Array.isArray(req.user.roles) ? req.user.roles : [];

    const hasPermission = userRoles.some(role =>
      allowedRoles.includes(role)
    );

    if (!hasPermission) {
      return res.status(403).json({
        message: "You do not have permission to perform this action"
      });
    }

    next();
  };
};

module.exports = { protect, authorizeRoles };
