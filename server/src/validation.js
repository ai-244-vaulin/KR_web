import { body } from "express-validator";
import { CATEGORIES } from "./consts.js";

export const loginValidation = [
  body("email", "Invalid email format").isEmail(),
  body("password", "Password must be at least 6 characters").isLength({ min: 6 }),
];

export const registerValidation = [
  body("username", "Username must be at least 3 characters").trim().isLength({ min: 3, max: 40 }),
  body("email", "Invalid email format").isEmail(),
  body("password", "Password must be at least 6 characters").isLength({ min: 6, max: 64 }),
];

export const postValidation = [
  body("title", "Title must be between 3 and 150 characters").trim().isLength({ min: 3, max: 150 }),
  body("text", "Post text must be at least 10 characters").trim().isLength({ min: 10, max: 10000 }),
  body("category", "Invalid category").optional().isIn(CATEGORIES),
  body("tags", "Tags should be an array").optional().isArray(),
];

export const commentValidation = [
  body("text", "Comment must be between 1 and 1000 characters").trim().isLength({ min: 1, max: 1000 }),
];

export const reasonValidation = [
  body("reason", "Reason must be between 5 and 300 characters").trim().isLength({ min: 5, max: 300 }),
];
