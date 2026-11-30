import { z } from "zod";

export const propertyTypeOptions = ["flat", "plot", "house", "shop", "villa"];
export const listingTypeOptions = ["sale", "rent"];
export const furnishingOptions = ["unfurnished", "semi", "furnished"];
export const statusOptions = ["available", "sold", "hold"];

const emptyToOptionalNumber = (value) => {
  if (value === "" || value === null || value === undefined) return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? value : parsed;
};

const optionalNumber = z.preprocess(emptyToOptionalNumber, z.number().optional());

export const propertySchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(200),
  property_type: z.enum(propertyTypeOptions),
  listing_type: z.enum(listingTypeOptions),
  price: z.preprocess(emptyToOptionalNumber, z.number({ error: "Price is required" }).gt(0, "Price must be greater than 0")),
  negotiable: z.boolean(),
  area_sqft: z.preprocess(emptyToOptionalNumber, z.number({ error: "Area is required" }).gt(0, "Area must be greater than 0")),
  length: optionalNumber,
  width: optionalNumber,
  facing: z.string().trim().max(30).optional().or(z.literal("")),
  bedrooms: optionalNumber,
  bathrooms: optionalNumber,
  floor: optionalNumber,
  parking: z.boolean(),
  furnishing: z.enum(furnishingOptions),
  city: z.string().trim().min(2, "City must be at least 2 characters").max(80),
  locality: z.string().trim().min(2, "Locality must be at least 2 characters").max(120),
  full_address: z.string().trim().min(5, "Full address must be at least 5 characters").max(300),
  latitude: z.preprocess(
    emptyToOptionalNumber,
    z.number().gte(-90, "Latitude must be between -90 and 90").lte(90, "Latitude must be between -90 and 90").optional(),
  ),
  longitude: z.preprocess(
    emptyToOptionalNumber,
    z.number().gte(-180, "Longitude must be between -180 and 180").lte(180, "Longitude must be between -180 and 180").optional(),
  ),
  description: z.string().optional().or(z.literal("")),
  amenities: z.array(z.string()),
  images: z.array(z.string().url("Enter a valid http/https image URL").refine(
    (value) => /^https?:\/\//i.test(value),
    "Image URL must start with http or https",
  )),
  status: z.enum(statusOptions),
  contact_name: z.string().trim().min(2, "Contact name must be at least 2 characters").max(120),
  contact_number: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
});
