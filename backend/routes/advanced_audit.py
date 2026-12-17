import json
from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from advanced_database import get_adv_db
from advanced_models import SecurityAuditLog
from models import User
from routes.auth_deps import get_optional_user
from services.audit_logger import write_audit_log

router = APIRouter(prefix="/api/advanced/audit-logs", tags=["Advanced - Security Audit Log"])


class AuditLogCreateRequest(BaseModel):
    event_type: str = Field(..., min_length=2, max_length=80)
    module: str = Field(..., min_length=2, max_length=80)
    status: str = Field(default="INFO")
    summary: str = Field(..., min_length=3, max_length=500)
    metadata: Optional[Dict[str, Any]] = None


@router.get("")
def get_audit_logs(
    event_type: str = Query("all"),
    status: str = Query("all"),
    search: str = Query(""),
    limit: int = Query(100, ge=1, le=300),
    adv_db: Session = Depends(get_adv_db)
):
    """Query security audit events stored exclusively in advanced_security.db."""
    query = adv_db.query(SecurityAuditLog)

    if event_type and event_type.lower() != "all":
        query = query.filter(SecurityAuditLog.event_type == event_type)
    if status and status.lower() != "all":
        query = query.filter(SecurityAuditLog.status.ilike(status))
    if search and search.strip():
        kw = f"%{search.strip()}%"
        query = query.filter(
            (SecurityAuditLog.summary.ilike(kw))
            | (SecurityAuditLog.actor.ilike(kw))
            | (SecurityAuditLog.module.ilike(kw))
        )

    logs = query.order_by(SecurityAuditLog.created_at.desc()).limit(limit).all()

    formatted = []
    for log in logs:
        try:
            meta = json.loads(log.metadata_json) if log.metadata_json else {}
        except Exception:
            meta = {}
        formatted.append({
            "id": log.id,
            "actor": log.actor,
            "event_type": log.event_type,
            "module": log.module,
            "status": log.status,
            "summary": log.summary,
            "metadata": meta,
            "created_at": log.created_at
        })

    return {
        "storage": "advanced_security.db (Secret-redacted & isolated)",
        "total": len(formatted),
        "logs": formatted
    }


@router.post("/record")
def record_audit_event(
    payload: AuditLogCreateRequest,
    adv_db: Session = Depends(get_adv_db),
    user: Optional[User] = Depends(get_optional_user)
):
    """Record a sanitized security event into advanced_security.db."""
    entry = write_audit_log(
        actor=user.username if user else "guest_session",
        event_type=payload.event_type,
        module=payload.module,
        status=payload.status,
        summary=payload.summary,
        metadata=payload.metadata,
        db=adv_db
    )
    return {"id": entry.id, "status": "recorded"}
