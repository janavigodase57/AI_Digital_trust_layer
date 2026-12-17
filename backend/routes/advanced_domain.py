from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from advanced_database import get_adv_db
from models import User
from routes.auth_deps import get_optional_user
from services.domain_intel_service import inspect_domain_intelligence
from services.audit_logger import write_audit_log

router = APIRouter(prefix="/api/advanced/domain-intel", tags=["Advanced - Domain Intelligence"])


class DomainIntelRequest(BaseModel):
    url_or_domain: str = Field(..., min_length=2, max_length=2000)


@router.post("/inspect")
def inspect_domain(
    payload: DomainIntelRequest,
    adv_db: Session = Depends(get_adv_db),
    user: Optional[User] = Depends(get_optional_user)
):
    try:
        intel = inspect_domain_intelligence(payload.url_or_domain)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    write_audit_log(
        actor=user.username if user else "guest_analyst",
        event_type="DOMAIN_INTEL_INSPECT",
        module="Advanced Domain Intelligence",
        status="WARNING" if intel["risk_assessment"]["risk_score"] >= 40 else "SUCCESS",
        summary=f"Static domain inspection on {intel['extraction']['registered_domain']} (Risk {intel['risk_assessment']['risk_score']}/100)",
        metadata={"domain": intel["extraction"]["registered_domain"], "risk_score": intel["risk_assessment"]["risk_score"]},
        db=adv_db
    )
    return intel
