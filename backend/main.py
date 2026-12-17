import json
from datetime import datetime, timedelta
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import engine, Base, SessionLocal, run_safe_migrations
from models import VerificationHistory, SecurityEvent, User, ThreatAlert, EmailAccount
from routes import (
    url, email, screenshot, history, dashboard, auth, alerts, preview, email_integration,
    advanced_learning, advanced_domain, advanced_reports, advanced_smart_alerts,
    advanced_audit, advanced_compare, advanced_recommendations
)
from services.auth_service import hash_password
from advanced_database import init_advanced_database

# Safely migrate existing tables and initialize any new tables
run_safe_migrations()
Base.metadata.create_all(bind=engine)
init_advanced_database()

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=settings.APP_DESCRIPTION,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Configuration - Allow all local and dev origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_origin_regex=r"^https?://.*$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router)
app.include_router(alerts.router)
app.include_router(preview.router)
app.include_router(email_integration.router)
app.include_router(url.router)
app.include_router(email.router)
app.include_router(screenshot.router)
app.include_router(history.router)
app.include_router(dashboard.router)
app.include_router(advanced_learning.router)
app.include_router(advanced_domain.router)
app.include_router(advanced_reports.router)
app.include_router(advanced_smart_alerts.router)
app.include_router(advanced_audit.router)
app.include_router(advanced_compare.router)
app.include_router(advanced_recommendations.router)

@app.get("/")
def read_root():
    return {
        "platform": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "Online",
        "docs": "/docs",
        "description": settings.APP_DESCRIPTION
    }

