
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  LogOut,
  Search,
  RefreshCw,
  Bell,
  ArrowLeft,
} from "lucide-react";
import api from "../services/api";

function Incidents() {
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchIncidents = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/incidents");
      const data = response.data.data;

      setIncidents(
        Array.isArray(data) ? data : data?.incidents || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load incidents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const term = search.toLowerCase();

    const matchesSearch =
      incident.title?.toLowerCase().includes(term) ||
      incident.description?.toLowerCase().includes(term) ||
      incident.serviceId?.name?.toLowerCase().includes(term);

    const matchesStatus =
      status === "All" || incident.status === status;

    return matchesSearch && matchesStatus;
  });

  const openCount = incidents.filter(
    (i) => i.status === "Open"
  ).length;

  const investigatingCount = incidents.filter(
    (i) => i.status === "Investigating"
  ).length;

  const resolvedCount = incidents.filter(
    (i) => ["Resolved", "Closed"].includes(i.status)
  ).length;

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString() : "—";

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
            <span className="breadcrumb">Workspace / Incidents</span>
            <h2>Incident Management</h2>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={fetchIncidents}
              title="Refresh incidents"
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

        <section className="dashboard-content incidents-content">
          <div className="incidents-welcome">
            <div>
              <p className="eyebrow">INCIDENT OPERATIONS</p>
              <h1>All Incidents</h1>
              <p>
                Monitor, track and manage reported issues across your services.
              </p>
            </div>

            <button
              className="incident-refresh"
              onClick={fetchIncidents}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh Data
            </button>
          </div>

          {error && (
            <div className="dashboard-error">{error}</div>
          )}

          <div className="section-heading">
            <div>
              <h3>Incident Overview</h3>
              <p>Current incident status summary</p>
            </div>
            {loading && (
              <span className="loading-label">Updating...</span>
            )}
          </div>

          <section className="incident-summary">
            <div className="incident-stat-card">
              <div className="incident-stat-top">
                <span>Total Incidents</span>
                <div className="stat-icon purple">
                  <AlertTriangle size={21} />
                </div>
              </div>
              <strong>{loading ? "—" : incidents.length}</strong>
              <small>All reported incidents</small>
            </div>

            <div className="incident-stat-card">
              <div className="incident-stat-top">
                <span>Open</span>
                <div className="stat-icon orange">
                  <RefreshCw size={21} />
                </div>
              </div>
              <strong>{loading ? "—" : openCount}</strong>
              <small>Require attention</small>
            </div>

            <div className="incident-stat-card">
              <div className="incident-stat-top">
                <span>Investigating</span>
                <div className="stat-icon purple">
                  <Search size={21} />
                </div>
              </div>
              <strong>{loading ? "—" : investigatingCount}</strong>
              <small>Currently being investigated</small>
            </div>

            <div className="incident-stat-card">
              <div className="incident-stat-top">
                <span>Resolved</span>
                <div className="stat-icon green">
                  <Activity size={21} />
                </div>
              </div>
              <strong>{loading ? "—" : resolvedCount}</strong>
              <small>Resolved or closed incidents</small>
            </div>
          </section>

          <section className="incidents-table-panel">
            <div className="incident-toolbar">
              <div>
                <h2>Incident Records</h2>
                <p>
                  {filteredIncidents.length} incidents found
                </p>
              </div>

              <div className="incident-filters">
                <div className="incident-search">
                  <Search size={17} />
                  <input
                    type="text"
                    placeholder="Search incidents..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="Investigating">Investigating</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p className="empty-state">Loading incidents...</p>
            ) : filteredIncidents.length === 0 ? (
              <div className="empty-incidents">
                <AlertTriangle size={35} />
                <h3>No incidents found</h3>
                <p>Try changing your search or status filter.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="incidents-table">
                  <thead>
                    <tr>
                      <th>INCIDENT</th>
                      <th>SERVICE</th>
                      <th>SEVERITY</th>
                      <th>STATUS</th>
                      <th>CREATED</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredIncidents.map((incident) => (
                      <tr
  key={incident._id}
  className="clickable-incident-row"
  onClick={() => navigate(`/incidents/${incident._id}`)}
>
                        <td>
                          <strong>{incident.title}</strong>
                          <small>{incident.description}</small>
                        </td>

                        <td>
                          {incident.serviceId?.name || "—"}
                        </td>

                        <td>
                          <span
                            className={`severity ${incident.severity?.toLowerCase()}`}
                          >
                            {incident.severity}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`incident-status ${incident.status?.toLowerCase()}`}
                          >
                            {incident.status}
                          </span>
                        </td>

                        <td>{formatDate(incident.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            <span>DevPulse Incident Management Platform</span>
            <span>Monitoring your services, one pulse at a time.</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default Incidents;
