
import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

const validate = (req, res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return next(
      new ApiError(
        400,
        "Validation failed",
        result.array().map((error) => error.msg)
      )
    );
  }

  next();
};

export default validate;
