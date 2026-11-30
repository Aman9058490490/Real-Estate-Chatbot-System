import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import apiClient, { toApiError } from "../api/client";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";
import { useAuth } from "../context/AuthContext";

const formatPrice = (price) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price));

export default function MyListingsPage() {
  const { logout } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.toast) {
      setToast({ type: "success", message: location.state.toast });
    }
  }, [location.state]);

  const loadProperties = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await apiClient.get("/properties/mine");
      setProperties(response.data);
    } catch (requestError) {
      const apiError = toApiError(requestError);
      setError(
        apiError.status === 403
          ? "You do not have permission to view these listings."
          : apiError.message,
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  const deleteProperty = async (property) => {
    const confirmed = window.confirm(`Delete "${property.title}"?`);
    if (!confirmed) return;

    try {
      await apiClient.delete(`/properties/${property.id}`);
      setProperties((current) => current.filter((item) => item.id !== property.id));
      setToast({ type: "success", message: "Property deleted successfully." });
    } catch (requestError) {
      const apiError = toApiError(requestError);
      setToast({
        type: "error",
        message:
          apiError.status === 403
            ? "You cannot delete another dealer's property."
            : apiError.message,
      });
    }
  };

  const updateStatus = async (property, status) => {
    try {
      const response = await apiClient.patch(`/properties/${property.id}/status`, { status });
      setProperties((current) =>
        current.map((item) => (item.id === property.id ? response.data : item)),
      );
      setToast({ type: "success", message: `Property marked ${status}.` });
    } catch (requestError) {
      const apiError = toApiError(requestError);
      setToast({
        type: "error",
        message:
          apiError.status === 403
            ? "You cannot update another dealer's property."
            : apiError.message,
      });
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <Toast
        message={toast?.message}
        type={toast?.type}
        onClose={() => setToast(null)}
      />

      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-slate-900">My Listings</h1>
          <button
            type="button"
            onClick={() => logout({ redirect: true })}
            className="rounded border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Logout
          </button>
        </div>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">
            Loading listings...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <p className="mb-4 text-red-700">{error}</p>
            <button
              type="button"
              onClick={loadProperties}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        ) : properties.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <p className="mb-4 text-slate-700">You have no listings yet.</p>
            <Link
              to="/properties/new"
              className="inline-block rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Property
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {properties.map((property) => (
              <article key={property.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{property.title}</h2>
                    <p className="text-sm capitalize text-slate-600">
                      {property.property_type} • {property.listing_type}
                    </p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-medium capitalize ${property.status === "available"
                    ? "bg-green-100 text-green-800"
                    : property.status === "sold"
                      ? "bg-red-100 text-red-800"
                      : "bg-amber-100 text-amber-800"}`}>
                    {property.status}
                  </span>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-2 text-sm text-slate-700">
                  <p>{property.city} / {property.locality}</p>
                  <p>{formatPrice(property.price)}</p>
                  <p>{property.area_sqft} sq ft</p>
                  <p>{property.bedrooms ?? "—"} BHK</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="text-sm text-slate-600" htmlFor={`status-${property.id}`}>
                    Status
                  </label>
                  <select
                    id={`status-${property.id}`}
                    value={property.status}
                    onChange={(event) => updateStatus(property, event.target.value)}
                    className="rounded border border-slate-300 px-2 py-1 text-sm"
                  >
                    <option value="available">Available</option>
                    <option value="sold">Sold</option>
                    <option value="hold">Hold</option>
                  </select>

                  <Link
                    to={`/properties/${property.id}/edit`}
                    className="ml-auto rounded border border-blue-600 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => deleteProperty(property)}
                    className="rounded border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
