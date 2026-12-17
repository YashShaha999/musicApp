import axios from "axios";

const API = axios.create({
  baseURL: "/api",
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

export default API;
