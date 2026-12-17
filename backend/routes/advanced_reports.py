import json
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from advanced_database import get_readonly_trust_db, get_adv_db
from models import VerificationHistory, User
from routes.auth_deps import get_optional_user
from services.pdf_report_service import generate_security_report_pdf
from services.audit_logger import write_audit_log

router = APIRouter(prefix="/api/advanced/reports", tags=["Advanced - PDF Security Reports"])


class PDFReportPayload(BaseModel):
    type: str = Field(..., description="url, email, or screenshot")
    input_value: str
    risk_score: int
    trust_score: Optional[int] = None
    risk_level: str
    result: str
    recommendation: str
    reasons: Optional[List[Dict[str, Any]]] = None
    evidence: Optional[List[Dict[str, Any]]] = None
    indicators: Optional[List[Dict[str, Any]]] = None
    created_at: Optional[str] = None


@router.get("/pdf/{history_id}")
def download_pdf_from_history(
    history_id: int,
    trust_db: Session = Depends(get_readonly_trust_db),
    adv_db: Session = Depends(get_adv_db),
    user: Optional[User] = Depends(get_optional_user)
):
    """Read-only fetch of existing VerificationHistory record and generate PDF report."""
    item = trust_db.query(VerificationHistory).filter(VerificationHistory.id == history_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Verification record not found.")

    try:
        reasons = json.loads(item.reasons) if item.reasons else []
    except Exception:
        reasons = []
    try:
        indicators = json.loads(item.indicators) if item.indicators else []
    except Exception:
        indicators = []

    report_dict = {
        "id": item.id,
        "type": item.type,
        "input_value": item.input_value,
        "risk_score": item.risk_score,
        "trust_score": item.trust_score,
        "risk_level": item.risk_level,
        "result": item.result,
        "reasons": reasons,
        "indicators": indicators,
        "recommendation": item.recommendation,
        "created_at": item.created_at
    }

    pdf_bytes = generate_security_report_pdf(report_dict)
    write_audit_log(
        actor=user.username if user else "guest_analyst",
        event_type="PDF_REPORT_EXPORTED",
        module="Professional PDF Security Reports",
        status="SUCCESS",
        summary=f"Exported PDF security report for audit record #{history_id} ({item.type}).",
        metadata={"history_id": history_id, "type": item.type, "risk_score": item.risk_score},
        db=adv_db
    )

    filename = f"trust_layer_report_{item.type}_{item.id}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )


@router.post("/pdf")
def download_pdf_from_payload(
    payload: PDFReportPayload,
    adv_db: Session = Depends(get_adv_db),
    user: Optional[User] = Depends(get_optional_user)
):
    """Generate a PDF security report directly from an existing analysis payload (no DB writes to trust_layer.db)."""
    data = payload.model_dump()
    if data.get("trust_score") is None:
        data["trust_score"] = max(0, 100 - int(data["risk_score"]))

    pdf_bytes = generate_security_report_pdf(data)
    write_audit_log(
        actor=user.username if user else "guest_analyst",
        event_type="PDF_REPORT_EXPORTED",
        module="Professional PDF Security Reports",
        status="SUCCESS",
        summary=f"Exported PDF security report from live {payload.type} analysis (Risk {payload.risk_score}/100).",
        metadata={"type": payload.type, "risk_score": payload.risk_score},
        db=adv_db
    )

    safe_type = "".join(c for c in payload.type.lower() if c.isalnum()) or "scan"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="trust_layer_{safe_type}_report.pdf"'}
    )
