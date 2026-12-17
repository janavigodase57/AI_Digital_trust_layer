import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
from models import VerificationHistory, SecurityEvent
from schemas import DashboardStats, SystemHealth
from config import settings

router = APIRouter(prefix="/api", tags=["Dashboard & System"])

@router.get("/dashboard/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total = db.query(VerificationHistory).count()
    low_risk = db.query(VerificationHistory).filter(VerificationHistory.risk_level.ilike("%low%")).count()
    medium_risk = db.query(VerificationHistory).filter(VerificationHistory.risk_level.ilike("%medium%")).count()
    high_risk = db.query(VerificationHistory).filter(VerificationHistory.risk_level.ilike("%high%")).count()

    low_pct = round((low_risk / total * 100), 1) if total > 0 else 0.0
    med_pct = round((medium_risk / total * 100), 1) if total > 0 else 0.0
    high_pct = round((high_risk / total * 100), 1) if total > 0 else 0.0

    # Type distribution
    url_count = db.query(VerificationHistory).filter(VerificationHistory.type == "url").count()
    email_count = db.query(VerificationHistory).filter(VerificationHistory.type == "email").count()
    screenshot_count = db.query(VerificationHistory).filter(VerificationHistory.type == "screenshot").count()

    # 7-day activity timeline
    daily_activity = []
    today = datetime.utcnow().date()
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        next_day = day + timedelta(days=1)
        count = db.query(VerificationHistory).filter(
            VerificationHistory.created_at >= datetime.combine(day, datetime.min.time()),
            VerificationHistory.created_at < datetime.combine(next_day, datetime.min.time())
        ).count()
        daily_activity.append({
            "date": day.strftime("%b %d"),
            "count": count
        })

    # Recent verifications (last 5)
    recent_items = db.query(VerificationHistory).order_by(VerificationHistory.created_at.desc()).limit(5).all()
    recent_verifications = []
    for item in recent_items:
        try:
            reasons_list = json.loads(item.reasons) if item.reasons else []
        except Exception:
            reasons_list = []
        try:
            indicators_list = json.loads(item.indicators) if item.indicators else []
        except Exception:
            indicators_list = []
        recent_verifications.append({
            "id": item.id,
            "type": item.type,
            "input_value": item.input_value,
            "risk_score": item.risk_score,
            "trust_score": item.trust_score,
            "risk_level": item.risk_level,
            "result": item.result,
            "reasons": reasons_list,
            "indicators": indicators_list,
            "recommendation": item.recommendation,
            "created_at": item.created_at
        })

    # Recent security events (alerts)
    events = db.query(SecurityEvent).order_by(SecurityEvent.timestamp.desc()).limit(4).all()
    recent_alerts = [
        {
            "id": e.id,
            "title": e.title,
            "severity": e.severity,
            "category": e.category,
            "details": e.details,
            "timestamp": e.timestamp.strftime("%Y-%m-%d %H:%M")
        }
        for e in events
    ]

    return {
        "total_verifications": total,
        "low_risk_count": low_risk,
        "medium_risk_count": medium_risk,
        "high_risk_count": high_risk,
        "low_risk_percentage": low_pct,
        "medium_risk_percentage": med_pct,
        "high_risk_percentage": high_pct,
        "type_distribution": {
            "urls": url_count,
            "emails": email_count,
            "screenshots": screenshot_count
        },
        "daily_activity": daily_activity,
        "recent_verifications": recent_verifications,
        "recent_alerts": recent_alerts
    }

@router.get("/health", response_model=SystemHealth)
def get_health(db: Session = Depends(get_db)):
    try:
        # Check database connectivity
        db.execute(func.now())
        db_status = "Connected (SQLite)"
    except Exception:
        db_status = "Disconnected"

    return {
        "status": "Operational",
        "backend_status": "Active (FastAPI)",
        "database_status": db_status,
        "analysis_engine_status": "Ready (Deterministic Rule Engine)",
        "version": settings.APP_VERSION,
        "timestamp": datetime.utcnow()
    }
