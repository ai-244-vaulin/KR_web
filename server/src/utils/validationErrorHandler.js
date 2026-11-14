import { validationResult } from "express-validator";
import appLogger from "../logger.js"

export default async (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    appLogger.error("Error in validation: \n" + JSON.stringify(errors.array()));
    return res.status(400).json(errors.array());
  }

  next();
};
