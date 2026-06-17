const jwt = require("jsonwebtoken");
const { getRoleConfig } = require("../utils/roles");

function auth(requiredRoles = []) {
  return async (req, res, next) => {
    try {
      const header = req.headers.authorization || "";
      const token = header.startsWith("Bearer ") ? header.slice(7) : null;

      if (!token) {
        return res.status(401).json({ message: "Missing authentication token" });
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret_change_me");
      if (requiredRoles.length && !requiredRoles.includes(payload.role)) {
        return res.status(403).json({ message: "You do not have permission for this action" });
      }

      const { model } = getRoleConfig(payload.role);
      const user = await model.findById(payload.id).select("-passwordHash");
      if (!user || !user.isActive) {
        return res.status(401).json({ message: "Account is inactive or no longer exists" });
      }

      req.user = user;
      req.userRole = payload.role;
      next();
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }
  };
}

module.exports = auth;
