import json
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
from models import User, VerificationHistory, ThreatAlert
from schemas import (
    UserSignupRequest,
    UserLoginRequest,
    UserProfileResponse,
    UserUpdateRequest,
    TokenResponse
)
from services.auth_service import (
    hash_password,
    verify_password,
    create_access_token,
    validate_password_strength,
    validate_email_format
)
from routes.auth_deps import get_current_user
from services.audit_logger import write_audit_log

router = APIRouter(prefix="/api/auth", tags=["Authentication & User Profile"])

def get_user_stats(user: User, db: Session) -> dict:
    """Calculate scan statistics for a user."""
    # Count scans associated with this user
    scan_count = db.query(VerificationHistory).filter(VerificationHistory.user_id == user.id).count()
    high_risk_count = db.query(VerificationHistory).filter(
        VerificationHistory.user_id == user.id,
        VerificationHistory.risk_level.ilike("%high%")
    ).count()

    # For admin/analyst seed user #1, if they have 0 user-tagged scans, count the initial demo items
    if user.id == 1 and scan_count == 0:
        scan_count = db.query(VerificationHistory).count()
        high_risk_count = db.query(VerificationHistory).filter(
            VerificationHistory.risk_level.ilike("%high%")
        ).count()

    return {
        "scan_count": scan_count,
        "high_risk_count": high_risk_count
    }

def format_user_profile(user: User, db: Session) -> UserProfileResponse:
    stats = get_user_stats(user, db)
    return UserProfileResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        full_name=user.full_name or user.username,
        role=user.role,
        created_at=user.created_at,
        scan_count=stats["scan_count"],
        high_risk_count=stats["high_risk_count"]
    )

@router.post("/signup", response_model=TokenResponse)
def signup(payload: UserSignupRequest, db: Session = Depends(get_db)):
    # Validate username
    clean_username = payload.username.strip()
    if not clean_username:
        raise HTTPException(status_code=400, detail="Username is required.")
    if len(clean_username) < 3 or len(clean_username) > 50:
        raise HTTPException(status_code=400, detail="Username must be between 3 and 50 characters.")
    
    # Check if username exists
    existing_user = db.query(User).filter(User.username.ilike(clean_username)).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Username is already registered.")

    # Validate email
    clean_email = payload.email.strip().lower()
    if not validate_email_format(clean_email):
        raise HTTPException(status_code=400, detail="Invalid email format. Please provide a valid email.")
    
    existing_email = db.query(User).filter(User.email.ilike(clean_email)).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="An account with this email address already exists.")

    # Validate password
    is_valid, msg = validate_password_strength(payload.password)
    if not is_valid:
        raise HTTPException(status_code=400, detail=msg)

    # Hash password securely with bcrypt
    hashed = hash_password(payload.password)

    new_user = User(
        username=clean_username,
        email=clean_email,
        password_hash=hashed,
        full_name=payload.full_name.strip() if payload.full_name else clean_username,
        role="Security Analyst",
        created_at=datetime.utcnow()
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    # Generate access token
    access_token = create_access_token(data={
        "sub": new_user.username,
        "user_id": new_user.id,
        "role": new_user.role
    })

    try:
        write_audit_log(
            actor=new_user.username,
            event_type="AUTH_SIGNUP",
            module="Authentication",
            status="SUCCESS",
            summary=f"Registered new analyst account '{new_user.username}'.",
            metadata={"role": new_user.role}
        )
    except Exception:
        pass

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=format_user_profile(new_user, db)
    )

@router.post("/login", response_model=TokenResponse)
def login(payload: UserLoginRequest, db: Session = Depends(get_db)):
    identifier = payload.username_or_email.strip()
    if not identifier or not payload.password:
        raise HTTPException(status_code=400, detail="Username/email and password are required.")

    # Find user by username or email
    user = db.query(User).filter(
        (User.username.ilike(identifier)) | (User.email.ilike(identifier))
    ).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please check your username/email and password."
        )

    # Verify password
    if not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account requires password setup. Please contact system administrator."
        )

    if not verify_password(payload.password, user.password_hash):
        try:
            write_audit_log(
                actor=user.username,
                event_type="AUTH_LOGIN_FAILED",
                module="Authentication",
                status="WARNING",
                summary=f"Rejected invalid password attempt for '{user.username}'."
            )
        except Exception:
            pass
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials. Please check your username/email and password."
        )

    access_token = create_access_token(data={
        "sub": user.username,
        "user_id": user.id,
        "role": user.role
    })

    try:
        write_audit_log(
            actor=user.username,
            event_type="AUTH_LOGIN",
            module="Authentication",
            status="SUCCESS",
            summary=f"Successful authenticated session started for '{user.username}'.",
            metadata={"role": user.role}
        )
    except Exception:
        pass

    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=format_user_profile(user, db)
    )

@router.get("/me", response_model=UserProfileResponse)
def get_me(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return format_user_profile(current_user, db)

@router.put("/profile", response_model=UserProfileResponse)
def update_profile(
    payload: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if payload.full_name is not None:
        current_user.full_name = payload.full_name.strip()

    if payload.email is not None and payload.email.strip():
        clean_email = payload.email.strip().lower()
        if not validate_email_format(clean_email):
            raise HTTPException(status_code=400, detail="Invalid email format.")
        
        # Check if email is already taken by another user
        conflict = db.query(User).filter(User.email.ilike(clean_email), User.id != current_user.id).first()
        if conflict:
            raise HTTPException(status_code=400, detail="Email is already used by another account.")
        current_user.email = clean_email

    # Password change
    if payload.new_password:
        if not payload.current_password:
            raise HTTPException(status_code=400, detail="Current password is required to set a new password.")
        
        if not current_user.password_hash or not verify_password(payload.current_password, current_user.password_hash):
            raise HTTPException(status_code=400, detail="Current password verification failed.")
        
        is_valid, msg = validate_password_strength(payload.new_password)
        if not is_valid:
            raise HTTPException(status_code=400, detail=msg)
        
        current_user.password_hash = hash_password(payload.new_password)

    db.commit()
    db.refresh(current_user)
    try:
        write_audit_log(
            actor=current_user.username,
            event_type="PROFILE_UPDATED",
            module="User Profile",
            status="SUCCESS",
            summary=f"Updated profile settings for '{current_user.username}'."
        )
    except Exception:
        pass
    return format_user_profile(current_user, db)

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    try:
        write_audit_log(
            actor=current_user.username,
            event_type="AUTH_LOGOUT",
            module="Authentication",
            status="INFO",
            summary=f"User '{current_user.username}' logged out cleanly."
        )
    except Exception:
        pass
    return {
        "status": "success",
        "message": f"User {current_user.username} successfully logged out. Session terminated."
    }
