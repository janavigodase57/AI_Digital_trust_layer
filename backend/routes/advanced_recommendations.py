import json
from collections import Counter
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from advanced_database import get_readonly_trust_db
from models import VerificationHistory

router = APIRouter(prefix="/api/advanced/recommendations", tags=["Advanced - Security Recommendations Center"])


PLAYBOOK_GUIDES = [
    {
        "id": "password-safety",
        "category": "Password Safety",
        "title": "Use Unique Long Passphrases & Zero Reuse Across Portals",
        "why_displayed": "Core defense against credential-stuffing and phishing form submissions.",
        "steps": [
            "Generate unique 14+ character passphrases per service via a password manager.",
            "Never enter primary email or banking passwords into links opened from SMS or unverified emails.",
            "Rotate credentials immediately if a login page later turns out to be a lookalike domain."
        ]
    },
    {
        "id": "otp-safety",
        "category": "OTP & MFA Safety",
        "title": "Protect One-Time Passwords & Guard Against MFA Fatigue",
        "why_displayed": "Modern phishing kits explicitly solicit OTPs and push-notification approvals.",
        "steps": [
            "Never read or type an OTP onto a third-party verification page reached through an urgent alert.",
            "Prefer FIDO2 security keys or passkeys (origin-bound, immune to lookalike phishing domains).",
            "Deny unexpected authenticator push prompts and report them immediately."
        ]
    },
    {
        "id": "phishing-awareness",
        "category": "Phishing Awareness",
        "title": "Inspect Registered Domains From Right-to-Left Before Clicking",
        "why_displayed": "Social engineering exploits artificial time pressure and subdomain tricks.",
        "steps": [
            "Identify the two domain labels immediately preceding the first single '/' (e.g. paypal.com).",
            "Treat countdowns ('24 hours', 'Account Suspended') as strong coercion signals.",
            "Navigate independently via official bookmarks rather than embedded email links."
        ]
    },
    {
        "id": "account-protection",
        "category": "Account Protection",
        "title": "Harden Recovery Channels & Monitor Account Sign-In Activity",
        "why_displayed": "Reduces blast radius even if an initial lure bypasses user caution.",
        "steps": [
            "Lock SIM porting with your mobile carrier to prevent SMS OTP hijacking.",
            "Audit OAuth app permissions and revoke untrusted third-party mailbox integrations.",
            "Enable login alerts and review recovery email/phone settings quarterly."
        ]
    }
]


@router.get("")
def get_personalized_recommendations(trust_db: Session = Depends(get_readonly_trust_db)):
    """
    Inspects verification history in READ-ONLY mode and tailors security recommendations
    tied transparently to observed risk indicators.
    """
    records = trust_db.query(VerificationHistory).order_by(VerificationHistory.created_at.desc()).limit(100).all()

    factor_counter: Counter = Counter()
    high_risk_total = 0

    for rec in records:
        if "high" in (rec.risk_level or "").lower():
            high_risk_total += 1
        try:
            reasons = json.loads(rec.reasons) if rec.reasons else []
        except Exception:
            reasons = []
        for r in reasons:
            name = r.get("factor", "") if isinstance(r, dict) else str(r)
            if name:
                factor_counter[name] += 1

    personalized = []

    def match_count(*keywords: str) -> int:
        total = 0
        for fname, cnt in factor_counter.items():
            low = fname.lower()
            if any(k in low for k in keywords):
                total += cnt
        return total

    https_hits = match_count("https", "unencrypted")
    if https_hits > 0:
        personalized.append({
            "id": "rec-https",
            "priority": "High",
            "title": "Enforce HTTPS-Only Connections Before Submitting Forms",
            "why_displayed": f"Triggered because {https_hits} inspected item(s) in your audit archive lacked HTTPS/TLS encryption.",
            "actions": [
                "Enable 'HTTPS-Only Mode' in your browser security settings.",
                "Abort any login or payment workflow if the URL begins with plain http://."
            ]
        })

    brand_hits = match_count("brand", "impersonation", "typo")
    if brand_hits > 0:
        personalized.append({
            "id": "rec-brand",
            "priority": "Critical",
            "title": "Verify Brand Lookalikes via Safe Link Preview First",
            "why_displayed": f"Triggered because {brand_hits} recent detection(s) exhibited brand impersonation or typosquatting patterns.",
            "actions": [
                "Inspect suspicious links in Safe Link Preview before visiting.",
                "Cross-check banking or cloud login alerts by opening a fresh tab and typing the official domain manually."
            ]
        })

    cred_otp_hits = match_count("credential", "password", "otp", "2fa")
    if cred_otp_hits > 0:
        personalized.append({
            "id": "rec-cred-otp",
            "priority": "Critical",
            "title": "Zero-Tolerance Guardrail Against OTP & Credential Harvesting",
            "why_displayed": f"Triggered because {cred_otp_hits} email/screenshot indicator(s) solicited passwords or one-time verification codes.",
            "actions": [
                "Adopt phishing-resistant MFA (hardware keys or passkeys) where available.",
                "Never share SMS or authenticator codes with support links or urgent popups."
            ]
        })

    disposable_hits = match_count("disposable", "urgent", "coercive", "suspension")
    if disposable_hits > 0:
        personalized.append({
            "id": "rec-disposable",
            "priority": "High",
            "title": "Quarantine Disposable-Domain & Urgent Coercion Emails",
            "why_displayed": f"Triggered because {disposable_hits} indicator(s) involved disposable mail services or artificial urgency lures.",
            "actions": [
                "Use the Email Protection Integration quarantine workflow instead of replying or clicking.",
                "Educate team members via the Cyber Awareness Learning Center."
            ]
        })

    shortener_hits = match_count("shortener", "redirect", "tld", "ip address")
    if shortener_hits > 0:
        personalized.append({
            "id": "rec-obfuscation",
            "priority": "Medium",
            "title": "Unmask Shorteners, Redirects & High-Abuse TLDs Before Opening",
            "why_displayed": f"Triggered because {shortener_hits} analyzed URL(s) used link shorteners, open redirects, raw IPs, or high-abuse TLDs.",
            "actions": [
                "Paste shortened links into Advanced Domain Intelligence to inspect structural parameters offline.",
                "Verify query strings for hidden redirect parameters (`?redirect=`, `?next=`)."
            ]
        })

    if not personalized:
        personalized.append({
            "id": "rec-baseline",
            "priority": "Info",
            "title": "Maintain Proactive Cyber Hygiene Across All Workflows",
            "why_displayed": "Shown as baseline defense guidance across your verification workspace.",
            "actions": [
                "Continue pre-screening unknown links with Safe Link Preview.",
                "Complete Advanced difficulty challenges in the Cyber Awareness Learning Center."
            ]
        })

    return {
        "analyzed_records_inspected": len(records),
        "high_risk_records_observed": high_risk_total,
        "top_detected_indicators": [
            {"factor": name, "count": count} for name, count in factor_counter.most_common(6)
        ],
        "personalized_recommendations": personalized,
        "playbook_guides": PLAYBOOK_GUIDES
    }
