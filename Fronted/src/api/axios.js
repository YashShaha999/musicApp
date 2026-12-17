import axios from "axios";

const DEFAULT_PROD_API = "https://musicapp-zy6y.onrender.com/api";

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "/api" : DEFAULT_PROD_API),
  withCredentials: true,
});

API.interceptors.request.use((config) => {
  const url = config.url || "";
  const isAuthAttempt =
    url.startsWith("/auth/login") || url.startsWith("/auth/register");
  if (!isAuthAttempt) {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthAttempt =
      url.startsWith("/auth/login") || url.startsWith("/auth/register");
    if (error.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  },
);

export default API;
