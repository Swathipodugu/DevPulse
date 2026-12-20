
import mongoose from "mongoose";

const ref = (model, required = true) => ({
  type: mongoose.Schema.Types.ObjectId,
  ref: model,
  required
});

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    serviceId: ref("Service"),

    severity: {
      type: String,
      enum: ["Critical", "High", "Medium", "Low"],
      required: true
    },

    status: {
      type: String,
      enum: ["Open", "Investigating", "Resolved", "Closed"],
      default: "Open"
    },

    assignedTo: {
      ...ref("User", false),
      default: null
    },

    createdBy: ref("User"),

    resolutionNotes: {
      type: String,
      trim: true,
      default: ""
    },

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1 });
incidentSchema.index({ assignedTo: 1 });
incidentSchema.index({ serviceId: 1 });

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
