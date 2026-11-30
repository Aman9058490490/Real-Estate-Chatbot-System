import { Link, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { logout } = useAuth();
  const location = useLocation();

  return (
    <nav className="bg-slate-900 text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/listings" className="text-lg font-semibold">
          KLwin Dealer Portal
        </Link>

        <div className="flex items-center gap-3">
          {location.pathname !== "/properties/new" ? (
            <Link
              to="/properties/new"
              className="rounded bg-blue-600 px-3 py-2 text-sm font-medium hover:bg-blue-700"
            >
              Add Property
            </Link>
          ) : null}
          <button
            type="button"
            onClick={() => logout({ redirect: true })}
            className="rounded border border-slate-600 px-3 py-2 text-sm hover:bg-slate-800"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
