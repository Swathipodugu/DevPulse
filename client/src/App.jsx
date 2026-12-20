
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Server,
  AlertTriangle,
  ShieldCheck,
  Clock,
  LogOut,
  Bell,
  Plus,
  ArrowUpRight,
  CircleAlert,
  CheckCircle,
  RefreshCw,
} from "lucide-react";

import Login from "./pages/Login";
import Incidents from "./pages/Incidents";
import IncidentDetails from "./pages/IncidentDetails";
import Services from "./pages/Services";

import api from "./services/api";
import "./App.css";

// Protected Route
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  return token ? children : <Navigate to="/" replace />;
}

// Dashboard
function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [incidentRes, serviceRes] = await Promise.all([
        api.get("/incidents"),
        api.get("/services"),
      ]);

      const incidentData = incidentRes.data.data;
      const serviceData = serviceRes.data.data;

      setIncidents(
        Array.isArray(incidentData)
          ? incidentData
          : incidentData?.incidents || []
      );

      setServices(
        Array.isArray(serviceData)
          ? serviceData
          : serviceData?.services || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please refresh."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const openIncidents = incidents.filter(
    (item) => !["Resolved", "Closed"].includes(item.status)
  );

  const criticalIncidents = openIncidents.filter(
    (item) => item.severity === "Critical"
  );

  const resolvedIncidents = incidents.filter(
    (item) => ["Resolved", "Closed"].includes(item.status)
  );

  const operationalServices = services.filter(
    (item) => item.status === "Operational"
  );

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
            className={`nav-item ${
              location.pathname === "/dashboard" ? "active" : ""
            }`}
            onClick={() => navigate("/dashboard")}
          >
            <LayoutDashboard size={19} />
            Overview
          </button>

          <button
            className={`nav-item ${
              location.pathname.startsWith("/incidents") ? "active" : ""
            }`}
            onClick={() => navigate("/incidents")}
          >
            <AlertTriangle size={19} />
            Incidents
          </button>

          <button
            className={`nav-item ${
              location.pathname === "/services" ? "active" : ""
            }`}
            onClick={() => navigate("/services")}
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
            <span className="breadcrumb">Workspace / Overview</span>
            <h2>Dashboard</h2>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              onClick={loadDashboard}
              title="Refresh dashboard"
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

        <section className="dashboard-content" id="overview">
          <div className="welcome-section">
            <div>
              <p className="eyebrow">SYSTEM OVERVIEW</p>
              <h1>Welcome back, {user.name || "User"}!</h1>
              <p>
                Monitor your services and manage incidents from one place.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => navigate("/incidents")}
            >
              <Plus size={18} />
              View Incidents
            </button>
          </div>

          {error && (
            <div className="dashboard-error">{error}</div>
          )}

          <div className="section-heading">
            <div>
              <h3>Performance Overview</h3>
              <p>Current status of your infrastructure</p>
            </div>

            {loading && (
              <span className="loading-label">Loading...</span>
            )}
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total Incidents</span>
                <div className="stat-icon purple">
                  <AlertTriangle size={21} />
                </div>
              </div>
              <h2>{loading ? "—" : incidents.length}</h2>
              <small>All recorded incidents</small>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Open Incidents</span>
                <div className="stat-icon orange">
                  <Clock size={21} />
                </div>
              </div>
              <h2>{loading ? "—" : openIncidents.length}</h2>
              <small>Require attention</small>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Critical Incidents</span>
                <div className="stat-icon red">
                  <CircleAlert size={21} />
                </div>
              </div>
              <h2>{loading ? "—" : criticalIncidents.length}</h2>
              <small>Critical severity and unresolved</small>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Operational Services</span>
                <div className="stat-icon green">
                  <ShieldCheck size={21} />
                </div>
              </div>
              <h2>
                {loading
                  ? "—"
                  : `${operationalServices.length}/${services.length}`}
              </h2>
              <small>Currently operational</small>
            </div>
          </div>

          <div className="dashboard-columns">
            <section className="panel incidents-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Incidents</h3>
                  <p>Latest reported issues</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => navigate("/incidents")}
                >
                  View all <ArrowUpRight size={16} />
                </button>
              </div>

              {loading ? (
                <p className="empty-state">Loading incidents...</p>
              ) : incidents.length === 0 ? (
                <p className="empty-state">No incidents found.</p>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>INCIDENT</th>
                        <th>SEVERITY</th>
                        <th>STATUS</th>
                        <th>CREATED</th>
                      </tr>
                    </thead>

                    <tbody>
                      {incidents.slice(0, 5).map((incident) => (
                        <tr
                          key={incident._id}
                          onClick={() =>
                            navigate(`/incidents/${incident._id}`)
                          }
                          style={{ cursor: "pointer" }}
                        >
                          <td>
                            <strong>{incident.title}</strong>
                            <small>
                              {incident.serviceId?.name || "Service"}
                            </small>
                          </td>

                          <td>
                            <span
                              className={`severity ${incident.severity?.toLowerCase()}`}
                            >
                              {incident.severity}
                            </span>
                          </td>

                          <td>
                            <span className="status-text">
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

            <section className="panel services-panel" id="services">
              <div className="panel-heading">
                <div>
                  <h3>Service Health</h3>
                  <p>Registered services</p>
                </div>
                <Server size={20} className="panel-icon" />
              </div>

              {loading ? (
                <p className="empty-state">Loading services...</p>
              ) : services.length === 0 ? (
                <p className="empty-state">No services found.</p>
              ) : (
                <div className="service-list">
                  {services.slice(0, 5).map((service) => (
                    <div className="service-row" key={service._id}>
                      <div className="service-name">
                        <span
                          className={`service-dot ${service.status?.toLowerCase()}`}
                        />
                        <div>
                          <strong>{service.name}</strong>
                          <small>{service.status}</small>
                        </div>
                      </div>

                      <span
                        className={`service-status ${service.status?.toLowerCase()}`}
                      >
                        {service.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="service-summary">
                <div>
                  <CheckCircle size={17} />
                  <span>Resolved incidents</span>
                </div>
                <strong>{resolvedIncidents.length}</strong>
              </div>

              <button
                className="text-button"
                onClick={() => navigate("/services")}
              >
                Manage Services <ArrowUpRight size={16} />
              </button>
            </section>
          </div>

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

// Main App
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/incidents"
          element={
            <ProtectedRoute>
              <Incidents />
            </ProtectedRoute>
          }
        />

        <Route
          path="/incidents/:id"
          element={
            <ProtectedRoute>
              <IncidentDetails />
            </ProtectedRoute>
          }
        />

        <Route
          path="/services"
          element={
            <ProtectedRoute>
              <Services />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
