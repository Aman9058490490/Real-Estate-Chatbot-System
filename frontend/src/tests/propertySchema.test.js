import { describe, expect, it } from "vitest";

import { propertySchema } from "../utils/propertySchema";

function validProperty() {
  return {
    title: "2 BHK Flat in Dwarka",
    property_type: "flat",
    listing_type: "sale",
    price: 4500000,
    negotiable: true,
    area_sqft: 1100,
    length: 40,
    width: 28,
    facing: "east",
    bedrooms: 2,
    bathrooms: 2,
    floor: 3,
    parking: true,
    furnishing: "semi",
    city: "Delhi",
    locality: "Dwarka",
    full_address: "Sector 10, Dwarka, Delhi",
    latitude: 28.582,
    longitude: 77.05,
    description: "Near metro",
    amenities: ["Lift"],
    images: ["https://example.com/property.jpg"],
    status: "available",
    contact_name: "Dealer Contact",
    contact_number: "9876501234",
  };
}

describe("propertySchema", () => {
  it("accepts a valid property", () => {
    expect(propertySchema.safeParse(validProperty()).success).toBe(true);
  });

  it("rejects invalid Indian phone numbers", () => {
    const result = propertySchema.safeParse({ ...validProperty(), contact_number: "1234500000" });
    expect(result.success).toBe(false);
  });

  it("rejects zero or negative price", () => {
    expect(propertySchema.safeParse({ ...validProperty(), price: 0 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...validProperty(), price: -1 }).success).toBe(false);
  });

  it("rejects zero or negative area", () => {
    expect(propertySchema.safeParse({ ...validProperty(), area_sqft: 0 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...validProperty(), area_sqft: -10 }).success).toBe(false);
  });

  it("rejects latitude and longitude outside backend ranges", () => {
    expect(propertySchema.safeParse({ ...validProperty(), latitude: 91 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...validProperty(), latitude: -91 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...validProperty(), longitude: 181 }).success).toBe(false);
    expect(propertySchema.safeParse({ ...validProperty(), longitude: -181 }).success).toBe(false);
  });
});
