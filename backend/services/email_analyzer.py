import re
from typing import List, Dict, Any
from schemas import RiskFactor, SecurityIndicator
from services.risk_engine import risk_engine
from services.recommendation_engine import recommendation_engine

FREE_EMAIL_PROVIDERS = {
    "gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com", "protonmail.com", "icloud.com"
}

DISPOSABLE_EMAIL_PROVIDERS = {
    "mailinator.com", "tempmail.com", "10minutemail.com", "guerrillamail.com", "trashmail.com", "throwaway.email"
}

INSTITUTION_KEYWORDS = [
    "paypal", "bank", "chase", "apple", "netflix", "amazon", "microsoft", "support", "security", "billing", "irs", "customs"
]

URGENT_PHRASES = [
    "immediate action required", "urgent", "account will be suspended", "within 24 hours",
    "act now", "temporary hold", "unauthorized login", "critical security alert"
]

CREDENTIAL_PHRASES = [
    "enter your password", "confirm your pin", "send password", "provide your credentials",
    "verify your login", "update your billing information", "reset your security credentials"
]

OTP_PHRASES = [
    "one-time password", "otp", "verification code", "share your code", "two-factor code", "mfa code"
]

REWARD_PHRASES = [
    "you have won", "claim your prize", "lottery winner", "congratulations", "bonus reward", "inheritance claim"
]

