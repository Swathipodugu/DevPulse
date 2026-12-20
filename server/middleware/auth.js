
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const parts = authHeader.trim().split(/\s+/);

    if (parts.length !== 2 || parts[0] !== "Bearer") {
      throw new ApiError(401, "Please provide a valid Bearer token");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    const token = parts[1];

    // Temporary debugging logs
    console.log("JWT secret loaded:", Boolean(process.env.JWT_SECRET));
    console.log("Received token parts:", token.split(".").length);

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("JWT verification successful");
      console.log("Decoded user ID:", decoded.id);
    } catch (error) {
      console.error("JWT verification error:", error.name, error.message);
      throw new ApiError(401, "Invalid or expired token");
    }

   const user = await User.findById(decoded.id);

console.log("User found in database:", Boolean(user));

if (!user) {
  throw new ApiError(401, "User no longer exists");
}

req.user = user;

console.log("Protect middleware completed successfully");

next();

  } catch (error) {
    next(error);
  }
};
