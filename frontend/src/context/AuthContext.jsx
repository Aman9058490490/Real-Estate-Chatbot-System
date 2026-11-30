import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import apiClient, { setUnauthorizedHandler, toApiError } from "../api/client";
import { clearStoredToken, getStoredToken, setFlashMessage, setStoredToken } from "../utils/authStorage";
import { isExpired, parseJwtExp } from "../utils/jwt";

const AuthContext = createContext(null);
export { AuthContext };

function normalizeAuthError(error) {
  return toApiError(error).message;
}

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const [token, setToken] = useState(() => {
    const stored = getStoredToken();
    if (!stored || isExpired(stored)) {
      clearStoredToken();
      return null;
    }
    return stored;
  });

  const clearLogoutTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const logout = ({ redirect = true, message = null } = {}) => {
    clearLogoutTimer();
    clearStoredToken();
    setToken(null);

    if (message) {
      setFlashMessage(message);
    }

    if (redirect) {
      navigate("/login", { replace: true });
    }
  };

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      logout({ redirect: true, message });
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    clearLogoutTimer();
    if (!token) return;

    const exp = parseJwtExp(token);
    if (!exp) {
      logout({ redirect: true, message: "Your session expired. Please log in again." });
      return;
    }

    const timeoutMs = exp * 1000 - Date.now();
    if (timeoutMs <= 0) {
      logout({ redirect: true, message: "Your session expired. Please log in again." });
      return;
    }

    timerRef.current = setTimeout(() => {
      logout({ redirect: true, message: "Your session expired. Please log in again." });
    }, timeoutMs);

    return clearLogoutTimer;
  }, [token]);

  const login = async (payload) => {
    try {
      const response = await apiClient.post("/auth/login", payload);
      const nextToken = response.data.access_token;
      setStoredToken(nextToken);
      setToken(nextToken);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: normalizeAuthError(error), error: toApiError(error) };
    }
  };

  const register = async (payload) => {
    try {
      const response = await apiClient.post("/auth/register", payload);
      const nextToken = response.data.access_token;
      setStoredToken(nextToken);
      setToken(nextToken);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: normalizeAuthError(error), error: toApiError(error) };
    }
  };

  const value = useMemo(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
