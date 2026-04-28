import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || "http://localhost:8000",
  timeout: 60000,
});

api.interceptors.request.use(async (config) => {
  try {
    const { auth } = await import("./firebase");
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (_) {}
  return config;
});

export const analyzeBias = (text) =>
  api.post("/api/bias/analyze", { text }).then((r) => r.data);

export const getBiasHistory = (limit = 20) =>
  api.get(`/api/bias/history?limit=${limit}`).then((r) => r.data);

export const analyzeDebate = (position_a, position_b) =>
  api.post("/api/debate/analyze", { position_a, position_b }).then((r) => r.data);

export const recommendPolicy = (bias_summary, bias_type) =>
  api.post("/api/policy/recommend", { bias_summary, bias_type }).then((r) => r.data);

export const uploadAuditLog = (formData) =>
  api.post("/api/audit/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);

export default api;
