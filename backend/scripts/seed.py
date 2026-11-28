import random
import sys
from decimal import Decimal
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from sqlalchemy import delete
from sqlalchemy.orm import Session

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.dealer import Dealer
from app.models.property import FurnishingType, ListingType, Property, PropertyStatus, PropertyType

CITIES = {
    "Agra": ["Sikandra", "Dayal Bagh", "Tajganj", "Khandari"],
    "Delhi": ["Dwarka", "Rohini", "Laxmi Nagar", "Saket"],
    "Lucknow": ["Gomti Nagar", "Aliganj", "Indira Nagar", "Hazratganj"],
}

AMENITIES_POOL = ["Lift", "Security", "Power Backup", "Park", "Club House", "Gym", "Water Supply"]
FACING = ["north", "south", "east", "west"]
SEED_TAG = "[KLWIN_SEED]"


def ensure_dealers(db: Session) -> list[Dealer]:
    base_dealers = [
        {"name": "Rakesh Sharma", "phone": "9876543210", "email": "rakesh@klwin.com", "password": "Dealer@123"},
        {"name": "Neha Verma", "phone": "9123456789", "email": "neha@klwin.com", "password": "Dealer@123"},
    ]

    dealers: list[Dealer] = []
    for payload in base_dealers:
        dealer = db.query(Dealer).filter(Dealer.email == payload["email"]).first()
        if not dealer:
            dealer = Dealer(
                name=payload["name"],
                phone=payload["phone"],
                email=payload["email"],
                password_hash=hash_password(payload["password"]),
            )
            db.add(dealer)
            db.commit()
            db.refresh(dealer)
        dealers.append(dealer)
    return dealers


def random_property(dealer_id: int, idx: int) -> Property:
    city = random.choice(list(CITIES.keys()))
    locality = random.choice(CITIES[city])
    property_type = random.choice(list(PropertyType))
    listing_type = random.choice(list(ListingType))
    furnishing = random.choice(list(FurnishingType))
    status = random.choices(
        [PropertyStatus.available, PropertyStatus.hold, PropertyStatus.sold],
        weights=[0.75, 0.15, 0.10],
    )[0]

    bedrooms = random.choice([1, 2, 3, 4]) if property_type in {PropertyType.flat, PropertyType.house, PropertyType.villa} else None
    bathrooms = bedrooms if bedrooms else None
    floor = random.randint(0, 12) if property_type in {PropertyType.flat, PropertyType.shop} else None

    area = random.randint(600, 3500)
    price = random.randint(18, 150) * 100000 if listing_type == ListingType.sale else random.randint(8000, 60000)

    return Property(
        dealer_id=dealer_id,
        title=f"{bedrooms or 'Prime'} {property_type.value.title()} in {locality}",
        property_type=property_type,
        listing_type=listing_type,
        price=Decimal(price),
        negotiable=random.choice([True, False]),
        area_sqft=float(area),
        length=round(area / random.randint(20, 50), 2),
        width=round(area / random.randint(20, 50), 2),
        facing=random.choice(FACING),
        bedrooms=bedrooms,
        bathrooms=bathrooms,
        floor=floor,
        parking=random.choice([True, False]),
        furnishing=furnishing,
        city=city,
        locality=locality,
        full_address=f"House {idx + 10}, {locality}, {city}",
        latitude=round(random.uniform(26.70, 28.80), 6),
        longitude=round(random.uniform(77.10, 81.10), 6),
        description=f"Well maintained {property_type.value} suitable for {listing_type.value}.",
        amenities=random.sample(AMENITIES_POOL, k=random.randint(2, 5)),
        images=[
            f"https://images.example.com/property-{idx + 1}-1.jpg",
            f"https://images.example.com/property-{idx + 1}-2.jpg",
        ],
        status=status,
        contact_name="KLwin Dealer Desk",
        contact_number=random.choice(["9876501234", "9123409876", "9811102233"]),
    )


def main() -> None:
    db = SessionLocal()
    try:
        dealers = ensure_dealers(db)

        random.seed(42)

        # Keep seed idempotent by replacing only records created by this seed script.
        deleted = db.execute(delete(Property).where(Property.description.like(f"{SEED_TAG}%"))).rowcount or 0
        db.commit()

        target_rows = 25
        for i in range(target_rows):
            dealer = dealers[i % len(dealers)]
            prop = random_property(dealer_id=dealer.id, idx=i)
            prop.description = f"{SEED_TAG} {prop.description}"
            db.add(prop)

        db.commit()
        print(f"Seed complete. Replaced seeded rows: {deleted}, inserted: {target_rows}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
