import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { AuthContext } from "../context/AuthContext";
import ProtectedRoute from "../routes/ProtectedRoute";

vi.mock("../utils/authStorage", () => ({
  getStoredToken: vi.fn(() => null),
  clearStoredToken: vi.fn(),
  setStoredToken: vi.fn(),
  setFlashMessage: vi.fn(),
  consumeFlashMessage: vi.fn(() => null),
}));

describe("ProtectedRoute", () => {
  it("redirects unauthenticated users to login", () => {
    render(
      <MemoryRouter initialEntries={["/listings"]}>
        <AuthContext.Provider value={{ isAuthenticated: false }}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/listings" element={<div>Listings</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Login Page")).toBeInTheDocument();
  });

  it("allows authenticated users through", () => {
    render(
      <MemoryRouter initialEntries={["/listings"]}>
        <AuthContext.Provider value={{ isAuthenticated: true }}>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route path="/listings" element={<div>Listings</div>} />
            </Route>
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(screen.getByText("Listings")).toBeInTheDocument();
  });
});
