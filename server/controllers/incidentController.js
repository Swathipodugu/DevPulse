
import Incident from "../models/Incident.js";
import IncidentActivity from "../models/IncidentActivity.js";
import Service from "../models/Service.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logActivity } from "../services/activityService.js";

const TRANSITIONS = {
  Open: ["Investigating", "Resolved"],
  Investigating: ["Open", "Resolved"],
  Resolved: ["Investigating", "Closed"],
  Closed: []
};

const VALID_STATUSES = Object.keys(TRANSITIONS);
const VALID_SEVERITIES = ["Critical", "High", "Medium", "Low"];

const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isAdmin = (user) => user.role === "admin";

const isAssignee = (incident, user) =>
  incident.assignedTo &&
  incident.assignedTo.toString() === user._id.toString();

const isValidId = (id) => /^[0-9a-fA-F]{24}$/.test(id);

const findIncident = async (id) => {
  if (!isValidId(id)) {
    throw new ApiError(400, "Invalid incident ID");
  }

  const incident = await Incident.findById(id);

  if (!incident) {
    throw new ApiError(404, "Incident not found");
  }

  return incident;
};

const populateIncident = (incident) =>
  incident.populate([
    { path: "serviceId", select: "name status" },
    { path: "assignedTo", select: "name email" },
    { path: "createdBy", select: "name email" }
  ]);

// GET /api/incidents
export const getIncidents = asyncHandler(async (req, res) => {
  const { search, status, severity, assignedTo, serviceId } = req.query;
  const filter = {};

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      throw new ApiError(400, "Invalid incident status");
    }
    filter.status = status;
  }

  if (severity) {
    if (!VALID_SEVERITIES.includes(severity)) {
      throw new ApiError(400, "Invalid incident severity");
    }
    filter.severity = severity;
  }

  if (serviceId) {
    if (!isValidId(serviceId)) {
      throw new ApiError(400, "Invalid service ID");
    }
    filter.serviceId = serviceId;
  }

  if (assignedTo === "me") {
    filter.assignedTo = req.user._id;
  }

  if (search) {
    const regex = {
      $regex: escapeRegex(search),
      $options: "i"
    };

    filter.$or = [
      { title: regex },
      { description: regex }
    ];
  }

  const incidents = await Incident.find(filter)
    .populate("serviceId", "name status")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { incidents }
  });
});

// GET /api/incidents/:id
export const getIncident = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);

  await populateIncident(incident);

  res.status(200).json({
    success: true,
    data: { incident }
  });
});

// POST /api/incidents
export const createIncident = asyncHandler(async (req, res) => {
  const { title, description, serviceId, severity } = req.body;

  if (!title || !description || !serviceId || !severity) {
    throw new ApiError(400, "All incident fields are required");
  }

  if (!isValidId(serviceId)) {
    throw new ApiError(400, "Invalid service ID");
  }

  if (!VALID_SEVERITIES.includes(severity)) {
    throw new ApiError(400, "Invalid incident severity");
  }

  const service = await Service.findById(serviceId);

  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  const incident = await Incident.create({
    title,
    description,
    serviceId,
    severity,
    createdBy: req.user._id
  });

  await logActivity(
    incident._id,
    req.user._id,
    "created",
    `Incident created with ${severity} severity`
  );

  await populateIncident(incident);

  res.status(201).json({
    success: true,
    data: { incident }
  });
});

// PUT /api/incidents/:id
export const updateIncident = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);

  const isCreator =
    incident.createdBy.toString() === req.user._id.toString();

  if (!isAdmin(req.user) && !isCreator) {
    throw new ApiError(403, "Only an admin or creator can edit this incident");
  }

  if (incident.status === "Closed") {
    throw new ApiError(400, "Closed incidents cannot be edited");
  }

  const { title, description, severity, serviceId } = req.body;
  const changed = [];

  if (serviceId !== undefined) {
    if (!isValidId(serviceId)) {
      throw new ApiError(400, "Invalid service ID");
    }

    if (serviceId !== incident.serviceId.toString()) {
      if (!(await Service.exists({ _id: serviceId }))) {
        throw new ApiError(404, "Service not found");
      }

      incident.serviceId = serviceId;
      changed.push("service");
    }
  }

  if (title !== undefined && title !== incident.title) {
    incident.title = title;
    changed.push("title");
  }

  if (description !== undefined && description !== incident.description) {
    incident.description = description;
    changed.push("description");
  }

  if (severity !== undefined && severity !== incident.severity) {
    if (!VALID_SEVERITIES.includes(severity)) {
      throw new ApiError(400, "Invalid incident severity");
    }

    changed.push(`severity changed to ${severity}`);
    incident.severity = severity;
  }

  if (changed.length) {
    await incident.save();

    await logActivity(
      incident._id,
      req.user._id,
      "updated",
      `Updated: ${changed.join(", ")}`
    );
  }

  await populateIncident(incident);

  res.status(200).json({
    success: true,
    data: { incident }
  });
});

