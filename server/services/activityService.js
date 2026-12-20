
import IncidentActivity from "../models/IncidentActivity.js";

// One place that writes timeline entries
export const logActivity = (
  incidentId,
  userId,
  action,
  details = ""
) => {
  return IncidentActivity.create({
    incidentId,
    userId,
    action,
    details
  });
};
