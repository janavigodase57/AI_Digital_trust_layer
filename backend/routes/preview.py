import json
from typing import Optional
from urllib.parse import urlparse
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import SafePreviewRequest, SafePreviewResponse
from services.url_analyzer import url_analyzer
from routes.auth_deps import get_optional_user
from routes.alerts import record_threat_alert

router = APIRouter(prefix="/api/preview", tags=["Safe Link Preview & Protection"])

@router.post("/link", response_model=SafePreviewResponse)
def inspect_link_safely(
    payload: SafePreviewRequest,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    url_str = payload.url.strip()
    if not url_str:
        raise HTTPException(status_code=400, detail="Target link cannot be empty.")
    
    # Analyze URL with our rule-based deterministic engine
    analysis = url_analyzer.analyze(url_str)
    
    parsed = urlparse(analysis["input_value"])
    domain = parsed.hostname or ""
    protocol = parsed.scheme or ""
    tld = domain.split(".")[-1] if "." in domain else ""
    
    is_shortener = False
    for ind in analysis.get("indicators", []):
        if ind.get("name") == "URL Shortener" and ind.get("status") in ["warning", "danger"]:
            is_shortener = True
            break

    risk_score = analysis["risk_score"]
    risk_level = analysis["risk_level"]
    is_blocked = risk_score >= 60

    if is_blocked:
        warning_title = "DANGEROUS DESTINATION BLOCKED"
        warning_message = (
            "This link has triggered high-risk deceptive indicators including potential brand impersonation, "
            "credential harvesting vectors, or unencrypted data transmission. Automated navigation has been halted."
        )
        # Create an automatic threat alert
        record_threat_alert(
            db=db,
            title=f"Phishing Link Intercepted: {domain or url_str[:30]}",
            severity="Critical" if risk_score >= 75 else "High",
            category="Suspicious URL",
            risk_score=risk_score,
            reasons=analysis["evidence"],
            recommended_action="Do not proceed to this website. Return to safety and report the link.",
            source="safe_preview",
            user_id=user.id if user else None
        )
    elif risk_score >= 30:
        warning_title = "CAUTION ADVISED BEFORE VISITING"
        warning_message = (
            "This link exhibits ambiguous or masked indicators (such as URL shortening or elevated structure). "
            "Proceed only if you explicitly trust the sender."
        )
    else:
        warning_title = "NO ELEVATED RISK INDICATORS DETECTED"
        warning_message = "Standard structural inspection revealed no obvious malicious indicators."

    return SafePreviewResponse(
        target_url=analysis["input_value"],
        protocol=protocol,
        domain=domain,
        tld=tld,
        is_shortener=is_shortener,
        risk_score=risk_score,
        trust_score=analysis["trust_score"],
        risk_level=risk_level,
        result=analysis["result"],
        is_blocked=is_blocked,
        warning_title=warning_title,
        warning_message=warning_message,
        evidence=analysis["evidence"],
        indicators=analysis["indicators"],
        recommendation=analysis["recommendation"],
        disclaimer="Deterministic heuristic assessment. No online verification is 100% foolproof; always verify the destination address carefully."
    )
