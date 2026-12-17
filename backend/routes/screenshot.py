import json
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from database import get_db
from models import VerificationHistory, User
from schemas import AnalysisResponse
from services.screenshot_analyzer import screenshot_analyzer
from routes.auth_deps import get_optional_user
from routes.alerts import record_threat_alert

router = APIRouter(prefix="/api/analyze", tags=["Screenshot Analysis"])

ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"]

@router.post("/screenshot", response_model=AnalysisResponse)
async def analyze_screenshot(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    # Validate content type
    if file.content_type not in ALLOWED_MIME_TYPES and not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a PNG, JPG, JPEG, or WEBP image."
        )

    # Read bytes (max 10MB)
    contents = await file.read()
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image file exceeds 10MB limit.")

    result_data = screenshot_analyzer.analyze(contents, filename=file.filename)

    # Save to database
    db_item = VerificationHistory(
        user_id=user.id if user else None,
        type="screenshot",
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
            title=f"Visual Phishing Threat: {file.filename}",
            severity=severity,
            category="Visual Phishing",
            risk_score=result_data["risk_score"],
            reasons=result_data["evidence"],
            recommended_action=result_data["recommendation"],
            source="screenshot",
            user_id=user.id if user else None,
            verification_id=db_item.id
        )

    result_data["id"] = db_item.id
    result_data["created_at"] = db_item.created_at
    return result_data
