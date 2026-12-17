import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from models import VerificationHistory, User
from schemas import EmailAnalysisRequest, AnalysisResponse
from services.email_analyzer import email_analyzer
from routes.auth_deps import get_optional_user
from routes.alerts import record_threat_alert

router = APIRouter(prefix="/api/analyze", tags=["Email Analysis"])

@router.post("/email", response_model=AnalysisResponse)
def analyze_email(
    payload: EmailAnalysisRequest,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    if not payload.sender_email or not payload.sender_email.strip():
        raise HTTPException(status_code=400, detail="Sender email cannot be empty.")
    
    result_data = email_analyzer.analyze(
        sender_email=payload.sender_email,
        subject=payload.subject or "",
        body=payload.body or ""
    )

    # Save to database
    db_item = VerificationHistory(
        user_id=user.id if user else None,
        type="email",
        input_value=result_data["input_value"],
        risk_score=result_data["risk_score"],
        trust_score=result_data["trust_score"],
        risk_level=result_data["risk_level"],
        result=result_data["result"],
        reasons=json.dumps(result_data["evidence"]),
        indicators=json.dumps(result_data["indicators"]),
        recommendation=result_data["recommendation"]
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)

    # Automatically generate ThreatAlert if risk is elevated
    if result_data["risk_score"] >= 40:
        severity = "Critical" if result_data["risk_score"] >= 75 else "High" if result_data["risk_score"] >= 60 else "Medium"
        record_threat_alert(
            db=db,
            title=f"Phishing Email Flagged: {payload.sender_email}",
            severity=severity,
            category="Phishing",
            risk_score=result_data["risk_score"],
            reasons=result_data["evidence"],
            recommended_action=result_data["recommendation"],
            source="email",
            user_id=user.id if user else None,
            verification_id=db_item.id
        )

    result_data["id"] = db_item.id
    result_data["created_at"] = db_item.created_at
    return result_data
