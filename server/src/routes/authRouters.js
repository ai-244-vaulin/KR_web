import { Router } from "express";
import { UserController } from "../controllers/index.js";
import { loginValidation, registerValidation } from "../validation.js";
import { checkAuth, validationErrorHandler } from "../utils/index.js";

const router = Router();

router.post(
  "/login",
  loginValidation,
  validationErrorHandler,
  UserController.login
)

router.post(
  "/register",
  registerValidation,
  validationErrorHandler,
  UserController.register
);

router.get("/me", checkAuth, UserController.authMe);

router.delete("/delete", checkAuth, UserController.deleteAccount);

export default router;