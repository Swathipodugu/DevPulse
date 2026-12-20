
import express from "express";
import { body, param, query } from "express-validator";

import {
  getIncidents,
  getIncident,
  createIncident,
  updateIncident,
  assignIncident,
  updateIncidentStatus,
  getActivities,
  addNote,
  deleteIncident
} from "../controllers/incidentController.js";

import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";
import validate from "../middleware/validate.js";

const router = express.Router();

router.use(protect);

const STATUSES = ["Open", "Investigating", "Resolved", "Closed"];
const SEVERITIES = ["Critical", "High", "Medium", "Low"];

const id = param("id").isMongoId().withMessage("Invalid incident ID");

const text = (field, label, max, optional = false) => {
  const chain = body(field);

  if (optional) chain.optional();

  return chain
    .isString().withMessage(`${label} must be text`)
    .bail()
    .trim()
    .notEmpty().withMessage(`${label} is required`)
    .isLength({ max }).withMessage(`${label} cannot exceed ${max} characters`);
};

router.get(
  "/",
  [
    query("search").optional().isString(),
    query("status").optional().isIn(STATUSES),
    query("severity").optional().isIn(SEVERITIES),
    query("assignedTo").optional().equals("me"),
    query("serviceId").optional().isMongoId()
  ],
  validate,
  getIncidents
);

router.post(
  "/",
  [
    text("title", "Title", 150),
    text("description", "Description", 2000),
    body("serviceId").isMongoId().withMessage("Invalid service ID"),
    body("severity").isIn(SEVERITIES).withMessage("Invalid severity")
  ],
  validate,
  createIncident
);

router.get("/:id", id, validate, getIncident);

router.put(
  "/:id",
  [
    id,
    text("title", "Title", 150, true),
    text("description", "Description", 2000, true),
    body("serviceId").optional().isMongoId(),
    body("severity").optional().isIn(SEVERITIES)
  ],
  validate,
  updateIncident
);

router.patch(
  "/:id/assign",
  authorize("admin"),
  [
    id,
    body("assignedTo").isMongoId().withMessage("Invalid developer ID")
  ],
  validate,
  assignIncident
);

router.patch(
  "/:id/status",
  [
    id,
    body("status").isIn(STATUSES).withMessage("Invalid status"),
    body("resolutionNotes").optional().isString()
  ],
  validate,
  updateIncidentStatus
);

router.get("/:id/activities", id, validate, getActivities);

router.post(
  "/:id/activities",
  [id, text("details", "Note", 1000)],
  validate,
  addNote
);

router.delete(
  "/:id",
  authorize("admin"),
  id,
  validate,
  deleteIncident
);

export default router;
