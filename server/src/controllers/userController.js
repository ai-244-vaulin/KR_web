import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";

import UserModel from "../models/User.js";
import { JWT_SECRET } from "../consts.js";
import appLogger from "../logger.js";

export const register = async (req, res) => {
  try {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json(errors.array());
    }

    const password = req.body.passwordHash;
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const record = new UserModel({
      username: req.body.username,
      email: req.body.email,
      passwordHash,
      profilePicture: req.body.profilePicture,
    });

    const user = await record.save();

    const token = jwt.sign(
      {
        _id: user._id,
      },
      JWT_SECRET,
      {
        expiresIn: "30d",
      }
    );

    const { passwordHashData, ...userData } = user._doc;

    return res.json({
      ...userData,
      token,
    });
  } catch (err) {
    appLogger.error(`Error during registration:\n${err}`);
    return res.status(500).json({
      message: "Failed to register user",
    });
  }
};

export const login = async (req, res) => {
  try {
    const user = await UserModel.findOne({ email: req.body.email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isValidPassword = await bcrypt.compare(
      req.body.passwordHash,
      user._doc.passwordHash
    );

    if (!isValidPassword) {
      return res.status(400).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        _id: user._id,
      },
      JWT_SECRET,
      {
        expiresIn: "30d",
      }
    );

    const { passwordHashData, ...userData } = user._doc;

    return res.json({
      ...userData,
      token,
    });
  } catch (err) {
    appLogger.error(`Error during auth:\n${err}`);
    return res.status(500).json({
      message: "Failed to auth user",
    });
  }
};

export const authMe = async (req, res) => {
  try {
    let record = await UserModel.find({ _id: req.userId });

    if (!record || record.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    record = record[0]._doc;

    const { passwordHash, ...userData } = record;

    res.json({
      ...userData,
    });
  } catch (err) {
    appLogger.error(`Error during authme:\n${err}`);
    res.json({
      message: "Error in auth me function",
    });
  }
};

export const deleteAccount = async (req, res) => {
  try {
    let record = await UserModel.find({ _id: req.userId });

    if (!record || record.length === 0) {
      return res.status(404).json({
        message: "User not found. Cannot delete account.",
      });
    }

    // TODO: need to find out what this returns. 
    // Maybe i could hadle some error.
    await UserModel.deleteOne({ _id: req.userId });

    res.json({
      message: "User deleted successfully",
      success: true
    });
  } catch (e) {
    appLogger.error(`Error during delete account: ${e}`);
    res.status(500).json({
      message: "Error deleting user account",
      success: false
    });
  }
}
