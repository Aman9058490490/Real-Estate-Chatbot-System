import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  furnishingOptions,
  listingTypeOptions,
  propertySchema,
  propertyTypeOptions,
  statusOptions,
} from "../utils/propertySchema";

const inputClass = "w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500";

function Field({ label, error, children, required = false }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">
        {label}{required ? <span className="text-red-600"> *</span> : null}
      </label>
      {children}
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

export default function PropertyForm({ initialValues, mode, onSubmit, pending = false, serverFieldErrors = {} }) {
  const [amenityText, setAmenityText] = useState("");
  const [amenities, setAmenities] = useState(initialValues?.amenities || []);
  const [images, setImages] = useState(initialValues?.images?.length ? initialValues.images : [""]);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(propertySchema),
    defaultValues: initialValues,
  });

  useEffect(() => {
    if (!initialValues) return;
    reset(initialValues);
    setAmenities(initialValues.amenities || []);
    setImages(initialValues.images?.length ? initialValues.images : [""]);
  }, [initialValues, reset]);

  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    setValue("amenities", amenities, { shouldDirty: true });
  }, [amenities, setValue]);

  useEffect(() => {
    setValue("images", images.filter((url) => url.trim()), { shouldDirty: true });
  }, [images, setValue]);

  const addAmenity = () => {
    const value = amenityText.trim();
    if (value && !amenities.includes(value)) {
      setAmenities((current) => [...current, value]);
      setAmenityText("");
    }
  };

  const removeAmenity = (value) => {
    setAmenities((current) => current.filter((item) => item !== value));
  };

  const submit = (values) => {
    const cleaned = {
      ...values,
      facing: values.facing || null,
      length: values.length ?? null,
      width: values.width ?? null,
      bedrooms: values.bedrooms ?? null,
      bathrooms: values.bathrooms ?? null,
      floor: values.floor ?? null,
      latitude: values.latitude ?? null,
      longitude: values.longitude ?? null,
      description: values.description || null,
      amenities,
      images: images.filter((url) => url.trim()),
    };

    onSubmit(cleaned);
  };

  const fieldError = (name) => errors[name]?.message || serverFieldErrors[name];

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Basic details</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Title" required error={fieldError("title")}>
            <input type="text" {...register("title")} className={inputClass} />
          </Field>

          <Field label="Property type" required error={fieldError("property_type")}>
            <select {...register("property_type")} className={inputClass}>
              <option value="">Select type</option>
              {propertyTypeOptions.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </Field>

          <Field label="Listing type" required error={fieldError("listing_type")}>
            <select {...register("listing_type")} className={inputClass}>
              <option value="">Select listing type</option>
              {listingTypeOptions.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </Field>

          <Field label="Price" required error={fieldError("price")}>
            <input type="number" step="1" min="0" {...register("price")} className={inputClass} />
          </Field>

          <Field label="Area (sq ft)" required error={fieldError("area_sqft")}>
            <input type="number" step="1" min="0" {...register("area_sqft")} className={inputClass} />
          </Field>

          <Field label="Furnishing" required error={fieldError("furnishing")}>
            <select {...register("furnishing")} className={inputClass}>
              <option value="">Select furnishing</option>
              {furnishingOptions.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </Field>

          <Field label="Status" required error={fieldError("status")}>
            <select {...register("status")} className={inputClass}>
              {statusOptions.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          </Field>

          <Field label="Facing" error={fieldError("facing")}>
            <input type="text" {...register("facing")} className={inputClass} placeholder="east / west / north / south" />
          </Field>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" {...register("negotiable")} /> Negotiable
          </label>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" {...register("parking")} /> Parking available
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Dimensions and rooms</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Length" error={fieldError("length")}><input type="number" step="0.01" {...register("length")} className={inputClass} /></Field>
          <Field label="Width" error={fieldError("width")}><input type="number" step="0.01" {...register("width")} className={inputClass} /></Field>
          <Field label="Floor" error={fieldError("floor")}><input type="number" step="1" min="0" {...register("floor")} className={inputClass} /></Field>
          <Field label="Bedrooms" error={fieldError("bedrooms")}><input type="number" step="1" min="0" {...register("bedrooms")} className={inputClass} /></Field>
          <Field label="Bathrooms" error={fieldError("bathrooms")}><input type="number" step="1" min="0" {...register("bathrooms")} className={inputClass} /></Field>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Location</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="City" required error={fieldError("city")}><input type="text" {...register("city")} className={inputClass} /></Field>
          <Field label="Locality" required error={fieldError("locality")}><input type="text" {...register("locality")} className={inputClass} /></Field>
          <Field label="Latitude" error={fieldError("latitude")}><input type="number" step="0.000001" {...register("latitude")} className={inputClass} /></Field>
          <Field label="Longitude" error={fieldError("longitude")}><input type="number" step="0.000001" {...register("longitude")} className={inputClass} /></Field>
          <div className="md:col-span-2">
            <Field label="Full address" required error={fieldError("full_address")}><textarea rows="3" {...register("full_address")} className={inputClass} /></Field>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Description, amenities and images</h2>
        <div className="space-y-4">
          <Field label="Description" error={fieldError("description")}><textarea rows="4" {...register("description")} className={inputClass} /></Field>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Amenities</label>
            <div className="flex gap-2">
              <input value={amenityText} onChange={(event) => setAmenityText(event.target.value)} onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventEventDefault?.();
                  event.preventDefault();
                  addAmenity();
                }
              }} className={inputClass} placeholder="Type amenity and press Add" />
              <button type="button" onClick={addAmenity} className="rounded border border-slate-300 px-3 text-sm">Add</button>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {amenities.map((item) => (
                <span key={item} className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                  {item} <button type="button" onClick={() => removeAmenity(item)} className="ml-1 text-red-600" aria-label={`Remove ${item}`}>×</button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Image URLs</label>
            <div className="space-y-2">
              {images.map((url, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="url"
                    value={url}
                    onChange={(event) => setImages((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))}
                    className={inputClass}
                    placeholder="https://example.com/property.jpg"
                  />
                  {images.length > 1 ? (
                    <button type="button" onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="rounded border border-red-300 px-3 text-red-700">Remove</button>
                  ) : null}
                </div>
              ))}
            </div>
            <button type="button" onClick={() => setImages((current) => [...current, ""])} className="mt-2 rounded border border-slate-300 px-3 py-1.5 text-sm">Add image URL</button>
            {fieldError("images") ? <p className="mt-1 text-sm text-red-600">{fieldError("images")}</p> : null}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">Contact</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Contact name" required error={fieldError("contact_name")}><input type="text" {...register("contact_name")} className={inputClass} /></Field>
          <Field label="Contact number" required error={fieldError("contact_number")}><input type="tel" inputMode="numeric" {...register("contact_number")} className={inputClass} /></Field>
        </div>
      </section>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
      >
        {pending ? "Saving..." : mode === "edit" ? "Save Changes" : "Add Property"}
      </button>
    </form>
  );
}
