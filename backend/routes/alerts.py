import json
from datetime import datetime
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import ThreatAlert, User
from schemas import ThreatAlertItem, ThreatAlertCreate
from routes.auth_deps import get_optional_user

router = APIRouter(prefix="/api/alerts", tags=["Threat Alerts & Notifications"])

def format_alert(item: ThreatAlert) -> dict:
    try:
        reasons_list = json.loads(item.reasons) if item.reasons else []
    except Exception:
        reasons_list = []
    
    return {
        "id": item.id,
        "user_id": item.user_id,
        "verification_id": item.verification_id,
        "title": item.title,
        "severity": item.severity,
        "category": item.category,
        "risk_score": item.risk_score,
        "reasons": reasons_list,
        "recommended_action": item.recommended_action,
        "is_read": bool(item.is_read),
        "source": item.source,
        "created_at": item.created_at
    }

def record_threat_alert(
    db: Session,
    title: str,
    severity: str,
    category: str,
    risk_score: int,
    reasons: list,
    recommended_action: str,
    source: str = "manual_scan",
    user_id: Optional[int] = None,
    verification_id: Optional[int] = None
) -> ThreatAlert:
    """Helper utility to automatically create a ThreatAlert entry."""
    alert = ThreatAlert(
        user_id=user_id,
        verification_id=verification_id,
        title=title,
        severity=severity,
        category=category,
        risk_score=risk_score,
        reasons=json.dumps(reasons) if reasons else "[]",
        recommended_action=recommended_action,
        is_read=0,
        source=source,
        created_at=datetime.utcnow()
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert

@router.get("")
def get_alerts(
    severity: Optional[str] = Query(None, description="Filter by severity: Critical, High, Medium, Low, Info"),
    unread_only: bool = Query(False, description="Filter unread alerts only"),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    query = db.query(ThreatAlert)

    # If user is authenticated and not admin, filter by their user_id or system alerts
    if user:
        if user.role != "Lead Security Auditor" and user.role != "Administrator":
            query = query.filter((ThreatAlert.user_id == user.id) | (ThreatAlert.user_id == None))
    
    if severity and severity.lower() != "all":
        query = query.filter(ThreatAlert.severity.ilike(f"%{severity}%"))
    
    if unread_only:
        query = query.filter(ThreatAlert.is_read == 0)

    alerts = query.order_by(ThreatAlert.created_at.desc()).limit(limit).all()
    
    # Calculate unread count respecting user isolation
    unread_query = db.query(ThreatAlert).filter(ThreatAlert.is_read == 0)
    if user and user.role not in ["Lead Security Auditor", "Administrator"]:
        unread_query = unread_query.filter((ThreatAlert.user_id == user.id) | (ThreatAlert.user_id == None))
    elif not user:
        unread_query = unread_query.filter(ThreatAlert.user_id == None)
    unread_count = unread_query.count()

    return {
        "alerts": [format_alert(a) for a in alerts],
        "unread_count": unread_count,
        "total": len(alerts)
    }

@router.patch("/{alert_id}/read")
def mark_alert_read(
    alert_id: int, 
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    alert = db.query(ThreatAlert).filter(ThreatAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    
    # If alert belongs to another user and current user is not admin
    if alert.user_id is not None and user:
        if user.id != alert.user_id and user.role not in ["Lead Security Auditor", "Administrator"]:
            raise HTTPException(status_code=403, detail="Access denied: Cannot modify another user's alert.")

    alert.is_read = 1
    db.commit()
    return {"status": "success", "message": f"Alert #{alert_id} marked as read."}

@router.post("/mark-all-read")
def mark_all_read(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    query = db.query(ThreatAlert).filter(ThreatAlert.is_read == 0)
    if user and user.role not in ["Lead Security Auditor", "Administrator"]:
        query = query.filter((ThreatAlert.user_id == user.id) | (ThreatAlert.user_id == None))
    elif not user:
        query = query.filter(ThreatAlert.user_id == None)

    query.update({ThreatAlert.is_read: 1}, synchronize_session=False)
    db.commit()
    return {"status": "success", "message": "All threat alerts marked as read."}

@router.delete("/{alert_id}")
def delete_alert(
    alert_id: int, 
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    alert = db.query(ThreatAlert).filter(ThreatAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    
    if alert.user_id is not None and user:
        if user.id != alert.user_id and user.role not in ["Lead Security Auditor", "Administrator"]:
            raise HTTPException(status_code=403, detail="Access denied: Cannot delete another user's alert.")

    db.delete(alert)
    db.commit()
    return {"status": "success", "message": f"Alert #{alert_id} dismissed."}

@router.post("", response_model=dict)
def create_alert(
    payload: ThreatAlertCreate,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    alert = record_threat_alert(
        db=db,
        title=payload.title,
        severity=payload.severity,
        category=payload.category,
        risk_score=payload.risk_score,
        reasons=payload.reasons or [],
        recommended_action=payload.recommended_action,
        source=payload.source,
        user_id=user.id if user else None
    )
    return format_alert(alert)
