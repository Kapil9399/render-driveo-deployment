import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.token; //  get token from cookie
  if (!token) return res.status(401).json({ message: "No token, access denied" });


  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // store user info
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid or expired token" });
  }
};

