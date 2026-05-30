import {
  Activity,
  CheckCircle2,
  Clock3,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  ServerCog,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { tasksApi } from "./api";

const emptyForm = {
  title: "",
  owner: "",
  priority: "medium",
  status: "open",
  completed: false,
};

const priorities = ["low", "medium", "high", "critical"];
const statuses = ["open", "in_progress", "blocked", "done"];
const taskFilters = {
  all: {
    label: "All Tasks",
    matches: () => true,
  },
  pending: {
    label: "Pending Tasks",
    matches: (task) => !task.completed,
  },
  completed: {
    label: "Completed Tasks",
    matches: (task) => task.completed,
  },
  highPriority: {
    label: "High Priority Tasks",
    matches: (task) => ["high", "critical"].includes(task.priority) && !task.completed,
  },
};

function humanize(value) {
  return value.replaceAll("_", " ");
}

function priorityTone(priority) {
  if (priority === "critical") return "critical";
  if (priority === "high") return "high";
  if (priority === "low") return "low";
  return "medium";
}

function statusTone(status) {
  if (status === "done") return "done";
  if (status === "blocked") return "blocked";
  if (status === "in_progress") return "progress";
  return "open";
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [serviceState, setServiceState] = useState("Checking");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const metrics = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => !task.completed).length,
      completed: tasks.filter((task) => task.completed).length,
      highPriority: tasks.filter(
        (task) => ["high", "critical"].includes(task.priority) && !task.completed,
      ).length,
    }),
    [tasks],
  );
  const filteredTasks = useMemo(
    () => tasks.filter(taskFilters[activeFilter].matches),
    [activeFilter, tasks],
  );

  async function loadTasks() {
    setLoading(true);
    setError("");
    try {
      const [health, items] = await Promise.all([tasksApi.health(), tasksApi.list()]);
      setTasks(items);
      setServiceState(health.status === "ok" ? "Healthy" : "Degraded");
    } catch (loadError) {
      setServiceState("Offline");
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  function updateField(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value };
      if (field === "completed" && value) {
        next.status = "done";
      }
      if (field === "status") {
        next.completed = value === "done";
      }
      return next;
    });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setError("");
  }

  function startEdit(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      owner: task.owner,
      priority: task.priority,
      status: task.status,
      completed: task.completed,
    });
    setMessage("");
    setError("");
  }

  async function saveTask(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    const payload = {
      title: form.title.trim(),
      owner: form.owner.trim(),
      priority: form.priority,
      status: form.status,
      completed: form.completed,
    };

    if (!payload.title || !payload.owner) {
      setError("Title and owner are required.");
      setSaving(false);
      return;
    }

    try {
      const successMessage = editingId ? "Task updated." : "Task created.";
      if (editingId) {
        await tasksApi.update(editingId, payload);
      } else {
        await tasksApi.create(payload);
      }
      resetForm();
      setMessage(successMessage);
      await loadTasks();
    } catch (saveError) {
      setServiceState("Degraded");
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function completeTask(task) {
    setError("");
    try {
      await tasksApi.update(task.id, { ...task, status: "done", completed: true });
      setMessage("Task marked complete.");
      await loadTasks();
    } catch (completeError) {
      setServiceState("Degraded");
      setError(completeError.message);
    }
  }

  async function deleteTask(taskId) {
    setError("");
    try {
      await tasksApi.remove(taskId);
      if (editingId === taskId) {
        resetForm();
      }
      setMessage("Task deleted.");
      await loadTasks();
    } catch (deleteError) {
      setServiceState("Degraded");
      setError(deleteError.message);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-mark">
            <ServerCog size={24} aria-hidden="true" />
          </span>
          <div>
            <p className="eyebrow">SRE operations queue</p>
            <h1>CloudOps Task Manager</h1>
          </div>
        </div>
        <div className={`service-pill service-${serviceState.toLowerCase()}`}>
          <Activity size={16} aria-hidden="true" />
          <span>{serviceState}</span>
        </div>
      </header>

      <section className="metric-grid" aria-label="Task summary">
        <MetricCard
          active={activeFilter === "all"}
          icon={Activity}
          label="Total tasks"
          onClick={() => setActiveFilter("all")}
          tone="total"
          value={metrics.total}
        />
        <MetricCard
          active={activeFilter === "pending"}
          icon={Clock3}
          label="Pending tasks"
          onClick={() => setActiveFilter("pending")}
          tone="pending"
          value={metrics.pending}
        />
        <MetricCard
          active={activeFilter === "completed"}
          icon={CheckCircle2}
          label="Completed tasks"
          onClick={() => setActiveFilter("completed")}
          tone="completed"
          value={metrics.completed}
        />
        <MetricCard
          active={activeFilter === "highPriority"}
          icon={ShieldAlert}
          label="High priority"
          onClick={() => setActiveFilter("highPriority")}
          tone="priority"
          value={metrics.highPriority}
        />
      </section>

      <section className="workbench">
        <form className="task-form" onSubmit={saveTask}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">Task editor</p>
              <h2>{editingId ? "Update task" : "Create task"}</h2>
            </div>
            {editingId ? (
              <button className="icon-button subtle" type="button" onClick={resetForm} title="Cancel edit">
                <X size={18} aria-hidden="true" />
                <span className="sr-only">Cancel edit</span>
              </button>
            ) : null}
          </div>

          <label>
            <span>Title</span>
            <input
              type="text"
              maxLength="160"
              value={form.title}
              onChange={(event) => updateField("title", event.target.value)}
              placeholder="Rotate database credentials"
              required
            />
          </label>

          <label>
            <span>Owner</span>
            <input
              type="text"
              maxLength="80"
              value={form.owner}
              onChange={(event) => updateField("owner", event.target.value)}
              placeholder="platform"
              required
            />
          </label>

          <div className="form-row">
            <label>
              <span>Priority</span>
              <select value={form.priority} onChange={(event) => updateField("priority", event.target.value)}>
                {priorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {humanize(priority)}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Status</span>
              <select value={form.status} onChange={(event) => updateField("status", event.target.value)}>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {humanize(status)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="checkbox-line">
            <input
              type="checkbox"
              checked={form.completed}
              onChange={(event) => updateField("completed", event.target.checked)}
            />
            <span>Completed</span>
          </label>

          <button className="primary-action" type="submit" disabled={saving}>
            {editingId ? <Save size={18} aria-hidden="true" /> : <Plus size={18} aria-hidden="true" />}
            <span>{saving ? "Saving" : editingId ? "Update task" : "Create task"}</span>
          </button>

          <StatusMessage message={error || message} isError={Boolean(error)} />
        </form>

        <section className="task-panel" aria-label="Tasks">
          <div className="section-heading task-heading">
            <div>
              <p className="eyebrow">Live workload</p>
              <h2>Tasks</h2>
            </div>
            <button className="icon-button" type="button" onClick={loadTasks} title="Refresh tasks">
              <RefreshCw size={18} aria-hidden="true" />
              <span className="sr-only">Refresh tasks</span>
            </button>
          </div>
          <div className="viewing-label">Viewing: {taskFilters[activeFilter].label}</div>

          {loading ? (
            <div className="empty-state">Loading tasks...</div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">No tasks yet.</div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">No tasks match this view.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Owner</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Completed</th>
                    <th aria-label="Actions"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task.id}>
                      <td className="task-title">{task.title}</td>
                      <td>{task.owner}</td>
                      <td>
                        <span className={`badge badge-${priorityTone(task.priority)}`}>
                          {humanize(task.priority)}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${statusTone(task.status)}`}>
                          {humanize(task.status)}
                        </span>
                      </td>
                      <td>{task.completed ? "Yes" : "No"}</td>
                      <td>
                        <div className="actions">
                          <button className="icon-button" type="button" onClick={() => startEdit(task)} title="Edit task">
                            <Pencil size={17} aria-hidden="true" />
                            <span className="sr-only">Edit task</span>
                          </button>
                          <button
                            className="icon-button success"
                            type="button"
                            onClick={() => completeTask(task)}
                            disabled={task.completed}
                            title="Mark complete"
                          >
                            <CheckCircle2 size={17} aria-hidden="true" />
                            <span className="sr-only">Mark complete</span>
                          </button>
                          <button
                            className="icon-button danger"
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            title="Delete task"
                          >
                            <Trash2 size={17} aria-hidden="true" />
                            <span className="sr-only">Delete task</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
      <footer className="app-footer">Developed by JACOMA &middot; Ignacio Cáceres</footer>
    </main>
  );
}

function MetricCard({ active, icon: Icon, label, onClick, value, tone }) {
  return (
    <button
      className={`metric-card metric-${tone} ${active ? "is-active" : ""}`}
      type="button"
      onClick={onClick}
      aria-pressed={active}
    >
      <div className="metric-icon">
        <Icon size={20} aria-hidden="true" />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
    </button>
  );
}

function StatusMessage({ message, isError }) {
  return (
    <p className={`form-message ${isError ? "is-error" : ""}`} aria-live="polite">
      {message}
    </p>
  );
}

export default App;
