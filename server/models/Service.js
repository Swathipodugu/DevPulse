
import mongoose from "mongoose";

export const STATUSES = [
  "Operational",
  "Degraded",
  "Down"
];

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Service name is required"],
      unique: true,
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"]
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Description cannot exceed 500 characters"]
    },

    // Simulated health value, changed by users and not by real monitoring
    status: {
      type: String,
      enum: STATUSES,
      default: "Operational"
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

const Service = mongoose.model("Service", serviceSchema);

export default Service;
