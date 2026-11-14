import jwt from "jsonwebtoken";

import { JWT_SECRET } from "../consts.js";
import appLogger from "../logger.js";

export default (req, res, next) => {
  // I don't is there need (in HTTP headers) for "Bearer" prefix
  const token = req.headers.authorization;

  if (token && token !== "null") {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.userId = decoded._id;
      next();
    } catch (err) {
      appLogger.error(`Error during JWT token verification: JWT didn't verify (decrypt) token:\n ${err}`);
      return res.status(403).json({
        message: "Error in JWT token verification",
      });
    }
  }
};
