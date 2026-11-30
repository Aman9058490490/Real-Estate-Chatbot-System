import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import apiClient, { toApiError } from "../api/client";
import Navbar from "../components/Navbar";
import PropertyForm from "../components/PropertyForm";
import Toast from "../components/Toast";

const createDefaults = {
  title: "",
  property_type: "flat",
  listing_type: "sale",
  price: "",
  negotiable: false,
  area_sqft: "",
  length: "",
  width: "",
  facing: "",
  bedrooms: "",
  bathrooms: "",
  floor: "",
  parking: false,
  furnishing: "unfurnished",
  city: "",
  locality: "",
  full_address: "",
  latitude: "",
  longitude: "",
  description: "",
  amenities: [],
  images: [""],
  status: "available",
  contact_name: "",
  contact_number: "",
};

function normalizeProperty(property) {
  if (!property) return createDefaults;
  return {
    ...createDefaults,
    ...property,
    price: property.price ?? "",
    area_sqft: property.area_sqft ?? "",
    length: property.length ?? "",
    width: property.width ?? "",
    bedrooms: property.bedrooms ?? "",
    bathrooms: property.bathrooms ?? "",
    floor: property.floor ?? "",
    latitude: property.latitude ?? "",
    longitude: property.longitude ?? "",
    facing: property.facing ?? "",
    description: property.description ?? "",
    amenities: Array.isArray(property.amenities) ? property.amenities : [],
    images: Array.isArray(property.images) && property.images.length ? property.images : [""],
  };
}

const allowedUpdateFields = [
  "title", "property_type", "listing_type", "price", "negotiable", "area_sqft",
  "length", "width", "facing", "bedrooms", "bathrooms", "floor", "parking",
  "furnishing", "city", "locality", "full_address", "latitude", "longitude",
  "description", "amenities", "images", "status", "contact_name", "contact_number",
];

export default function PropertyFormPage({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [initialValues, setInitialValues] = useState(mode === "add" ? createDefaults : null);
  const [loading, setLoading] = useState(mode === "edit");
  const [loadError, setLoadError] = useState("");
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [pending, setPending] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (mode !== "edit") return;

    let cancelled = false;

    const loadProperty = async () => {
      setLoading(true);
      setLoadError("");

      try {
        const response = await apiClient.get("/properties/mine");
        const found = response.data.find((property) => String(property.id) === String(id));
        if (!found) {
          if (!cancelled) setLoadError("Property not found");
          return;
        }
        if (!cancelled) setInitialValues(normalizeProperty(found));
      } catch (error) {
        const apiError = toApiError(error);
        if (!cancelled) {
          setLoadError(apiError.status === 403
            ? "You do not have permission to edit this property."
            : apiError.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProperty();
    return () => {
      cancelled = true;
    };
  }, [mode, id]);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timeout);
  }, [toast]);

  const submitProperty = async (values) => {
    setPending(true);
    setServerError("");
    setServerFieldErrors({});

    try {
      if (mode === "edit") {
        const updatePayload = {};
        for (const field of allowedUpdateFields) {
          updatePayload[field] = values[field];
        }
        await apiClient.put(`/properties/${id}`, updatePayload);
      } else {
        await apiClient.post("/properties", values);
      }

      navigate("/listings", {
        replace: true,
        state: {
          toast: mode === "edit" ? "Property updated successfully." : "Property added successfully.",
        },
      });
    } catch (error) {
      const apiError = toApiError(error);
      if (apiError.status === 403) {
        setServerError("You do not have permission to modify this property.");
      } else {
        setServerError(apiError.message);
      }
      setServerFieldErrors(apiError.fieldErrors);
      setToast({ type: "error", message: apiError.status === 403
        ? "You do not have permission to modify this property."
        : apiError.message });
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold text-slate-900">
          {mode === "edit" ? "Edit Property" : "Add Property"}
        </h1>

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600">Loading property...</div>
        ) : loadError ? (
          <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
            <p className="mb-4 text-red-700">{loadError}</p>
            <button type="button" onClick={() => navigate("/listings")} className="rounded bg-blue-600 px-4 py-2 text-sm text-white">
              Back to My Listings
            </button>
          </div>
        ) : (
          <>
            {serverError ? <p className="mb-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p> : null}
            <PropertyForm
              mode={mode}
              initialValues={initialValues}
              pending={pending}
              serverFieldErrors={serverFieldErrors}
              onSubmit={submitProperty}
            />
          </>
        )}
      </main>
    </div>
  );
}
