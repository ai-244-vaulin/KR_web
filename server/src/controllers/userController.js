import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import UserModel from "../models/User.js";
import { JWT_SECRET } from "../consts.js";
import appLogger from "../logger.js";

export const register = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const existing = await UserModel.findOne({ email });

    if (existing) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(req.body.password, salt);

    // Always set role to "user" on registration
    const doc = new UserModel({
      username: req.body.username.trim(),
      email,
      passwordHash: hash,
      role: "user",
    });

    const user = await doc.save();

    const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: "30d" });
    const { passwordHash, ...userData } = user._doc;

    return res.status(201).json({ ...userData, token });
  } catch (err) {
    appLogger.error(`Error during registration: ${err.message}`);
    return res.status(500).json({ message: "Failed to register user" });
  }
};

export const login = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase();
    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isValid = await bcrypt.compare(req.body.password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ _id: user._id }, JWT_SECRET, { expiresIn: "30d" });
    const { passwordHash, ...userData } = user._doc;

    return res.json({ ...userData, token });
  } catch (err) {
    appLogger.error(`Error during login: ${err.message}`);
    return res.status(500).json({ message: "Failed to login" });
  }
};

export const authMe = async (req, res) => {
  try {
    const user = await UserModel.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { passwordHash, ...userData } = user._doc;
    return res.json(userData);
  } catch (err) {
    appLogger.error(`Error during authMe: ${err.message}`);
    return res.status(500).json({ message: "Failed to fetch profile" });
  }
};
