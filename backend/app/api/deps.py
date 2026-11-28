from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.database import get_db_session
from app.core.security import decode_token
from app.models.dealer import Dealer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_db() -> Session:
    yield from get_db_session()


def get_current_dealer(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Dealer:
    payload = decode_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")

    dealer = db.query(Dealer).filter(Dealer.id == int(payload["sub"])) .first()
    if not dealer:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Dealer not found")
    return dealer
