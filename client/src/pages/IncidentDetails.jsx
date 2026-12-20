
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  AlertTriangle,
  Server,
  LogOut,
  Bell,
  ArrowLeft,
  RefreshCw,
  Clock,
  CheckCircle,
  Send,
  UserPlus,
} from "lucide-react";
import api from "../services/api";

function IncidentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [activities, setActivities] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [assignedTo, setAssignedTo] = useState("");

  const [status, setStatus] = useState("");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [newNote, setNewNote] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = user.role === "admin";

  const fetchDetails = async () => {
    setLoading(true);
    setError("");

    try {
      const [incidentResponse, activityResponse] = await Promise.all([
        api.get(`/incidents/${id}`),
        api.get(`/incidents/${id}/activities`),
      ]);

      const incidentData = incidentResponse.data.data;
      const activityData = activityResponse.data.data;

      const currentIncident =
        incidentData?.incident || incidentData;

      setIncident(currentIncident);
      setStatus(currentIncident.status || "Open");

      setAssignedTo(
        currentIncident.assignedTo?._id ||
        currentIncident.assignedTo ||
        ""
      );

      setActivities(
        Array.isArray(activityData)
          ? activityData
          : activityData?.activities || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load incident details."
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDevelopers = async () => {
    if (!isAdmin) return;

    try {
      const response = await api.get("/users/developers");
      const data = response.data.data;

      setDevelopers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load developers."
      );
    }
  };

  useEffect(() => {
    fetchDetails();
    fetchDevelopers();
  }, [id]);

  const updateStatus = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.patch(`/incidents/${id}/status`, {
        status,
        resolutionNotes,
      });

      setMessage("Incident status updated successfully.");
      setResolutionNotes("");

      await fetchDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update incident status."
      );
    } finally {
      setSaving(false);
    }
  };

  const assignDeveloper = async (e) => {
    e.preventDefault();

    if (!assignedTo) {
      setError("Please select a developer.");
      return;
    }

    setAssigning(true);
    setError("");
    setMessage("");

    try {
      await api.patch(`/incidents/${id}/assign`, {
        assignedTo,
      });

      setMessage("Developer assigned successfully.");
      await fetchDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign developer."
      );
    } finally {
      setAssigning(false);
    }
  };

  const addActivityNote = async (e) => {
    e.preventDefault();

    if (!newNote.trim()) return;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      await api.post(`/incidents/${id}/activities`, {
        details: newNote.trim(),
      });

      setNewNote("");
      setMessage("Activity note added successfully.");

      await fetchDetails();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add activity note."
      );
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loading) {
    return (
      <div className="incident-detail-loading">
        <RefreshCw size={22} />
        Loading incident details...
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="incident-detail-loading">
        <p>{error || "Incident not found."}</p>
        <button onClick={() => navigate("/incidents")}>
          Back to Incidents
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={23} />
          </div>
          <span>DevPulse</span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="sidebar-nav">
          <button
            className="nav-item"
            onClick={() => navigate("/dashboard")}
          >
            <LayoutDashboard size={19} />
            Overview
          </button>

          <button
            className="nav-item active"
            onClick={() => navigate("/incidents")}
          >
            <AlertTriangle size={19} />
            Incidents
          </button>

          <button
            className="nav-item"
            onClick={() => navigate("/dashboard#services")}
          >
            <Server size={19} />
            Services
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.name || "User"}</strong>
              <small>{user.role || "Developer"}</small>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">
              Workspace / Incidents / Details
            </span>
            <h2>Incident Details</h2>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={fetchDetails}
              title="Refresh"
            >
              <RefreshCw size={18} />
            </button>

            <button className="icon-button" title="Notifications">
              <Bell size={18} />
            </button>

            <div className="top-avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <section className="dashboard-content detail-content">
          <button
            className="detail-back-button"
            onClick={() => navigate("/incidents")}
          >
            <ArrowLeft size={17} />
            Back to Incidents
          </button>

          <div className="detail-title-section">
            <div>
              <p className="eyebrow">INCIDENT OVERVIEW</p>
              <h1>{incident.title}</h1>
              <p>{incident.description}</p>
            </div>

            <span
              className={`incident-status ${incident.status?.toLowerCase()}`}
            >
              {incident.status}
            </span>
          </div>

          {error && (
            <div className="dashboard-error">{error}</div>
          )}

          {message && (
            <div className="detail-success">{message}</div>
          )}

          <div className="detail-grid">
            <section className="panel detail-information">
              <div className="panel-heading">
                <div>
                  <h3>Incident Information</h3>
                  <p>Reported incident details</p>
                </div>
                <AlertTriangle className="panel-icon" size={21} />
              </div>

              <div className="detail-info-list">
                <div>
                  <span>Service</span>
                  <strong>{incident.serviceId?.name || "—"}</strong>
                </div>

                <div>
                  <span>Severity</span>
                  <strong>
                    <span
                      className={`severity ${incident.severity?.toLowerCase()}`}
                    >
                      {incident.severity}
                    </span>
                  </strong>
                </div>

                <div>
                  <span>Current Status</span>
                  <strong>{incident.status}</strong>
                </div>

                <div>
                  <span>Assigned To</span>
                  <strong>
                    {incident.assignedTo?.name || "Not assigned"}
                  </strong>
                </div>

                <div>
                  <span>Reported By</span>
                  <strong>{incident.createdBy?.name || "—"}</strong>
                </div>

                <div>
                  <span>Created At</span>
                  <strong>
                    {incident.createdAt
                      ? new Date(incident.createdAt).toLocaleString()
                      : "—"}
                  </strong>
                </div>
              </div>

              {incident.resolutionNotes && (
                <div className="resolution-display">
                  <strong>Resolution Notes</strong>
                  <p>{incident.resolutionNotes}</p>
                </div>
              )}
            </section>

            <section className="panel detail-update-panel">
              <div className="panel-heading">
                <div>
                  <h3>Update Incident</h3>
                  <p>Change incident status</p>
                </div>
                <Clock className="panel-icon" size={21} />
              </div>

              <form onSubmit={updateStatus}>
                <label htmlFor="incident-status">
                  New Status
                </label>

                <select
                  id="incident-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Open">Open</option>
                  <option value="Investigating">Investigating</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>

                <label htmlFor="resolution-notes">
                  Resolution Notes
                </label>

                <textarea
                  id="resolution-notes"
                  rows="4"
                  placeholder="Describe the investigation or resolution..."
                  value={resolutionNotes}
                  onChange={(e) =>
                    setResolutionNotes(e.target.value)
                  }
                />

                <button
                  className="primary-button detail-submit"
                  type="submit"
                  disabled={saving || status === incident.status}
                >
                  <CheckCircle size={17} />
                  {saving ? "Saving..." : "Update Status"}
                </button>
              </form>
            </section>
          </div>

          {isAdmin && (
            <section className="panel assign-panel">
              <div className="panel-heading">
                <div>
                  <h3>Assign Developer</h3>
                  <p>Assign this incident to a team member</p>
                </div>
                <UserPlus className="panel-icon" size={21} />
              </div>

              <form
                className="activity-note-form"
                onSubmit={assignDeveloper}
              >
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  required
                >
                  <option value="">Select a developer</option>

                  {developers.map((developer) => (
                    <option
                      key={developer._id}
                      value={developer._id}
                    >
                      {developer.name} ({developer.email})
                    </option>
                  ))}
                </select>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={assigning || !assignedTo}
                >
                  <UserPlus size={16} />
                  {assigning ? "Assigning..." : "Assign Developer"}
                </button>
              </form>

              {developers.length === 0 && (
                <p className="empty-state">
                  No developers available. Register a developer account first.
                </p>
              )}
            </section>
          )}

          <section className="panel activity-panel">
            <div className="panel-heading">
              <div>
                <h3>Activity Timeline</h3>
                <p>History of incident updates and actions</p>
              </div>
              <Activity className="panel-icon" size={21} />
            </div>

            <form
              className="activity-note-form"
              onSubmit={addActivityNote}
            >
              <input
                type="text"
                placeholder="Add an activity note..."
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />

              <button
                className="primary-button"
                type="submit"
                disabled={saving || !newNote.trim()}
              >
                <Send size={16} />
                Add Note
              </button>
            </form>

            {activities.length === 0 ? (
              <p className="empty-state">
                No activity history available.
              </p>
            ) : (
              <div className="activity-list">
                {activities.map((activity) => (
                  <div
                    className="activity-item"
                    key={activity._id}
                  >
                    <div className="activity-marker">
                      <Activity size={15} />
                    </div>

                    <div className="activity-body">
                      <strong>
                        {activity.userId?.name || "User"}{" "}
                        <span>
                          {activity.action?.replaceAll("_", " ")}
                        </span>
                      </strong>

                      {activity.details && (
                        <p>{activity.details}</p>
                      )}

                      <small>
                        {activity.createdAt
                          ? new Date(
                              activity.createdAt
                            ).toLocaleString()
                          : ""}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            <span>DevPulse Incident Management Platform</span>
            <span>
              Monitoring your services, one pulse at a time.
            </span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default IncidentDetails;