// PATCH /api/incidents/:id/assign
export const assignIncident = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);
  if (!isAdmin(req.user)) {
  throw new ApiError(403, "Only admins can assign incidents");
}
  if (incident.status === "Closed") {
    throw new ApiError(400, "Closed incidents cannot be reassigned");
  }

  const { assignedTo } = req.body;

  if (!assignedTo || !isValidId(assignedTo)) {
    throw new ApiError(400, "Valid developer ID is required");
  }

  const developer = await User.findById(assignedTo);

  if (!developer || developer.role !== "developer") {
    throw new ApiError(404, "Developer not found");
  }

  incident.assignedTo = developer._id;
  await incident.save();

  await logActivity(
    incident._id,
    req.user._id,
    "assigned",
    `Assigned to ${developer.name}`
  );

  await populateIncident(incident);

  res.status(200).json({
    success: true,
    data: { incident }
  });
});

// PATCH /api/incidents/:id/status
export const updateIncidentStatus = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);
  const { status, resolutionNotes } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    throw new ApiError(400, "Invalid incident status");
  }

  if (!isAdmin(req.user) && !isAssignee(incident, req.user)) {
    throw new ApiError(
      403,
      "Only an admin or assigned developer can change status"
    );
  }

  if (status === "Closed" && !isAdmin(req.user)) {
    throw new ApiError(403, "Only an admin can close an incident");
  }

  if (!TRANSITIONS[incident.status].includes(status)) {
    throw new ApiError(
      400,
      `Cannot move from ${incident.status} to ${status}`
    );
  }

  if (
    status === "Resolved" &&
    (typeof resolutionNotes !== "string" || !resolutionNotes.trim())
  ) {
    throw new ApiError(
      400,
      "Resolution notes are required to resolve an incident"
    );
  }

  const previous = incident.status;
  incident.status = status;

  if (status === "Resolved") {
    incident.resolutionNotes = resolutionNotes.trim();
    incident.resolvedAt = new Date();
  } else if (status === "Investigating" || status === "Open") {
    incident.resolvedAt = null;
  }

  await incident.save();

  await logActivity(
    incident._id,
    req.user._id,
    status === "Resolved" ? "resolved" : "status_changed",
    status === "Resolved"
      ? `Resolved: ${resolutionNotes}`
      : `Status changed from ${previous} to ${status}`
  );

  await populateIncident(incident);

  res.status(200).json({
    success: true,
    data: { incident }
  });
});

// GET /api/incidents/:id/activities
export const getActivities = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);

  const activities = await IncidentActivity.find({
    incidentId: incident._id
  })
    .populate("userId", "name role")
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    data: { activities }
  });
});

// POST /api/incidents/:id/activities
export const addNote = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);

  if (!isAdmin(req.user) && !isAssignee(incident, req.user)) {
    throw new ApiError(
      403,
      "Only an admin or assigned developer can add notes"
    );
  }

  const { details } = req.body;

  if (typeof details !== "string" || !details.trim()) {
    throw new ApiError(400, "Activity note is required");
  }

  const activity = await logActivity(
    incident._id,
    req.user._id,
    "note_added",
    details.trim()
  );

  res.status(201).json({
    success: true,
    data: { activity }
  });
});

// DELETE /api/incidents/:id
export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await findIncident(req.params.id);
  if (!isAdmin(req.user)) {
  throw new ApiError(403, "Only admins can delete incidents");
}
  await IncidentActivity.deleteMany({
    incidentId: incident._id
  });

  await incident.deleteOne();

  res.status(200).json({
    success: true,
    message: "Incident deleted successfully"
  });
});
