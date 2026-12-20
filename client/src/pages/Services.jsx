
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Server,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Activity,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import api from "../services/api";

function Services() {
  const navigate = useNavigate();

  // Logged-in user and role
  const storedUser = localStorage.getItem("user");
  let user = null;

  try {
    user = storedUser ? JSON.parse(storedUser) : null;
  } catch {
    user = null;
  }

  const isAdmin = user?.role === "admin";

  const [services, setServices] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "Operational",
  });

  // Fetch services
  const fetchServices = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/services");
      const data = response.data.data;

      setServices(
        Array.isArray(data) ? data : data?.services || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load services."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  // Open create form
  const openCreateForm = () => {
    if (!isAdmin) return;

    setEditingService(null);
    setForm({
      name: "",
      description: "",
      status: "Operational",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Open edit form
  const openEditForm = (service) => {
    if (!isAdmin) return;

    setEditingService(service);
    setForm({
      name: service.name || "",
      description: service.description || "",
      status: service.status || "Operational",
    });

    setShowForm(true);
    setError("");
    setSuccess("");
  };

  // Create or update service
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAdmin) {
      setError("Only admins can manage services.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingService) {
        await api.put(`/services/${editingService._id}`, {
          name: form.name.trim(),
          description: form.description.trim(),
        });

        if (form.status !== editingService.status) {
          await api.patch(
            `/services/${editingService._id}/status`,
            { status: form.status }
          );
        }

        setSuccess("Service updated successfully.");
      } else {
        await api.post("/services", {
          name: form.name.trim(),
          description: form.description.trim(),
        });

        setSuccess("Service created successfully.");
      }

      setShowForm(false);
      await fetchServices();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save service."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete service
  const deleteService = async (service) => {
    if (!isAdmin) {
      setError("Only admins can delete services.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/services/${service._id}`);

      setSuccess("Service deleted successfully.");
      await fetchServices();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete service. Check whether incidents are linked to it."
      );
    }
  };

  // Search and status filtering
  const filteredServices = services.filter((service) => {
    const matchesSearch =
      service.name?.toLowerCase().includes(search.toLowerCase()) ||
      service.description?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || service.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Summary counts
  const operational = services.filter(
    (service) => service.status === "Operational"
  ).length;

  const degraded = services.filter(
    (service) => service.status === "Degraded"
  ).length;

  const down = services.filter(
    (service) => service.status === "Down"
  ).length;

  return (
    <div className="services-page">
      {/* Header */}
      <header className="services-header">
        <div>
          <button
            className="service-back-button"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={17} /> Dashboard
          </button>

          <h1>Service Management</h1>
          <p>
            Monitor and manage your registered infrastructure services.
          </p>
        </div>

        <div className="services-header-actions">
          <button
            className="incident-refresh"
            onClick={fetchServices}
          >
            <RefreshCw size={17} /> Refresh
          </button>

          {isAdmin && (
            <button
              className="primary-button"
              onClick={openCreateForm}
            >
              <Plus size={18} /> Add Service
            </button>
          )}
        </div>
      </header>

      {/* Messages */}
      {error && <div className="dashboard-error">{error}</div>}
      {success && <div className="services-success">{success}</div>}

      {/* Summary cards */}
      <section className="services-summary">
        <div className="service-stat-card">
          <div className="service-stat-icon purple">
            <Server size={21} />
          </div>
          <span>Total Services</span>
          <strong>{services.length}</strong>
          <small>Registered services</small>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon green">
            <CheckCircle size={21} />
          </div>
          <span>Operational</span>
          <strong>{operational}</strong>
          <small>Running normally</small>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon orange">
            <Activity size={21} />
          </div>
          <span>Degraded</span>
          <strong>{degraded}</strong>
          <small>Performance issues</small>
        </div>

        <div className="service-stat-card">
          <div className="service-stat-icon red">
            <AlertTriangle size={21} />
          </div>
          <span>Down</span>
          <strong>{down}</strong>
          <small>Unavailable services</small>
        </div>
      </section>

      {/* Services table */}
      <section className="services-table-panel">
        <div className="services-toolbar">
          <div>
            <h2>Registered Services</h2>
            <p>{filteredServices.length} services found</p>
          </div>

          <div className="services-filters">
            <div className="incident-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search services..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Operational">Operational</option>
              <option value="Degraded">Degraded</option>
              <option value="Down">Down</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="empty-state">Loading services...</p>
        ) : filteredServices.length === 0 ? (
          <div className="empty-incidents">
            <Server size={35} />
            <h3>No services found</h3>
            <p>Add a service or change your search filters.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>SERVICE</th>
                  <th>DESCRIPTION</th>
                  <th>STATUS</th>
                  <th>CREATED</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredServices.map((service) => (
                  <tr key={service._id}>
                    <td>
                      <div className="service-table-name">
                        <Server size={18} />
                        <strong>{service.name}</strong>
                      </div>
                    </td>

                    <td>{service.description || "—"}</td>

                    <td>
                      <span
                        className={`service-status ${service.status?.toLowerCase()}`}
                      >
                        {service.status}
                      </span>
                    </td>

                    <td>
                      {service.createdAt
                        ? new Date(
                            service.createdAt
                          ).toLocaleDateString()
                        : "—"}
                    </td>

                    <td>
                      {isAdmin ? (
                        <div className="service-actions">
                          <button
                            className="service-action edit"
                            title="Edit service"
                            onClick={() => openEditForm(service)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="service-action delete"
                            title="Delete service"
                            onClick={() => deleteService(service)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ) : (
                        <span>—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create / Edit Modal */}
      {showForm && isAdmin && (
        <div className="service-modal-overlay">
          <div className="service-modal">
            <div className="service-modal-header">
              <div>
                <h2>
                  {editingService ? "Edit Service" : "Add New Service"}
                </h2>
                <p>Enter the service information below.</p>
              </div>

              <button
                type="button"
                className="service-close"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Service Name</label>

              <input
                type="text"
                placeholder="Enter service name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                required
                maxLength={100}
              />

              <label>Description</label>

              <textarea
                placeholder="Describe the service..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                maxLength={500}
                rows={4}
              />

              {editingService && (
                <>
                  <label>Service Status</label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                  >
                    <option value="Operational">Operational</option>
                    <option value="Degraded">Degraded</option>
                    <option value="Down">Down</option>
                  </select>
                </>
              )}

              <div className="service-modal-actions">
                <button
                  type="button"
                  className="service-cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="service-submit-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingService
                    ? "Save Changes"
                    : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Services;
