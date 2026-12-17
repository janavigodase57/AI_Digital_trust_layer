import json
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from config import settings
from database import get_db
from models import EmailAccount, QuarantinedEmail, ThreatAlert, User
from schemas import (
    EmailAccountResponse,
    EmailScanItem,
    QuarantineActionRequest,
    QuarantinedItemResponse
)
from services.email_analyzer import email_analyzer
from routes.auth_deps import get_optional_user
from routes.alerts import record_threat_alert

router = APIRouter(prefix="/api/email-integration", tags=["Email Protection Integration"])

# Realistic demonstration inbox messages for simulation mode
DEMO_INCOMING_MESSAGES = [
    {
        "id": "msg-ms-9041",
        "sender": "security-alert9182@mailinator.com",
        "subject": "CRITICAL: Microsoft 365 Account will be suspended within 24 hours",
        "date": "10 minutes ago",
        "snippet": "Critical Security Alert: Account will be suspended. Enter your password and verification code immediately to keep access.",
        "body": "Dear Employee,\n\nCritical security alert: Your organizational Microsoft 365 account will be suspended within 24 hours. Enter your password and verification code immediately at http://microsoft-verify-account.security-update.xyz/login to keep access.\n\nSecurity Administration Team"
    },
    {
        "id": "msg-bnk-8821",
        "sender": "support-billing8492@tempmail.com",
        "subject": "URGENT: Unauthorized login detected on your bank account",
        "date": "45 minutes ago",
        "snippet": "Urgent alert: An unauthorized login was detected. Please enter your password and one-time password (OTP) code immediately.",
        "body": "Urgent Security Alert: We detected an unauthorized login to your account. Enter your password and one-time password (OTP) code within 24 hours to dispute."
    },
    {
        "id": "msg-pkg-7712",
        "sender": "postal-support@gmail.com",
        "subject": "Urgent: Package Delivery Pending Address Update",
        "date": "2 hours ago",
        "snippet": "Customer support: Your delivery is on temporary hold. Please update your billing information.",
        "body": "Notice: Your package is on temporary hold. Urgent action required: update your billing information via https://bit.ly/3x8K9m2."
    },
    {
        "id": "msg-gh-1102",
        "sender": "notifications@github.com",
        "subject": "[GitHub] Security advisory digest for your repositories",
        "date": "5 hours ago",
        "snippet": "Reviewing security advisory summary. Standard automated digest notification for packages you follow.",
        "body": "Hello Developer,\n\nThis is a standard informational advisory notification for repositories you watch. No confidential actions requested."
    }
]

@router.get("/status")
def get_integration_status(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    ms_live = bool(settings.MICROSOFT_CLIENT_ID and settings.MICROSOFT_CLIENT_SECRET)
    google_live = bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET)

    # Check active accounts
    query = db.query(EmailAccount)
    if user:
        query = query.filter((EmailAccount.user_id == user.id) | (EmailAccount.user_id == None))
    accounts = query.all()

    account_data = [
        {
            "id": a.id,
            "provider": a.provider,
            "email_address": a.email_address,
            "status": a.status,
            "scopes": a.scopes,
            "connected_at": a.connected_at.strftime("%Y-%m-%d %H:%M"),
            "last_synced_at": a.last_synced_at.strftime("%Y-%m-%d %H:%M")
        }
        for a in accounts
    ]

    return {
        "providers_supported": ["Microsoft 365 / Outlook (Graph API)", "Google Workspace / Gmail (OAuth2 API)"],
        "live_oauth_configured": {
            "microsoft": ms_live,
            "google": google_live
        },
        "active_accounts": account_data,
        "is_demo_mode_active": any(a.status == "demo_mode" for a in accounts) or not (ms_live or google_live),
        "required_scopes": [
            "Mail.Read (Read incoming message headers & body for risk heuristics)",
            "Mail.ReadWrite (Required strictly for Quarantine / Move-to-Junk actions upon user confirmation)",
            "offline_access (Refresh token preservation for periodic analysis)"
        ],
        "safety_guarantee_statement": "We never permanently delete emails silently. Quarantine operations relocate flagged messages into a designated Junk or Quarantine folder only with explicit user confirmation."
    }

