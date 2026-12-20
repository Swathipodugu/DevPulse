
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { generateToken } from "../utils/token.js";

// REGISTER USER
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      throw new ApiError(400, "Name, email and password are required");
    }

    if (password.length < 8) {
      throw new ApiError(400, "Password must be at least 8 characters");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      throw new ApiError(409, "Email already registered");
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password
    });

    const token = generateToken(user);

    console.log("Registration token generated:", Boolean(token));
    console.log("JWT secret loaded:", Boolean(process.env.JWT_SECRET));

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        token,
        user: user.toJSON()
      }
    });

  } catch (error) {
    next(error);
  }
};


// LOGIN USER
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail
    }).select("+password");

    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = generateToken(user);

    // Temporary debugging logs
    console.log("Token generated:", Boolean(token));
    console.log("JWT secret loaded:", Boolean(process.env.JWT_SECRET));

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: user.toJSON()
      }
    });

  } catch (error) {
    next(error);
  }
};


// GET CURRENT USER
export const getMe = async (req, res, next) => {
  try {
     console.log("GET /me controller reached");
    return res.status(200).json({
      success: true,
      data: {
        user: req.user.toJSON()
      }
    });

  } catch (error) {
    next(error);
  }
};
