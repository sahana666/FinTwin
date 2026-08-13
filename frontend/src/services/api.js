import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("fintwin_token");

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const authApi = {
  register: (data) =>
    api.post("/auth/register", data),

  login: (data) =>
    api.post("/auth/login", data),

  getCurrentUser: () =>
    api.get("/auth/me"),
};

export const profileApi = {
  get: () =>
    api.get("/profile"),

  create: (data) =>
    api.post("/profile", data),

  update: (data) =>
    api.put("/profile", data),
};

export const dashboardApi = {
  get: () =>
    api.get("/dashboard"),
};

export const transactionApi = {
  getAll: (params = {}) =>
    api.get("/transactions", { params }),

  create: (data) =>
    api.post("/transactions", data),

  update: (id, data) =>
    api.put(`/transactions/${id}`, data),

  delete: (id) =>
    api.delete(`/transactions/${id}`),
};

export const assetApi = {
  getAll: () =>
    api.get("/assets"),

  create: (data) =>
    api.post("/assets", data),

  update: (id, data) =>
    api.put(`/assets/${id}`, data),

  delete: (id) =>
    api.delete(`/assets/${id}`),
};

export const liabilityApi = {
  getAll: () =>
    api.get("/liabilities"),

  create: (data) =>
    api.post("/liabilities", data),

  update: (id, data) =>
    api.put(`/liabilities/${id}`, data),

  delete: (id) =>
    api.delete(`/liabilities/${id}`),
};

export const goalApi = {
  getAll: () =>
    api.get("/goals"),

  create: (data) =>
    api.post("/goals", data),

  update: (id, data) =>
    api.put(`/goals/${id}`, data),

  delete: (id) =>
    api.delete(`/goals/${id}`),
};

export const scenarioApi = {
  getAll: () =>
    api.get("/scenarios"),

  getById: (id) =>
    api.get(`/scenarios/${id}`),

  simulate: (data) =>
    api.post("/scenarios/simulate", data),

  delete: (id) =>
    api.delete(`/scenarios/${id}`),
};
export const insightsApi = {
  get: () =>
    api.get("/insights"),
};

export const notificationsApi = {
  getAll: () =>
    api.get("/notifications"),

  markRead: (id) =>
    api.patch(
      `/notifications/${id}/read`
    ),

  markAllRead: () =>
    api.patch(
      "/notifications/read-all"
    ),

  delete: (id) =>
    api.delete(
      `/notifications/${id}`
    ),

  deleteAll: () =>
    api.delete(
      "/notifications"
    ),
};

export default api;