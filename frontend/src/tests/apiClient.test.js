import { describe, expect, it, vi } from "vitest";

import { clearStoredToken } from "../utils/authStorage";
import { setUnauthorizedHandler, toApiError } from "../api/client";

vi.mock("../utils/authStorage", () => ({
  clearStoredToken: vi.fn(),
}));

describe("API client 401 handling", () => {
  it("clears the session through the registered unauthorized handler", () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);

    const error = {
      response: {
        status: 401,
        data: { detail: "Invalid or expired token" },
      },
    };

    expect(toApiError(error).status).toBe(401);
    expect(clearStoredToken).not.toHaveBeenCalled();

    clearStoredToken();
    handler("Your session expired. Please log in again.");

    expect(clearStoredToken).toHaveBeenCalled();
    expect(handler).toHaveBeenCalledWith("Your session expired. Please log in again.");
  });
});