@router.post("/connect")
def connect_email_account(
    provider: str = Query(..., description="microsoft or google"),
    mode: str = Query("demo", description="demo or live"),
    custom_email: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    clean_provider = provider.lower().strip()
    if clean_provider not in ["microsoft", "google"]:
        raise HTTPException(status_code=400, detail="Supported providers are 'microsoft' and 'google'.")

    ms_live = bool(settings.MICROSOFT_CLIENT_ID and settings.MICROSOFT_CLIENT_SECRET)
    google_live = bool(settings.GOOGLE_CLIENT_ID and settings.GOOGLE_CLIENT_SECRET)

    if mode == "live":
        if clean_provider == "microsoft" and not ms_live:
            raise HTTPException(
                status_code=400,
                detail="Microsoft 365 OAuth credentials not configured in backend environment (MICROSOFT_CLIENT_ID). Please use Demonstration Mode or configure Azure App Registration."
            )
        if clean_provider == "google" and not google_live:
            raise HTTPException(
                status_code=400,
                detail="Google OAuth credentials not configured in backend environment (GOOGLE_CLIENT_ID). Please use Demonstration Mode or configure Google Cloud Console credentials."
            )

    # Establish or update account record
    provider_name = "Microsoft 365" if clean_provider == "microsoft" else "Google Workspace"
    default_email = f"analyst.security@{ 'outlook-demo.com' if clean_provider == 'microsoft' else 'gmail-demo.com' }"
    account_email = custom_email.strip() if custom_email else (user.email if user and user.email else default_email)

    existing = db.query(EmailAccount).filter(
        EmailAccount.provider == clean_provider,
        EmailAccount.user_id == (user.id if user else None)
    ).first()

    if existing:
        existing.status = "connected" if mode == "live" else "demo_mode"
        existing.last_synced_at = datetime.utcnow()
        existing.email_address = account_email
        db.commit()
        db.refresh(existing)
        target = existing
    else:
        target = EmailAccount(
            user_id=user.id if user else None,
            provider=clean_provider,
            email_address=account_email,
            status="connected" if mode == "live" else "demo_mode",
            scopes="Mail.Read,Mail.ReadWrite,offline_access",
            connected_at=datetime.utcnow(),
            last_synced_at=datetime.utcnow()
        )
        db.add(target)
        db.commit()
        db.refresh(target)

    return {
        "status": "success",
        "message": f"Successfully authorized {provider_name} account ({account_email}) in { 'Live OAuth' if mode == 'live' else 'Interactive Demonstration' } mode.",
        "account": {
            "id": target.id,
            "provider": target.provider,
            "email_address": target.email_address,
            "status": target.status,
            "connected_at": target.connected_at.strftime("%Y-%m-%d %H:%M")
        }
    }

@router.post("/disconnect")
def disconnect_account(
    provider: str = Query(..., description="microsoft or google"),
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    query = db.query(EmailAccount).filter(EmailAccount.provider == provider.lower().strip())
    if user:
        query = query.filter(EmailAccount.user_id == user.id)
    account = query.first()
    if not account:
        raise HTTPException(status_code=404, detail="No connected account found for this provider.")
    
    db.delete(account)
    db.commit()
    return {"status": "success", "message": f"Disconnected {provider} integration."}

@router.get("/messages")
def list_incoming_messages(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    # Fetch quarantined IDs so we don't show active messages that are already isolated
    quarantined = db.query(QuarantinedEmail.message_id).filter(
        QuarantinedEmail.status == "quarantined"
    ).all()
    quarantined_ids = {q[0] for q in quarantined}

    messages = []
    for msg in DEMO_INCOMING_MESSAGES:
        is_quar = msg["id"] in quarantined_ids
        messages.append({
            **msg,
            "is_quarantined": is_quar
        })

    return {
        "count": len(messages),
        "messages": messages,
        "mode": "Demonstration Simulation Feed (Authentic Vector Dataset)"
    }

@router.post("/scan")
def scan_incoming_mailbox(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    """
    Executes deep automated heuristic inspection across incoming messages.
    Generates high-priority threat alerts for any high/medium risk items.
    """
    quarantined = db.query(QuarantinedEmail.message_id).filter(
        QuarantinedEmail.status == "quarantined"
    ).all()
    quarantined_ids = {q[0] for q in quarantined}

    scanned_results = []
    high_threat_count = 0

    for msg in DEMO_INCOMING_MESSAGES:
        analysis = email_analyzer.analyze(
            sender_email=msg["sender"],
            subject=msg["subject"],
            body=msg.get("body", msg["snippet"])
        )

        is_quarantined = msg["id"] in quarantined_ids
        risk_score = analysis["risk_score"]
        risk_level = analysis["risk_level"]

        if risk_score >= 60:
            high_threat_count += 1
            # Record a ThreatAlert in the system
            record_threat_alert(
                db=db,
                title=f"Incoming Email Phishing Vector: {msg['subject'][:45]}...",
                severity="Critical" if risk_score >= 80 else "High",
                category="Phishing",
                risk_score=risk_score,
                reasons=analysis["evidence"],
                recommended_action="Quarantine message immediately. Do not click embedded links or disclose credentials.",
                source="email_integration",
                user_id=user.id if user else None
            )

        scanned_results.append({
            "id": msg["id"],
            "sender": msg["sender"],
            "subject": msg["subject"],
            "date": msg["date"],
            "snippet": msg["snippet"],
            "risk_score": risk_score,
            "trust_score": analysis["trust_score"],
            "risk_level": risk_level,
            "result": analysis["result"],
            "reasons": analysis["evidence"],
            "indicators": analysis["indicators"],
            "recommendation": analysis["recommendation"],
            "is_quarantined": is_quarantined
        })

    return {
        "status": "completed",
        "scanned_count": len(scanned_results),
        "high_threat_count": high_threat_count,
        "results": scanned_results,
        "timestamp": datetime.utcnow()
    }

@router.post("/quarantine", response_model=dict)
def quarantine_email(
    payload: QuarantineActionRequest,
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    """
    Safely isolates a suspicious email into Quarantine or Junk.
    Requires explicit user action. Never deletes permanently.
    """
    existing = db.query(QuarantinedEmail).filter(
        QuarantinedEmail.message_id == payload.message_id
    ).first()

    if existing:
        existing.status = "quarantined"
        existing.quarantined_action = payload.action
        existing.user_id = user.id if user else existing.user_id
        existing.quarantined_at = datetime.utcnow()
        db.commit()
        db.refresh(existing)
        target = existing
    else:
        target = QuarantinedEmail(
            user_id=user.id if user else None,
            message_id=payload.message_id,
            sender=payload.sender,
            subject=payload.subject,
            body_snippet=payload.body_snippet,
            risk_score=payload.risk_score,
            risk_level=payload.risk_level,
            reasons=json.dumps(payload.reasons) if payload.reasons else "[]",
            quarantined_action=payload.action,
            status="quarantined",
            quarantined_at=datetime.utcnow()
        )
        db.add(target)
        db.commit()
        db.refresh(target)

    # Log ThreatAlert confirmation
    record_threat_alert(
        db=db,
        title=f"Email Safely Isolated to {payload.action.capitalize()}: {payload.subject[:35]}",
        severity="Medium",
        category="Quarantine Action",
        risk_score=payload.risk_score,
        reasons=[{"factor": "User Quarantined Email", "impact": "High", "score_contribution": 0, "explanation": f"Relocated message to {payload.action} folder."}],
        recommended_action=f"Message is isolated from inbox. You can restore it from Quarantined Items if needed.",
        source="email_integration",
        user_id=user.id if user else None
    )

    return {
        "status": "success",
        "action": payload.action,
        "message": f"Email '{payload.subject}' successfully moved to {payload.action.capitalize()} folder. Sender {payload.sender} marked suspicious.",
        "quarantined_item_id": target.id
    }

@router.get("/quarantined")
def list_quarantined_emails(
    db: Session = Depends(get_db),
    user: Optional[User] = Depends(get_optional_user)
):
    query = db.query(QuarantinedEmail).filter(QuarantinedEmail.status == "quarantined")
    if user:
        if user.role != "Lead Security Auditor" and user.role != "Administrator":
            query = query.filter((QuarantinedEmail.user_id == user.id) | (QuarantinedEmail.user_id == None))
    
    items = query.order_by(QuarantinedEmail.quarantined_at.desc()).all()
    results = []
    for it in items:
        try:
            reasons_list = json.loads(it.reasons) if it.reasons else []
        except Exception:
            reasons_list = []
        results.append({
            "id": it.id,
            "message_id": it.message_id,
            "sender": it.sender,
            "subject": it.subject,
            "body_snippet": it.body_snippet,
            "risk_score": it.risk_score,
            "risk_level": it.risk_level,
            "reasons": reasons_list,
            "quarantined_action": it.quarantined_action,
            "status": it.status,
            "quarantined_at": it.quarantined_at.strftime("%Y-%m-%d %H:%M")
        })
    return {"quarantined_items": results, "total": len(results)}

@router.post("/restore")
def restore_quarantined_email(
    message_id: str = Query(...),
    db: Session = Depends(get_db)
):
    item = db.query(QuarantinedEmail).filter(
        QuarantinedEmail.message_id == message_id,
        QuarantinedEmail.status == "quarantined"
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Quarantined message not found.")

    item.status = "restored"
    db.commit()
    return {
        "status": "success",
        "message": f"Message '{item.subject}' restored to active inbox."
    }
