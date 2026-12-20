
import mongoose from "mongoose";

export const ACTIONS = [
  "created",
  "assigned",
  "status_changed",
  "note_added",
  "resolved",
  "updated"
];

const activitySchema = new mongoose.Schema(
  {
    incidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Incident",
      required: true
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    action: {
      type: String,
      enum: ACTIONS,
      required: true
    },

    details: {
      type: String,
      trim: true,
      default: ""
    }
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false
    }
  }
);

activitySchema.index({ incidentId: 1, createdAt: 1 });

const IncidentActivity = mongoose.model(
  "IncidentActivity",
  activitySchema
);

export default IncidentActivity;
