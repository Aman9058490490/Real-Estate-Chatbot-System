from datetime import datetime
from enum import Enum
from typing import Any

from sqlalchemy import Boolean, DateTime, Enum as SqlEnum, Float, ForeignKey, Index, Integer, JSON, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class PropertyType(str, Enum):
    flat = "flat"
    plot = "plot"
    house = "house"
    shop = "shop"
    villa = "villa"


class ListingType(str, Enum):
    sale = "sale"
    rent = "rent"


class FurnishingType(str, Enum):
    unfurnished = "unfurnished"
    semi = "semi"
    furnished = "furnished"


class PropertyStatus(str, Enum):
    available = "available"
    sold = "sold"
    hold = "hold"


class Property(Base):
    __tablename__ = "properties"
    __table_args__ = (
        Index("ix_properties_city", "city"),
        Index("ix_properties_locality", "locality"),
        Index("ix_properties_property_type", "property_type"),
        Index("ix_properties_listing_type", "listing_type"),
        Index("ix_properties_price", "price"),
        Index("ix_properties_status", "status"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    dealer_id: Mapped[int] = mapped_column(ForeignKey("dealers.id", ondelete="CASCADE"), nullable=False)

    title: Mapped[str] = mapped_column(String(200), nullable=False)
    property_type: Mapped[PropertyType] = mapped_column(SqlEnum(PropertyType), nullable=False)
    listing_type: Mapped[ListingType] = mapped_column(SqlEnum(ListingType), nullable=False)
    price: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    negotiable: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    area_sqft: Mapped[float] = mapped_column(Float, nullable=False)
    length: Mapped[float | None] = mapped_column(Float, nullable=True)
    width: Mapped[float | None] = mapped_column(Float, nullable=True)
    facing: Mapped[str | None] = mapped_column(String(30), nullable=True)

    bedrooms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    bathrooms: Mapped[int | None] = mapped_column(Integer, nullable=True)
    floor: Mapped[int | None] = mapped_column(Integer, nullable=True)
    parking: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    furnishing: Mapped[FurnishingType] = mapped_column(SqlEnum(FurnishingType), nullable=False)

    city: Mapped[str] = mapped_column(String(80), nullable=False)
    locality: Mapped[str] = mapped_column(String(120), nullable=False)
    full_address: Mapped[str] = mapped_column(String(300), nullable=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)

    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    amenities: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    images: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)

    status: Mapped[PropertyStatus] = mapped_column(SqlEnum(PropertyStatus), default=PropertyStatus.available, nullable=False)
    contact_name: Mapped[str] = mapped_column(String(120), nullable=False)
    contact_number: Mapped[str] = mapped_column(String(15), nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

    dealer = relationship("Dealer", back_populates="properties")
