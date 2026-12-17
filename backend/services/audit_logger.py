import json
import re
from datetime import datetime
from typing import Optional, Dict, Any
from advanced_database import AdvSessionLocal
from advanced_models import SecurityAuditLog

SENSITIVE_KEYS = {
    "password", "passwd", "pwd", "token", "access_token", "refresh_token",
    "secret", "api_key", "otp", "pin", "cvv", "authorization", "cookie"
}


def sanitize_metadata(data: Optional[Dict[str, Any]]) -> str:
    """Redact any potentially sensitive keys or bearer tokens before storing audit logs."""
    if not data:
        return "{}"
    cleaned: Dict[str, Any] = {}
    for k, v in data.items():
        key_lower = str(k).lower()
        if any(sk in key_lower for sk in SENSITIVE_KEYS):
            cleaned[k] = "[REDACTED]"
        elif isinstance(v, str):
            redacted = re.sub(r"(Bearer\s+)[A-Za-z0-9\-_\.]+", r"\1[REDACTED]", v, flags=re.IGNORECASE)
            redacted = re.sub(r"((?:password|token|otp|secret|key)=)[^&\s]+", r"\1[REDACTED]", redacted, flags=re.IGNORECASE)
            cleaned[k] = redacted[:280]
        else:
            cleaned[k] = v
    return json.dumps(cleaned)


def write_audit_log(
    actor: str,
    event_type: str,
    module: str,
    summary: str,
    status: str = "SUCCESS",
    metadata: Optional[Dict[str, Any]] = None,
    db=None
) -> SecurityAuditLog:
    """Safely persist an audit event to advanced_security.db (never touches trust_layer.db)."""
    own_session = db is None
    session = AdvSessionLocal() if own_session else db
    try:
        entry = SecurityAuditLog(
            actor=(actor or "anonymous")[:120],
            event_type=event_type[:80],
            module=module[:80],
            status=status[:40],
            summary=summary[:500],
            metadata_json=sanitize_metadata(metadata),
            created_at=datetime.utcnow()
        )
        session.add(entry)
        session.commit()
        session.refresh(entry)
        return entry
    finally:
        if own_session:
            session.close()
