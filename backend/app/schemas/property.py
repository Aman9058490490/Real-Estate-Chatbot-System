from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.property import FurnishingType, ListingType, PropertyStatus, PropertyType


class PropertyBase(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=3, max_length=200)
    property_type: PropertyType
    listing_type: ListingType
    price: float = Field(gt=0)
    negotiable: bool = False

    area_sqft: float = Field(gt=0)
    length: float | None = None
    width: float | None = None
    facing: str | None = Field(default=None, max_length=30)

    bedrooms: int | None = Field(default=None, ge=0)
    bathrooms: int | None = Field(default=None, ge=0)
    floor: int | None = Field(default=None, ge=0)
    parking: bool = False
    furnishing: FurnishingType

    city: str = Field(min_length=2, max_length=80)
    locality: str = Field(min_length=2, max_length=120)
    full_address: str = Field(min_length=5, max_length=300)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

    description: str | None = None
    amenities: list[str] = Field(default_factory=list)
    images: list[str] = Field(default_factory=list)

    status: PropertyStatus = PropertyStatus.available
    contact_name: str = Field(min_length=2, max_length=120)
    contact_number: str = Field(pattern=r"^[6-9]\d{9}$")


class PropertyCreate(PropertyBase):
    pass


class PropertyUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = Field(default=None, min_length=3, max_length=200)
    property_type: PropertyType | None = None
    listing_type: ListingType | None = None
    price: float | None = Field(default=None, gt=0)
    negotiable: bool | None = None

    area_sqft: float | None = Field(default=None, gt=0)
    length: float | None = None
    width: float | None = None
    facing: str | None = Field(default=None, max_length=30)

    bedrooms: int | None = Field(default=None, ge=0)
    bathrooms: int | None = Field(default=None, ge=0)
    floor: int | None = Field(default=None, ge=0)
    parking: bool | None = None
    furnishing: FurnishingType | None = None

    city: str | None = Field(default=None, min_length=2, max_length=80)
    locality: str | None = Field(default=None, min_length=2, max_length=120)
    full_address: str | None = Field(default=None, min_length=5, max_length=300)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)

    description: str | None = None
    amenities: list[str] | None = None
    images: list[str] | None = None

    status: PropertyStatus | None = None
    contact_name: str | None = Field(default=None, min_length=2, max_length=120)
    contact_number: str | None = Field(default=None, pattern=r"^[6-9]\d{9}$")


class PropertyStatusUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: PropertyStatus


class PropertyResponse(PropertyBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    dealer_id: int
    created_at: datetime
    updated_at: datetime
