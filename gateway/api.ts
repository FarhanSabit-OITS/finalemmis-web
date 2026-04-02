import axios from "axios";

const API_URL = import.meta.env.PROD
  ? import.meta.env.VITE_API_BASE_URL || "/api"
  : "/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach JWT Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("mmis_token");
    console.log(
      "🔐 Request Interceptor - Token from storage:",
      token ? "✅ Found" : "❌ Not found",
    );
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(
        "🔐 Authorization header set:",
        (config.headers.Authorization as string).substring(0, 20) + "...",
      );
    } else {
      console.warn("⚠️ No token in localStorage");
    }
    console.log("📤 Request URL:", config.url);
    console.log("📤 Full URL:", (config.baseURL || "") + (config.url || ""));
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("mmis_token");
      localStorage.removeItem("mmis_user");
      window.location.href = "/";
    }
    return Promise.reject(error);
  },
);
