from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.security import create_access_token, hash_password, verify_password
from app.models.dealer import Dealer
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> TokenResponse:
    existing = db.query(Dealer).filter(Dealer.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    dealer = Dealer(
        name=payload.name,
        phone=payload.phone,
        email=payload.email.lower(),
        password_hash=hash_password(payload.password),
    )
    db.add(dealer)
    db.commit()
    db.refresh(dealer)

    token = create_access_token(subject=str(dealer.id))
    return TokenResponse(access_token=token)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    dealer = db.query(Dealer).filter(Dealer.email == payload.email.lower()).first()
    if not dealer or not verify_password(payload.password, dealer.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(subject=str(dealer.id))
    return TokenResponse(access_token=token)
