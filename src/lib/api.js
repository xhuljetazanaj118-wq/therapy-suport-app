const API_BASE = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "therapy_token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { error: data.error || "errors.serverError" };
  }
  return data;
}

export const api = {
  register: (body) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: () => request("/auth/me"),

  forgotPassword: (email) =>
    request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),

  resetPassword: (body) =>
    request("/auth/reset-password", { method: "POST", body: JSON.stringify(body) }),

  getTherapists: () => request("/therapists"),

  getMyPatients: () => request("/patients/mine"),

  registerPatient: (body) =>
    request("/patients", { method: "POST", body: JSON.stringify(body) }),

  getMyData: () => request("/data/me/all"),

  getUserData: (userId) => request(`/data/${userId}`),

  addMood: (body) =>
    request("/data/moods", { method: "POST", body: JSON.stringify(body) }),

  addJournal: (body) =>
    request("/data/journals", { method: "POST", body: JSON.stringify(body) }),

  updateJournal: (id, body) =>
    request(`/data/journals/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  deleteJournal: (id) =>
    request(`/data/journals/${id}`, { method: "DELETE" }),

  addHabit: (body) =>
    request("/data/habits", { method: "POST", body: JSON.stringify(body) }),

  toggleHabit: (id) =>
    request(`/data/habits/${id}/toggle`, { method: "PATCH" }),

  deleteHabit: (id) =>
    request(`/data/habits/${id}`, { method: "DELETE" }),

  getConversations: () => request("/conversations"),

  sendMessage: (body) =>
    request("/conversations/messages", { method: "POST", body: JSON.stringify(body) }),

  getPatientRecords: (patientId) => request(`/patients/${patientId}/records`),

  addPatientRecord: (patientId, body) =>
    request(`/patients/${patientId}/records`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
