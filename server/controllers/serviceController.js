
import Service from "../models/Service.js";
import Incident from "../models/Incident.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// Treat special regex characters as plain text
const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Find service by ID
const findService = async (id) => {
  const service = await Service.findById(id);

  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  return service;
};

// GET /api/services?search=&status=
export const getServices = asyncHandler(async (req, res) => {
  const { search, status } = req.query;

  const filter = {};

  if (search) {
    filter.name = {
      $regex: escapeRegex(search),
      $options: "i"
    };
  }

  if (status) {
    filter.status = status;
  }

  const services = await Service.find(filter)
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: { services }
  });
});

// GET /api/services/:id
export const getService = asyncHandler(async (req, res) => {
  const service = await findService(req.params.id);

  await service.populate("createdBy", "name email");

  res.status(200).json({
    success: true,
    data: { service }
  });
});

// POST /api/services (Admin)
export const createService = asyncHandler(async (req, res) => {
  const { name, description, status } = req.body;

  const service = await Service.create({
    name,
    description,
    status,
    createdBy: req.user._id
  });

  await service.populate("createdBy", "name email");

  res.status(201).json({
    success: true,
    data: { service }
  });
});

// PUT /api/services/:id (Admin)
export const updateService = asyncHandler(async (req, res) => {
  const service = await findService(req.params.id);

  const { name, description } = req.body;

  if (name !== undefined) {
    service.name = name;
  }

  if (description !== undefined) {
    service.description = description;
  }

  await service.save();
  await service.populate("createdBy", "name email");

  res.status(200).json({
    success: true,
    data: { service }
  });
});

// PATCH /api/services/:id/status
export const updateServiceStatus = asyncHandler(async (req, res) => {
  const service = await findService(req.params.id);

  service.status = req.body.status;

  await service.save();

  res.status(200).json({
    success: true,
    data: { service }
  });
});

// DELETE /api/services/:id (Admin)
export const deleteService = asyncHandler(async (req, res) => {
  const service = await findService(req.params.id);

  const hasIncidents = await Incident.exists({
    serviceId: service._id
  });

  if (hasIncidents) {
    throw new ApiError(
      409,
      "Cannot delete a service that has incidents"
    );
  }

  await service.deleteOne();

  res.status(200).json({
    success: true,
    data: {
      message: "Service deleted successfully"
    }
  });
});
