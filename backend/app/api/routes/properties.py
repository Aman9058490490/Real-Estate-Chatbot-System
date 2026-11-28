from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_dealer, get_db
from app.models.dealer import Dealer
from app.models.property import Property
from app.schemas.property import PropertyCreate, PropertyResponse, PropertyStatusUpdate, PropertyUpdate

router = APIRouter(prefix="/properties", tags=["properties"])


def _get_owned_property_or_404(property_id: int, dealer: Dealer, db: Session) -> Property:
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Property not found")
    if prop.dealer_id != dealer.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed for this property")
    return prop


@router.post("", response_model=PropertyResponse, status_code=status.HTTP_201_CREATED)
def create_property(
    payload: PropertyCreate,
    db: Session = Depends(get_db),
    dealer: Dealer = Depends(get_current_dealer),
) -> Property:
    prop = Property(**payload.model_dump(), dealer_id=dealer.id)
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop


@router.get("/mine", response_model=list[PropertyResponse])
def list_my_properties(db: Session = Depends(get_db), dealer: Dealer = Depends(get_current_dealer)) -> list[Property]:
    return db.query(Property).filter(Property.dealer_id == dealer.id).order_by(Property.created_at.desc()).all()


@router.put("/{property_id}", response_model=PropertyResponse)
def update_property(
    property_id: int,
    payload: PropertyUpdate,
    db: Session = Depends(get_db),
    dealer: Dealer = Depends(get_current_dealer),
) -> Property:
    prop = _get_owned_property_or_404(property_id=property_id, dealer=dealer, db=db)
    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(prop, key, value)
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop


@router.delete("/{property_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_property(
    property_id: int,
    db: Session = Depends(get_db),
    dealer: Dealer = Depends(get_current_dealer),
) -> None:
    prop = _get_owned_property_or_404(property_id=property_id, dealer=dealer, db=db)
    db.delete(prop)
    db.commit()


@router.patch("/{property_id}/status", response_model=PropertyResponse)
def patch_property_status(
    property_id: int,
    payload: PropertyStatusUpdate,
    db: Session = Depends(get_db),
    dealer: Dealer = Depends(get_current_dealer),
) -> Property:
    prop = _get_owned_property_or_404(property_id=property_id, dealer=dealer, db=db)
    prop.status = payload.status
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop
