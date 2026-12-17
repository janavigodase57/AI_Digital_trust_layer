from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from datetime import datetime
from database import Base

class VerificationHistory(Base):
    __tablename__ = "verification_history"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=True, index=True)
    type = Column(String(50), nullable=False, index=True)  # url, email, screenshot
    input_value = Column(Text, nullable=False)
    risk_score = Column(Integer, nullable=False)  # 0 to 100
    trust_score = Column(Integer, nullable=False)  # 100 - risk_score
    risk_level = Column(String(50), nullable=False)  # Low Risk, Medium Risk, High Risk
    result = Column(String(100), nullable=False)  # e.g., Potentially suspicious, Needs caution, No obvious risk indicators
    reasons = Column(Text, nullable=False)  # JSON-encoded array of explainable reasons
    indicators = Column(Text, nullable=True)  # JSON-encoded security indicators breakdown
    recommendation = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String(100), unique=True, nullable=False, index=True)
    email = Column(String(150), unique=True, nullable=True, index=True)
    password_hash = Column(String(255), nullable=True)
    full_name = Column(String(150), nullable=True)
    role = Column(String(50), default="Security Analyst")
    created_at = Column(DateTime, default=datetime.utcnow)

class SecurityEvent(Base):
    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False)
    severity = Column(String(50), nullable=False)  # High, Medium, Low, Info
    category = Column(String(100), nullable=False)  # Phishing, Suspicious URL, Impersonation, System
    details = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

class ThreatAlert(Base):
    __tablename__ = "threat_alerts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=True, index=True)
    verification_id = Column(Integer, nullable=True)
    title = Column(String(200), nullable=False)
    severity = Column(String(50), nullable=False)  # Critical, High, Medium, Low, Info
    category = Column(String(100), nullable=False)  # Phishing, Impersonation, Suspicious URL, Malicious Content, System
    risk_score = Column(Integer, nullable=False, default=0)
    reasons = Column(Text, nullable=True)  # JSON array
    recommended_action = Column(Text, nullable=False)
    is_read = Column(Integer, default=0)  # 0 = unread, 1 = read
    source = Column(String(50), default="manual_scan")  # url, email, screenshot, email_integration, safe_preview
    created_at = Column(DateTime, default=datetime.utcnow)

class EmailAccount(Base):
    __tablename__ = "email_accounts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=True, index=True)
    provider = Column(String(50), nullable=False)  # "microsoft" or "google"
    email_address = Column(String(150), nullable=False)
    status = Column(String(50), default="connected")  # connected, demo_mode, disconnected
    scopes = Column(String(255), nullable=True)
    connected_at = Column(DateTime, default=datetime.utcnow)
    last_synced_at = Column(DateTime, default=datetime.utcnow)

class QuarantinedEmail(Base):
    __tablename__ = "quarantined_emails"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, nullable=True, index=True)
    message_id = Column(String(100), nullable=False)
    sender = Column(String(200), nullable=False)
    subject = Column(String(300), nullable=False)
    body_snippet = Column(Text, nullable=True)
    risk_score = Column(Integer, nullable=False)
    risk_level = Column(String(50), nullable=False)
    reasons = Column(Text, nullable=True)  # JSON array
    quarantined_action = Column(String(50), default="quarantine")  # "quarantine" or "junk"
    status = Column(String(50), default="quarantined")  # "quarantined" or "restored"
    quarantined_at = Column(DateTime, default=datetime.utcnow)