# Seed realistic demonstration data if database is fresh
def seed_demo_data():
    db = SessionLocal()
    try:
        count = db.query(VerificationHistory).count()
        if count == 0:
            demo_items = [
                {
                    "type": "url",
                    "input_value": "http://paypa1-security-verification.account-update.xyz/login?redirect=bank",
                    "risk_score": 85,
                    "trust_score": 15,
                    "risk_level": "High Risk",
                    "result": "Potentially suspicious",
                    "reasons": json.dumps([
                        {"factor": "Missing HTTPS Encryption", "impact": "Medium", "score_contribution": 20, "explanation": "The link uses unencrypted plain HTTP."},
                        {"factor": "High-Abuse Top-Level Domain (.xyz)", "impact": "Medium", "score_contribution": 20, "explanation": "The TLD .xyz has high spam ratios."},
                        {"factor": "Security-Sensitive Keywords", "impact": "High", "score_contribution": 20, "explanation": "Contains keywords: login, security, verification, update."},
                        {"factor": "Brand Impersonation Target (Paypal)", "impact": "High", "score_contribution": 25, "explanation": "Contains 'paypal' typo-squatting lookalike without official domain."}
                    ]),
                    "indicators": json.dumps([
                        {"name": "HTTPS Security", "status": "warning", "details": "Unencrypted connection (HTTP)"},
                        {"name": "Domain Structure", "status": "danger", "details": "Multiple chained subdomains"},
                        {"name": "Suspicious Keywords", "status": "danger", "details": "login, security, update"}
                    ]),
                    "recommendation": "High caution advised: Do not enter passwords, OTPs, or payment details. Navigate to PayPal directly through official channels.",
                    "created_at": datetime.utcnow() - timedelta(days=2, hours=3)
                },
                {
                    "type": "url",
                    "input_value": "https://www.github.com/security/advisories",
                    "risk_score": 0,
                    "trust_score": 100,
                    "risk_level": "Low Risk",
                    "result": "No obvious risk indicators",
                    "reasons": json.dumps([]),
                    "indicators": json.dumps([
                        {"name": "HTTPS Security", "status": "safe", "details": "TLS encrypted connection"},
                        {"name": "Domain Structure", "status": "safe", "details": "github.com (valid)"},
                        {"name": "URL Shortener", "status": "safe", "details": "Direct destination visible"}
                    ]),
                    "recommendation": "No immediate high-risk indicators detected. Safe to proceed with normal caution.",
                    "created_at": datetime.utcnow() - timedelta(days=1, hours=5)
                },
                {
                    "type": "email",
                    "input_value": "support-alert9481@mailinator.com",
                    "risk_score": 75,
                    "trust_score": 25,
                    "risk_level": "High Risk",
                    "result": "Potentially suspicious",
                    "reasons": json.dumps([
                        {"factor": "Disposable Email Domain", "impact": "High", "score_contribution": 35, "explanation": "The sender originates from a disposable temporary email service."},
                        {"factor": "High Numeric Density in Username", "impact": "Medium", "score_contribution": 15, "explanation": "Username features multiple trailing digits typical of automated bots."},
                        {"factor": "Urgent / Coercive Language", "impact": "High", "score_contribution": 20, "explanation": "Subject line triggers urgency: immediate action required."}
                    ]),
                    "indicators": json.dumps([
                        {"name": "Email Format", "status": "safe", "details": "Valid RFC 5322 structure"},
                        {"name": "Domain Legitimacy", "status": "danger", "details": "Disposable email provider detected"},
                        {"name": "SPF Record", "status": "warning", "details": "NOT CHECKED (Prototype)"}
                    ]),
                    "recommendation": "Potential Phishing Alert: Do NOT click links or provide credentials. Flag as spam.",
                    "created_at": datetime.utcnow() - timedelta(hours=14)
                },
                {
                    "type": "screenshot",
                    "input_value": "urgent_bank_warning.png",
                    "risk_score": 65,
                    "trust_score": 35,
                    "risk_level": "High Risk",
                    "result": "Potentially suspicious",
                    "reasons": json.dumps([
                        {"factor": "Account Suspension Alert", "impact": "High", "score_contribution": 20, "explanation": "Threatens imminent freezing of user account."},
                        {"factor": "Credential Request in Visual UI", "impact": "High", "score_contribution": 25, "explanation": "Interface prompts user to submit password or secret key."},
                        {"factor": "One-Time Password / OTP Prompt", "impact": "High", "score_contribution": 20, "explanation": "Visual prompt demanding 2FA verification code."}
                    ]),
                    "indicators": json.dumps([
                        {"name": "Visual Phishing Patterns", "status": "danger", "details": "Credential harvesting detected"},
                        {"name": "Scam Keyword Triggers", "status": "danger", "details": "3 suspicious trigger phrases"},
                        {"name": "OCR Pipeline", "status": "safe", "details": "Processed via Optical Engine"}
                    ]),
                    "recommendation": "High-Risk Content Detected: Visual prompt demands credentials and OTP. Do not enter confidential data.",
                    "created_at": datetime.utcnow() - timedelta(hours=6)
                },
                {
                    "type": "url",
                    "input_value": "https://bit.ly/3x8K9m2",
                    "risk_score": 35,
                    "trust_score": 65,
                    "risk_level": "Medium Risk",
                    "result": "Needs caution",
                    "reasons": json.dumps([
                        {"factor": "URL Shortening Service", "impact": "Medium", "score_contribution": 20, "explanation": "The link uses a shortening service that obscures the ultimate destination."},
                        {"factor": "Elevated URL Length", "impact": "Low", "score_contribution": 10, "explanation": "Masked destination could redirect to unverified host."}
                    ]),
                    "indicators": json.dumps([
                        {"name": "HTTPS Security", "status": "safe", "details": "TLS encrypted connection"},
                        {"name": "URL Shortener", "status": "warning", "details": "Shortener detected (bit.ly)"}
                    ]),
                    "recommendation": "Exercise caution: The link is masked using a URL shortener. Unmask the URL before visiting.",
                    "created_at": datetime.utcnow() - timedelta(hours=2)
                }
            ]

            for d in demo_items:
                db_item = VerificationHistory(
                    type=d["type"],
                    input_value=d["input_value"],
                    risk_score=d["risk_score"],
                    trust_score=d["trust_score"],
                    risk_level=d["risk_level"],
                    result=d["result"],
                    reasons=d["reasons"],
                    indicators=d["indicators"],
                    recommendation=d["recommendation"],
                    created_at=d["created_at"]
                )
                db.add(db_item)

            # Seed Security Events
            events = [
                SecurityEvent(
                    title="Active Phishing Campaign Detected",
                    severity="High",
                    category="Phishing",
                    details="Surge in disposable email domains targeting banking credentials observed.",
                    timestamp=datetime.utcnow() - timedelta(hours=3)
                ),
                SecurityEvent(
                    title="Suspicious Shortener Pattern",
                    severity="Medium",
                    category="Suspicious URL",
                    details="Detected automated redirect chains through bit.ly shorteners.",
                    timestamp=datetime.utcnow() - timedelta(hours=9)
                ),
                SecurityEvent(
                    title="Analysis Engine Heuristic Model Synced",
                    severity="Info",
                    category="System",
                    details="15 URL heuristics and NLP regex rule tables active and verified.",
                    timestamp=datetime.utcnow() - timedelta(days=1)
                )
            ]
            for ev in events:
                db.add(ev)

            # Seed User
            default_user = User(
                username="cyber_analyst_01",
                email="analyst@trustlayer.local",
                full_name="Chief Security Analyst",
                password_hash=hash_password("Analyst@2026!"),
                role="Lead Security Auditor"
            )
            db.add(default_user)
            db.commit()

        # Check and update existing cyber_analyst_01 user if password_hash is missing
        analyst = db.query(User).filter(User.username == "cyber_analyst_01").first()
        if analyst and not analyst.password_hash:
            analyst.password_hash = hash_password("Analyst@2026!")
            analyst.email = analyst.email or "analyst@trustlayer.local"
            analyst.full_name = analyst.full_name or "Chief Security Analyst"
            db.commit()

        # Seed initial Threat Alerts if table is empty
        alert_count = db.query(ThreatAlert).count()
        if alert_count == 0:
            initial_alerts = [
                ThreatAlert(
                    title="High-Confidence Banking Phishing Intercepted",
                    severity="Critical",
                    category="Phishing",
                    risk_score=85,
                    reasons=json.dumps([
                        {"factor": "Brand Impersonation Target (Paypal)", "impact": "High", "score_contribution": 25, "explanation": "Typo-squatting domain attempting to mimic paypal.com"},
                        {"factor": "Security Sensitive Action", "impact": "High", "score_contribution": 20, "explanation": "Target form harvests credentials and redirects to banking portal."}
                    ]),
                    recommended_action="Blocked destination. Do not click links or provide credentials.",
                    is_read=0,
                    source="url",
                    created_at=datetime.utcnow() - timedelta(hours=2)
                ),
                ThreatAlert(
                    title="Suspicious Shortener Vector Flagged",
                    severity="Medium",
                    category="Suspicious URL",
                    risk_score=35,
                    reasons=json.dumps([
                        {"factor": "URL Shortener Masking", "impact": "Medium", "score_contribution": 20, "explanation": "bit.ly link conceals destination hostname."}
                    ]),
                    recommended_action="Exercise caution: Unmask shortener URL before proceeding.",
                    is_read=0,
                    source="url",
                    created_at=datetime.utcnow() - timedelta(hours=6)
                ),
                ThreatAlert(
                    title="Disposable Domain Mail Vector",
                    severity="High",
                    category="Email Security",
                    risk_score=75,
                    reasons=json.dumps([
                        {"factor": "Disposable Temporary Email", "impact": "High", "score_contribution": 35, "explanation": "Sender originates from mailinator disposable infrastructure."}
                    ]),
                    recommended_action="Do not respond or open attachments. Quarantine message.",
                    is_read=1,
                    source="email",
                    created_at=datetime.utcnow() - timedelta(days=1)
                )
            ]
            for a in initial_alerts:
                db.add(a)
            db.commit()

        # Seed initial demo email account if none
        email_acc_count = db.query(EmailAccount).count()
        if email_acc_count == 0:
            demo_acc = EmailAccount(
                provider="microsoft",
                email_address="analyst.sandbox@outlook-demo.com",
                status="demo_mode",
                scopes="Mail.Read,Mail.ReadWrite,offline_access",
                connected_at=datetime.utcnow() - timedelta(days=3),
                last_synced_at=datetime.utcnow()
            )
            db.add(demo_acc)
            db.commit()

    finally:
        db.close()

seed_demo_data()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
