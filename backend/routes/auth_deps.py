from typing import Optional
from fastapi import Depends, HTTPException, status, Header
from sqlalchemy.orm import Session
from database import get_db
from models import User
from services.auth_service import decode_access_token

def extract_bearer_token(authorization: Optional[str] = Header(None)) -> Optional[str]:
    """Extract raw bearer token from Authorization header."""
    if not authorization:
        return None
    parts = authorization.split()
    if len(parts) == 2 and parts[0].lower() == "bearer":
        return parts[1]
    return None

def get_current_user(
    token: Optional[str] = Depends(extract_bearer_token),
    db: Session = Depends(get_db)
) -> User:
    """
    Enforce authenticated user requirement.
    Raises HTTP 401 Unauthorized if token is missing or invalid.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or session has expired.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception
    
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    
    username: str = payload.get("sub")
    user_id: int = payload.get("user_id")
    if username is None and user_id is None:
        raise credentials_exception
    
    user = None
    if user_id:
        user = db.query(User).filter(User.id == user_id).first()
    elif username:
        user = db.query(User).filter(User.username == username).first()
        
    if user is None:
        raise credentials_exception
    return user

def get_optional_user(
    token: Optional[str] = Depends(extract_bearer_token),
    db: Session = Depends(get_db)
) -> Optional[User]:
    """
    Returns the authenticated User if valid token is provided, or None if guest/unauthenticated.
    Does not raise 401 exception.
    """
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload:
        return None
    user_id = payload.get("user_id")
    username = payload.get("sub")
    if user_id:
        return db.query(User).filter(User.id == user_id).first()
    if username:
        return db.query(User).filter(User.username == username).first()
    return None
