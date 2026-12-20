
import express from "express";
import { body } from "express-validator";

import {
  register,
  login,
  getMe
} from "../controllers/authController.js";

import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";

const router = express.Router();

// Email validation
const emailRule = body("email")
  .isString().withMessage("Enter a valid email").bail()
  .trim()
  .isEmail().withMessage("Enter a valid email")
  .normalizeEmail();

// Registration API
router.post(
  "/register",
  [
    body("name")
      .isString().withMessage("Name is required").bail()
      .trim()
      .notEmpty().withMessage("Name is required"),

    emailRule,

    body("password")
      .isString()
      .withMessage("Password must be 6 to 72 characters")
      .bail()
      .isLength({ min: 8, max: 72 })
      .withMessage("Password must be 6 to 72 characters")
  ],
  validate,
  register
);

// Login API
router.post(
  "/login",
  [
    emailRule,

    body("password")
      .isString()
      .withMessage("Password is required")
      .bail()
      .notEmpty()
      .withMessage("Password is required")
  ],
  validate,
  login
);

// Get logged-in user profile
router.get("/me", protect, getMe);

export default router;
