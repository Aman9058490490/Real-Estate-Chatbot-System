import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import PropertyForm from "../components/PropertyForm";

const existingProperty = {
  title: "Existing Villa in Agra",
  property_type: "villa",
  listing_type: "sale",
  price: 8500000,
  negotiable: true,
  area_sqft: 2200,
  length: 55,
  width: 40,
  facing: "north",
  bedrooms: 3,
  bathrooms: 3,
  floor: 1,
  parking: true,
  furnishing: "furnished",
  city: "Agra",
  locality: "Tajganj",
  full_address: "Tajganj, Agra",
  latitude: 27.1767,
  longitude: 78.0081,
  description: "Existing description",
  amenities: ["Park", "Security"],
  images: ["https://example.com/existing.jpg"],
  status: "available",
  contact_name: "Existing Dealer",
  contact_number: "9876501234",
};

describe("PropertyForm edit pre-fill", () => {
  it("renders existing property values", () => {
    render(
      <PropertyForm
        mode="edit"
        initialValues={existingProperty}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByDisplayValue("Existing Villa in Agra")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Tajganj")).toBeInTheDocument();
    expect(screen.getByDisplayValue("9876501234")).toBeInTheDocument();
    expect(screen.getByDisplayValue("https://example.com/existing.jpg")).toBeInTheDocument();
  });

  it("never exposes id or dealer_id fields in the form", () => {
    render(
      <PropertyForm
        mode="edit"
        initialValues={{ ...existingProperty, id: 44, dealer_id: 7 }}
        onSubmit={vi.fn()}
      />,
    );

    expect(document.querySelector('[name="id"]')).not.toBeInTheDocument();
    expect(document.querySelector('[name="dealer_id"]')).not.toBeInTheDocument();
  });
});
