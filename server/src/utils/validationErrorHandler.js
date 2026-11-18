import { validationResult } from "express-validator";
import appLogger from "../logger.js";

export default (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const safeErrors = errors.array().map((e) => ({
      path: e.path,
      msg: e.msg,
    }));

    appLogger.error("Validation error: " + JSON.stringify(safeErrors));
    return res.status(400).json({
      message: safeErrors[0].msg,
      errors: safeErrors,
    });
  }

  next();
};
