import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDevelopers = asyncHandler(async (req, res) => {
  const developers = await User.find({ role: "developer" })
    .select("name email role")
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    count: developers.length,
    data: developers,
  });
});