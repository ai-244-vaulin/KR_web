import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../consts.js";
import UserModel from "../models/User.js";
import appLogger from "../logger.js";

function getTokenFromHeader(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader || authHeader === "null") return null;
  if (authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return authHeader.trim();
}

export async function checkAuth(req, res, next) {
  const token = getTokenFromHeader(req);

  if (!token) {
    return res.status(401).json({ message: "No access (token missing)" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded._id).select("_id username email role");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.userId = String(user._id);
    req.userRole = user.role;
    next();
  } catch (err) {
    appLogger.error(`JWT verify error: ${err.message}`);
    return res.status(401).json({ message: "Invalid token" });
  }
}

export async function optionalAuth(req, _res, next) {
  const token = getTokenFromHeader(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await UserModel.findById(decoded._id).select("_id role");
    if (user) {
      req.userId = String(user._id);
      req.userRole = user.role;
    }
  } catch {
    // ignore invalid token for public routes
  }
  next();
}

export function checkModerator(req, res, next) {
  if (req.userRole !== "moderator") {
    return res.status(403).json({ message: "Moderator access required" });
  }
  next();
}
