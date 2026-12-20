
import express from "express";
import { body, param, query } from "express-validator";

import * as c from "../controllers/serviceController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";
import validate from "../middleware/validate.js";
import { STATUSES } from "../models/Service.js";

const router = express.Router();

// Every service route requires authentication
router.use(protect);

// Reusable validators
const id = param("id")
  .isMongoId()
  .withMessage("Invalid service ID");

const statusRule = body("status")
  .isIn(STATUSES)
  .withMessage("Invalid status");

const name = (optional = false) => {
  const chain = body("name");

  if (optional) chain.optional();

  return chain
    .isString()
    .withMessage("Service name must be text")
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Service name is required")
    .isLength({ max: 100 })
    .withMessage("Service name cannot exceed 100 characters");
};

const description = body("description")
  .optional()
  .isString()
  .withMessage("Description must be text")
  .isLength({ max: 500 })
  .withMessage("Description cannot exceed 500 characters");

// GET all services
router.get(
  "/",
  [
    query("search").optional().isString().withMessage("Invalid search"),
    query("status")
      .optional()
      .isIn(STATUSES)
      .withMessage("Invalid status")
  ],
  validate,
  c.getServices
);

// GET service by ID
router.get("/:id", id, validate, c.getService);

// CREATE service - Admin only
router.post(
  "/",
  authorize("admin"),
  [
    name(),
    description,
    body("status")
      .optional()
      .isIn(STATUSES)
      .withMessage("Invalid status")
  ],
  validate,
  c.createService
);

// UPDATE service - Admin only
router.put(
  "/:id",
  authorize("admin"),
  [
    id,
    name(true),
    description
  ],
  validate,
  c.updateService
);

// UPDATE service status
router.patch(
  "/:id/status",
  [
    id,
    statusRule
  ],
  validate,
  c.updateServiceStatus
);

// DELETE service - Admin only
router.delete(
  "/:id",
  authorize("admin"),
  id,
  validate,
  c.deleteService
);

export default router;
