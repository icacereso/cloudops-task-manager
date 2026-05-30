const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

function apiUrl(path) {
  return `${API_BASE_URL}${path}`;
}

function getErrorMessage(payload, fallback) {
  if (!payload) return fallback;
  if (typeof payload.detail === "string") return payload.detail;
  if (Array.isArray(payload.detail)) {
    return payload.detail.map((item) => item.msg || item.type || fallback).join(", ");
  }
  return fallback;
}

async function request(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      // Keep the status-based fallback when the API does not return JSON.
    }
    throw new Error(getErrorMessage(payload, `Request failed with ${response.status}`));
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const tasksApi = {
  health: () => request("/health"),
  list: () => request("/tasks"),
  create: (task) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify(task),
    }),
  update: (taskId, task) =>
    request(`/tasks/${taskId}`, {
      method: "PUT",
      body: JSON.stringify(task),
    }),
  remove: (taskId) =>
    request(`/tasks/${taskId}`, {
      method: "DELETE",
    }),
};
