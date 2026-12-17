from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime
from advanced_database import AdvBase


class LearningProgress(AdvBase):
    """Stores interactive Cyber Awareness quiz attempts & mastery in advanced_security.db."""
    __tablename__ = "learning_progress"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    learner_key = Column(String(120), nullable=False, index=True)  # e.g. user:<username> or guest:<session>
    difficulty = Column(String(40), nullable=False)  # Beginner, Intermediate, Advanced
    category = Column(String(60), nullable=False, default="Mixed")
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    score_percentage = Column(Integer, nullable=False)
    details_json = Column(Text, nullable=True)  # Non-sensitive breakdown of answered question IDs
    completed_at = Column(DateTime, default=datetime.utcnow)


class SmartAlertRecord(AdvBase):
    """Stores new smart alerts and read/unread state separately from original trust_layer.db."""
    __tablename__ = "smart_alerts"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    origin_alert_id = Column(Integer, nullable=True, index=True)  # Links read-only baseline alert if cloned/tracked
    title = Column(String(220), nullable=False)
    severity = Column(String(40), nullable=False, index=True)  # Critical, High, Medium, Low
    vector_type = Column(String(40), nullable=False, index=True)  # url, email, screenshot
    risk_score = Column(Integer, nullable=False, default=0)
    explanation = Column(Text, nullable=False)
    reasons_json = Column(Text, nullable=True)
    recommended_action = Column(Text, nullable=False)
    is_read = Column(Integer, default=0)  # 0 = unread, 1 = read
    target_masked = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class SmartAlertReadOverride(AdvBase):
    """Tracks read/dismissed states for read-only legacy alerts from trust_layer.db without modifying it."""
    __tablename__ = "smart_alert_read_overrides"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    legacy_alert_id = Column(Integer, unique=True, nullable=False, index=True)
    is_read = Column(Integer, default=1)
    is_dismissed = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow)


class SecurityAuditLog(AdvBase):
    """Separate immutable-style audit log in advanced_security.db (never stores secrets/tokens/passwords)."""
    __tablename__ = "security_audit_logs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    actor = Column(String(120), nullable=False, index=True)
    event_type = Column(String(80), nullable=False, index=True)  # AUTH_LOGIN, AUTH_SIGNUP, AUTH_LOGOUT, PDF_EXPORT, etc.
    module = Column(String(80), nullable=False)
    status = Column(String(40), nullable=False, default="SUCCESS")  # SUCCESS, WARNING, BLOCKED, INFO
    summary = Column(Text, nullable=False)
    metadata_json = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
