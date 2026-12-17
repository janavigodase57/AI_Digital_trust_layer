import json
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional, List
from database import get_db
from models import VerificationHistory, User
from schemas import VerificationHistoryItem
from routes.auth_deps import get_optional_user

router = APIRouter(prefix="/api/history", tags=["Verification History"])

def format_history_item(item: VerificationHistory) -> dict:
    try:
        reasons_list = json.loads(item.reasons) if item.reasons else []
    except Exception:
        reasons_list = []

    try:
        indicators_list = json.loads(item.indicators) if item.indicators else []
    except Exception:
        indicators_list = []

    return {
        "id": item.id,
        "user_id": item.user_id,
        "type": item.type,
        "input_value": item.input_value,
        "risk_score": item.risk_score,
        "trust_score": item.trust_score,
        "risk_level": item.risk_level,
        "result": item.result,
        "reasons": reasons_list,
        "indicators": indicators_list,
        "recommendation": item.recommendation,
        "created_at": item.created_at
    }

@router.get("", response_model=List[VerificationHistoryItem])
def get_history(
    type: Optional[str] = Query(None, description="Filter by type: url, email, screenshot"),
    risk_level: Optional[str] = Query(None, description="Filter by risk level: Low Risk, Medium Risk, High Risk"),
    search: Optional[str] = Query(None, description="Search keyword in input value"),
    scope: Optional[str] = Query(None, description="'mine' for strictly user's history, 'all' for admin view"),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    query = db.query(VerificationHistory)

    # Preserve all existing verification records to ensure 100% consistency with Dashboard
    # Only filter strictly if scope == 'mine' is explicitly requested by an authenticated user
    if scope == "mine" and user:
        query = query.filter((VerificationHistory.user_id == user.id) | (VerificationHistory.user_id == None))

    if type and type.lower() != "all":
        query = query.filter(VerificationHistory.type == type.lower())
    
    if risk_level and risk_level.lower() != "all":
        query = query.filter(VerificationHistory.risk_level.ilike(f"%{risk_level}%"))
        
    if search and search.strip():
        query = query.filter(VerificationHistory.input_value.ilike(f"%{search.strip()}%"))

    items = query.order_by(VerificationHistory.created_at.desc()).limit(limit).all()
    return [format_history_item(item) for item in items]

@router.get("/{item_id}", response_model=VerificationHistoryItem)
def get_history_detail(
    item_id: int,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    item = db.query(VerificationHistory).filter(VerificationHistory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Verification record not found.")

    # Authorization check: user cannot inspect another user's private record (legacy/demo items with user_id=None are public)
    if item.user_id is not None:
        if not user or (user.id != item.user_id and user.role not in ["Lead Security Auditor", "Administrator"]):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied: This verification record belongs to another user account."
            )

    return format_history_item(item)

@router.delete("/{item_id}")
def delete_history_item(
    item_id: int,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    item = db.query(VerificationHistory).filter(VerificationHistory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Verification record not found.")

    # Authorization check
    if item.user_id is not None:
        if not user or (user.id != item.user_id and user.role not in ["Lead Security Auditor", "Administrator"]):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied: Cannot delete another user's verification record."
            )

    db.delete(item)
    db.commit()
    return {"status": "success", "message": f"Verification record #{item_id} deleted."}

@router.delete("")
def clear_all_history(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    if user and user.role in ["Lead Security Auditor", "Administrator"]:
        count = db.query(VerificationHistory).delete()
    elif user:
        # Regular user clears only their own history
        count = db.query(VerificationHistory).filter(VerificationHistory.user_id == user.id).delete()
    else:
        # Guests cannot clear system demo history
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required to clear history."
        )

    db.commit()
    return {"status": "success", "message": f"Cleared {count} verification records."}
