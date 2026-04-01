import jwt from "jsonwebtoken";
import User from "../models/User.js";

/* Protect Route */
export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-password");

      next();
    } catch (error) {
      res.status(401).json({ message: "Not authorized" });
    }
  } else {
    res.status(401).json({ message: "No token" });
  }
};

/* Admin Only */
export const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};

/* Teacher Only */
export const teacherOnly = (req, res, next) => {
  if (req.user?.role !== "teacher") {
    return res.status(403).json({ message: "Teacher access only" });
  }
  next();
};

/* Admin or Teacher */
export const adminOrTeacher = (req, res, next) => {
  if (!["admin", "teacher"].includes(req.user?.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};