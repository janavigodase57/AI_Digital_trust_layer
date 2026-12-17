from typing import List
from schemas import RiskFactor

class RecommendationEngine:
    @staticmethod
    def generate_recommendation(analysis_type: str, risk_level: str, factors: List[RiskFactor]) -> str:
        """
        Produces context-aware, actionable advice tailored to the specific content type
        and observed threat indicators, maintaining strict professional cybersecurity terminology.
        """
        factor_names = [f.factor.lower() for f in factors]
        
        if analysis_type == "url":
            if risk_level == "High Risk":
                advice = [
                    "High caution advised: Do not enter passwords, OTPs, credentials, or payment details on this site."
                ]
                if any("shortener" in f for f in factor_names):
                    advice.append("This link is masked using a URL shortener; expand the destination before proceeding.")
                if any("ip address" in f for f in factor_names):
                    advice.append("Legitimate services rarely use direct IP addresses for web hosting.")
                if any("https" in f for f in factor_names):
                    advice.append("Communication with this server is unencrypted and vulnerable to eavesdropping.")
                advice.append("If this link was received via email or SMS, navigate to the official platform independently.")
                return " ".join(advice)
            elif risk_level == "Medium Risk":
                return (
                    "Exercise caution: The URL shows atypical structural patterns or redirects. "
                    "Verify the domain ownership and do not supply confidential credentials unless you can confirm authenticity."
                )
            else:
                return (
                    "No immediate high-risk indicators detected in this URL. "
                    "However, always practice standard digital hygiene and verify the address bar before entering credentials."
                )

        elif analysis_type == "email":
            if risk_level == "High Risk":
                return (
                    "Potential Phishing Alert: This message exhibits classic social engineering tactics. "
                    "Do NOT click any embedded links, do NOT download attachments, and never share passwords or OTP verification codes. "
                    "Report this email to your organization's security team or flag it as spam."
                )
            elif risk_level == "Medium Risk":
                return (
                    "Suspicious Communication: The sender address or messaging pattern warrants extra caution. "
                    "Check the sender's exact email domain against official channels and avoid performing urgent financial or account actions."
                )
            else:
                return (
                    "Standard verification clear: The email structure and sender domain appear typical with no coercive phishing flags detected. "
                    "Continue standard caution with unexpected attachments."
                )

        elif analysis_type == "screenshot":
            if risk_level == "High Risk":
                return (
                    "High-Risk Content Detected: The visual content contains urgent call-to-actions, credential requests, or suspicious links. "
                    "Do not call unverified support numbers, scan unsolicited QR codes, or submit login data based on this image."
                )
            elif risk_level == "Medium Risk":
                return (
                    "Caution Recommended: Indicators in this screenshot resemble promotional pressure or unverified security notices. "
                    "Cross-check directly on the provider's official portal."
                )
            else:
                return (
                    "Visual scan complete: No high-risk fraudulent triggers, credential harvesting banners, or scam patterns identified in this screenshot."
                )

        return "Exercise standard digital security caution."

recommendation_engine = RecommendationEngine()
