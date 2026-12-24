
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the authentication token to API requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");

  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }

  return config;
});

// Automatically handle invalid or expired authentication tokens.
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    // Do not redirect when login or registration fails.
    const isAuthRequest =
      requestUrl.includes("auth/login/") ||
      requestUrl.includes("auth/register/");

    if (status === 401 && !isAuthRequest) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
