
import ApiError from "../utils/ApiError.js";

// Handles requests to unavailable routes
export const notFound = (req, res, next) => {
  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.originalUrl}`
    )
  );
};

// Centralized error handling middleware
export const errorHandler = (err, req, res, next) => {
  console.error("BACKEND ERROR:", err);

  let status = err.statusCode || err.status || 500;
  let message = err.message || "Something went wrong";
  let errors = err.errors || [];

  if (err.name === "ValidationError") {
    status = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map(
      (error) => error.message
    );
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}`;
    errors = [];
  } else if (err.code === 11000) {
    status = 409;

    const field = Object.keys(err.keyValue || {})[0];

    message = field
      ? `${field} already exists`
      : "Duplicate record";

    errors = [];
  }

  if (
    !Number.isInteger(status) ||
    status < 400 ||
    status > 599
  ) {
    status = 500;
  }

  // Never expose internal server error details
  if (status >= 500) {
    message = "Internal server error";
    errors = [];
  }

  res.status(status).json({
    success: false,
    message,
    errors,
  });
};
