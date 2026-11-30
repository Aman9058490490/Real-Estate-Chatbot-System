import axios from "axios";

import { clearStoredToken, getStoredToken } from "../utils/authStorage";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!apiBaseUrl) {
  throw new Error("VITE_API_BASE_URL is missing. Set it in frontend/.env");
}

const apiClient = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function parseFastApiDetail(detail) {
  if (Array.isArray(detail)) {
    const fieldErrors = {};
    for (const item of detail) {
      const loc = Array.isArray(item.loc) ? item.loc.slice(1).join(".") : "form";
      const field = loc || "form";
      fieldErrors[field] = item.msg || "Invalid value";
    }
    return {
      message: "Please correct the highlighted fields.",
      fieldErrors,
    };
  }

  if (typeof detail === "string") {
    return { message: detail, fieldErrors: {} };
  }

  return { message: "Something went wrong. Please try again.", fieldErrors: {} };
}

export function toApiError(error) {
  const status = error?.response?.status;
  const detail = error?.response?.data?.detail;
  const parsed = parseFastApiDetail(detail);

  return {
    status,
    message: parsed.message,
    fieldErrors: parsed.fieldErrors,
  };
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      clearStoredToken();
      if (typeof unauthorizedHandler === "function") {
        unauthorizedHandler("Your session expired. Please log in again.");
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