class EmailAnalyzer:
    @staticmethod
    def analyze(sender_email: str, subject: str = "", body: str = "") -> Dict[str, Any]:
        sender_clean = sender_email.strip().lower()
        subject_clean = (subject or "").strip().lower()
        body_clean = (body or "").strip().lower()
        full_content = f"{subject_clean} {body_clean}"

        factors: List[RiskFactor] = []
        indicators: List[SecurityIndicator] = []

        # 1. Email Format Validation
        email_pattern = r'^[a-zA-Z0-9_.+-]+@([a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+)$'
        match = re.match(email_pattern, sender_clean)

        if not match:
            factors.append(RiskFactor(
                factor="Invalid Sender Email Syntax",
                impact="High",
                score_contribution=30,
                explanation="The sender address deviates from valid RFC 5322 email formatting."
            ))
            indicators.append(SecurityIndicator(
                name="Email Format",
                status="danger",
                details="Malformed email address syntax"
            ))
            username = sender_clean
            domain = ""
        else:
            username = sender_clean.split("@")[0]
            domain = match.group(1)
            indicators.append(SecurityIndicator(
                name="Email Format",
                status="safe",
                details="Valid RFC 5322 structure"
            ))

        # 2. Disposable / Temporary Email Domain Check
        is_disposable = domain in DISPOSABLE_EMAIL_PROVIDERS
        if is_disposable:
            factors.append(RiskFactor(
                factor="Disposable Email Domain",
                impact="High",
                score_contribution=35,
                explanation="The sender address originates from a temporary/throwaway email service commonly linked with spam."
            ))
            indicators.append(SecurityIndicator(
                name="Domain Legitimacy",
                status="danger",
                details="Disposable email provider detected"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="Domain Legitimacy",
                status="safe" if domain else "warning",
                details=f"Domain: {domain or 'Unknown'}"
            ))

        # 3. Free Email Provider Impersonation
        is_free = domain in FREE_EMAIL_PROVIDERS
        claims_institution = any(brand in sender_clean or brand in subject_clean for brand in INSTITUTION_KEYWORDS)
        if is_free and claims_institution:
            factors.append(RiskFactor(
                factor="Free Webmail Used for Institutional Communication",
                impact="High",
                score_contribution=25,
                explanation=f"Sender claims organization identity but uses a public webmail domain (@{domain}) instead of corporate infrastructure."
            ))
            indicators.append(SecurityIndicator(
                name="Sender Alignment",
                status="danger",
                details="Mismatched public webmail for institutional claim"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="Sender Alignment",
                status="safe",
                details="Standard domain classification"
            ))

        # 4. Unusual Digits in Sender Username
        digit_count = sum(c.isdigit() for c in username)
        if digit_count >= 4:
            factors.append(RiskFactor(
                factor="High Numeric Density in Username",
                impact="Medium",
                score_contribution=15,
                explanation="Username features multiple trailing digits, typical of automated bot generation."
            ))

        # 5. Urgent / Threatening Language
        urgent_matches = [phrase for phrase in URGENT_PHRASES if phrase in full_content]
        if urgent_matches:
            factors.append(RiskFactor(
                factor="Urgent / Coercive Language",
                impact="High",
                score_contribution=20,
                explanation=f"Message triggers psychological urgency: '{urgent_matches[0]}'."
            ))
            indicators.append(SecurityIndicator(
                name="Psychological Urgency",
                status="danger",
                details=f"Triggered: {urgent_matches[0]}"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="Psychological Urgency",
                status="safe",
                details="No abnormal urgency detected"
            ))

        # 6. Credential Harvesting Signals
        cred_matches = [phrase for phrase in CREDENTIAL_PHRASES if phrase in full_content]
        if cred_matches:
            factors.append(RiskFactor(
                factor="Credential Solicitation Pattern",
                impact="High",
                score_contribution=30,
                explanation="Content explicitly prompts for secret passwords, PINs, or credentials."
            ))
            indicators.append(SecurityIndicator(
                name="Credential Safety",
                status="danger",
                details="Explicit credential request"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="Credential Safety",
                status="safe",
                details="No credential harvesting language"
            ))

        # 7. OTP / 2FA Solicitation
        otp_matches = [phrase for phrase in OTP_PHRASES if phrase in full_content]
        if otp_matches:
            factors.append(RiskFactor(
                factor="One-Time Password (OTP) Solicitation",
                impact="High",
                score_contribution=30,
                explanation="Legitimate institutions never request two-factor OTP codes over email or messages."
            ))
            indicators.append(SecurityIndicator(
                name="OTP/MFA Safety",
                status="danger",
                details="OTP solicitation pattern"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="OTP/MFA Safety",
                status="safe",
                details="No OTP requests detected"
            ))

        # 8. Prize / Lottery / Reward Bait
        reward_matches = [phrase for phrase in REWARD_PHRASES if phrase in full_content]
        if reward_matches:
            factors.append(RiskFactor(
                factor="Financial / Reward Bait Indicator",
                impact="Medium",
                score_contribution=20,
                explanation=f"Contains deceptive reward triggers: '{reward_matches[0]}'."
            ))

        # Authentication Protocol Indicators (Realistic Prototype Explanation)
        indicators.append(SecurityIndicator(
            name="SPF Record",
            status="warning",
            details="NOT CHECKED (Prototype mode - DNS verification ready)"
        ))
        indicators.append(SecurityIndicator(
            name="DKIM Signature",
            status="warning",
            details="NOT CHECKED (Prototype mode - Public key verification ready)"
        ))
        indicators.append(SecurityIndicator(
            name="DMARC Policy",
            status="warning",
            details="NOT CHECKED (Prototype mode - Alignment policy ready)"
        ))

        # Compute Scores
        risk_score, trust_score, risk_level, result = risk_engine.calculate_score(factors)
        recommendation = recommendation_engine.generate_recommendation("email", risk_level, factors)

        breakdown = {
            "username": username,
            "domain": domain if domain else "(invalid)",
            "is_free_provider": is_free,
            "spf_status": "NOT CHECKED (Prototype)",
            "dkim_status": "NOT CHECKED (Prototype)",
            "dmarc_status": "NOT CHECKED (Prototype)",
            "domain_reputation": "Neutral / Unverified"
        }

        return {
            "type": "email",
            "input_value": sender_clean,
            "risk_score": risk_score,
            "trust_score": trust_score,
            "risk_level": risk_level,
            "result": result,
            "evidence": [f.dict() for f in factors],
            "indicators": [i.dict() for i in indicators],
            "recommendation": recommendation,
            "breakdown": breakdown
        }

email_analyzer = EmailAnalyzer()
