import re
from urllib.parse import urlparse, parse_qs, unquote
from typing import List, Dict, Any, Tuple
from schemas import RiskFactor, SecurityIndicator
from services.risk_engine import risk_engine
from services.recommendation_engine import recommendation_engine

# Known URL shorteners
SHORTENER_DOMAINS = {
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "cutt.ly", "ow.ly",
    "buff.ly", "rb.gy", "goo.gl", "rebrand.ly", "bl.ink", "tiny.cc"
}

# Suspicious / High-abuse TLDs
SUSPICIOUS_TLDS = {
    "xyz", "top", "buzz", "tk", "ml", "ga", "cf", "gq", "work", "date",
    "racing", "cam", "stream", "download", "link", "bid", "click", "country", "review"
}

# Suspicious keywords in domain or path
SUSPICIOUS_KEYWORDS = [
    "login", "verify", "secure", "account", "update", "banking", "billing",
    "signin", "wallet", "confirm", "recovery", "auth", "credential", "suspend",
    "claim", "prize", "refund", "password", "support-desk"
]

# Major brand names often impersonated in phishing
TARGET_BRANDS = [
    "paypal", "apple", "google", "microsoft", "netflix", "amazon", "chase",
    "bankofamerica", "wellsfargo", "facebook", "instagram", "whatsapp", "binance", "metamask"
]

class URLAnalyzer:
    @staticmethod
    def analyze(url_string: str) -> Dict[str, Any]:
        cleaned_url = url_string.strip()
        
        # Prepend scheme if missing for parsing
        if not re.match(r'^[a-zA-Z][a-zA-Z0-9+.-]*://', cleaned_url):
            parsed = urlparse("https://" + cleaned_url)
            has_explicit_scheme = False
        else:
            parsed = urlparse(cleaned_url)
            has_explicit_scheme = True

        protocol = parsed.scheme.lower() if has_explicit_scheme else "none (defaulted)"
        netloc = parsed.netloc.lower()
        path = parsed.path
        query = parsed.query

        # Extract domain & subdomain
        # Remove user:pass or port if present
        host = netloc.split("@")[-1].split(":")[0]
        domain_parts = host.split(".")
        
        if len(domain_parts) >= 2:
            tld = domain_parts[-1]
            sld = domain_parts[-2]
            domain = f"{sld}.{tld}"
            subdomains = ".".join(domain_parts[:-2]) if len(domain_parts) > 2 else ""
        else:
            tld = ""
            domain = host
            subdomains = ""

        factors: List[RiskFactor] = []
        indicators: List[SecurityIndicator] = []

        # 1. URL Syntax Check
        is_valid_syntax = bool(re.match(r'^(https?://)?[a-zA-Z0-9.-]+(\.[a-zA-Z]{2,})?(:[0-9]+)?(/.*)?$', cleaned_url))
        if not is_valid_syntax:
            factors.append(RiskFactor(
                factor="Atypical URL Syntax",
                impact="Medium",
                score_contribution=15,
                explanation="The input string departs from standard RFC URL format specifications."
            ))
            indicators.append(SecurityIndicator(
                name="URL Syntax",
                status="warning",
                details="Malformed or atypical URI structure"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="URL Syntax",
                status="safe",
                details="Compliant URI formatting"
            ))

        # 2. HTTPS Availability
        is_https = parsed.scheme.lower() == "https"
        if not is_https:
            factors.append(RiskFactor(
                factor="Missing HTTPS Encryption",
                impact="Medium",
                score_contribution=20,
                explanation="The link uses unencrypted plain HTTP or lacks TLS. Transmitted data can be intercepted."
            ))
            indicators.append(SecurityIndicator(
                name="HTTPS Security",
                status="warning",
                details="Unencrypted connection (HTTP)"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="HTTPS Security",
                status="safe",
                details="TLS encrypted connection"
            ))

        # 3. IP Address Hostname
        is_ip_address = bool(re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$', host))
        if is_ip_address:
            factors.append(RiskFactor(
                factor="Direct IP Address Hostname",
                impact="High",
                score_contribution=25,
                explanation="The destination connects directly to an IP address rather than a verified registered domain."
            ))
            indicators.append(SecurityIndicator(
                name="IP Address",
                status="danger",
                details="Uses raw IP address instead of registered domain"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="IP Address",
                status="safe",
                details="Uses standard domain name"
            ))

        # 4. URL Shortener Detection
        is_shortener = host in SHORTENER_DOMAINS or any(host.endswith("." + s) for s in SHORTENER_DOMAINS)
        if is_shortener:
            factors.append(RiskFactor(
                factor="URL Shortening Service",
                impact="Medium",
                score_contribution=20,
                explanation="The link uses a shortening service that obscures the ultimate destination."
            ))
            indicators.append(SecurityIndicator(
                name="URL Shortener",
                status="warning",
                details=f"Shortener detected ({host})"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="URL Shortener",
                status="safe",
                details="Direct destination visible"
            ))

        # 5. @ Symbol in URL (credential/userinfo trick)
        if "@" in netloc or "@" in cleaned_url.split("?")[0]:
            factors.append(RiskFactor(
                factor="@ Symbol in URL Authority",
                impact="High",
                score_contribution=25,
                explanation="The '@' symbol in a URL structure can mislead users by hiding the real server identity."
            ))

        # 6. URL Length
        if len(cleaned_url) > 100:
            factors.append(RiskFactor(
                factor="Excessive URL Length",
                impact="Medium",
                score_contribution=15,
                explanation=f"Length is {len(cleaned_url)} characters. Abnormally long URLs are frequently used to hide payload tokens."
            ))
            indicators.append(SecurityIndicator(
                name="URL Length",
                status="warning",
                details=f"Extended length ({len(cleaned_url)} chars)"
            ))
        elif len(cleaned_url) > 75:
            factors.append(RiskFactor(
                factor="Elevated URL Length",
                impact="Low",
                score_contribution=10,
                explanation=f"URL is {len(cleaned_url)} characters long."
            ))
            indicators.append(SecurityIndicator(
                name="URL Length",
                status="warning",
                details=f"Moderate length ({len(cleaned_url)} chars)"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="URL Length",
                status="safe",
                details="Standard URL length"
            ))

        # 7. Excessive Subdomains
        subdomain_count = len(subdomains.split(".")) if subdomains else 0
        if subdomain_count > 2:
            factors.append(RiskFactor(
                factor="Excessive Subdomain Levels",
                impact="Medium",
                score_contribution=15,
                explanation=f"Detected {subdomain_count} nested subdomains ({subdomains}), common in phishing infrastructure."
            ))

        # 8. Suspicious TLD
        if tld in SUSPICIOUS_TLDS:
            factors.append(RiskFactor(
                factor=f"High-Abuse Top-Level Domain (.{tld})",
                impact="Medium",
                score_contribution=20,
                explanation=f"The top-level domain '.{tld}' has historically high abuse and spam ratios."
            ))

        # 9. Suspicious Keywords
        url_lower = cleaned_url.lower()
        matched_keywords = [kw for kw in SUSPICIOUS_KEYWORDS if kw in url_lower]
        if matched_keywords:
            weight = min(25, 10 * len(matched_keywords))
            factors.append(RiskFactor(
                factor="Security-Sensitive Keywords",
                impact="Medium" if weight <= 15 else "High",
                score_contribution=weight,
                explanation=f"URL includes targeted terms: {', '.join(matched_keywords[:4])}."
            ))
            indicators.append(SecurityIndicator(
                name="Suspicious Keywords",
                status="warning" if weight <= 15 else "danger",
                details=f"Found: {', '.join(matched_keywords[:3])}"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="Suspicious Keywords",
                status="safe",
                details="No high-risk keywords found"
            ))

        # 10. Brand Impersonation in Non-Official Domain
        for brand in TARGET_BRANDS:
            if brand in url_lower and not host.endswith(f"{brand}.com") and not host.endswith(f"{brand}.org"):
                factors.append(RiskFactor(
                    factor=f"Brand Impersonation Target ({brand.capitalize()})",
                    impact="High",
                    score_contribution=25,
                    explanation=f"Contains '{brand}' in host/path without matching the legitimate primary domain."
                ))
                break

        # 11. Hyphen Stacking & Suspicious Symbols
        hyphen_count = host.count("-")
        if hyphen_count >= 2:
            factors.append(RiskFactor(
                factor="Multiple Hyphens in Hostname",
                impact="Low",
                score_contribution=10,
                explanation="Phishing campaigns frequently chain hyphens to construct lookalike domain names."
            ))

        # 12. Unusual Numeric Characters in Domain
        digits_in_host = sum(c.isdigit() for c in host)
        if digits_in_host >= 4 and not is_ip_address:
            factors.append(RiskFactor(
                factor="High Digit Density in Hostname",
                impact="Low",
                score_contribution=10,
                explanation="The domain incorporates multiple numeric digits, commonly seen in automated throwaway domains."
            ))

        # 13. URL Encoded Characters Obfuscation
        if "%" in cleaned_url:
            factors.append(RiskFactor(
                factor="Hex-Encoded URL Characters",
                impact="Medium",
                score_contribution=15,
                explanation="Hexadecimal percent-encoding detected in URL string, possibly disguising destination paths."
            ))
            indicators.append(SecurityIndicator(
                name="Encoded Characters",
                status="warning",
                details="Percent-encoded sequences present"
            ))
        else:
            indicators.append(SecurityIndicator(
                name="Encoded Characters",
                status="safe",
                details="Clean ASCII encoding"
            ))

        # 14. Open Redirect Signatures
        redirect_params = ["url", "redirect", "next", "target", "dest", "return", "link"]
        parsed_qs = parse_qs(query)
        found_redirect_param = any(p in parsed_qs for p in redirect_params)
        if found_redirect_param:
            factors.append(RiskFactor(
                factor="Potential Open Redirect Parameter",
                impact="Medium",
                score_contribution=15,
                explanation="Query string contains redirect directives which can forward users to arbitrary endpoints."
            ))

        # 15. Domain Structure indicator
        domain_status = "safe"
        domain_detail = f"{domain} (valid)"
        if is_ip_address or tld in SUSPICIOUS_TLDS or hyphen_count >= 2:
            domain_status = "danger" if is_ip_address else "warning"
            domain_detail = f"{host} (requires scrutiny)"

        indicators.append(SecurityIndicator(
            name="Domain Structure",
            status=domain_status,
            details=domain_detail
        ))

        # Calculate Scores
        risk_score, trust_score, risk_level, result = risk_engine.calculate_score(factors)
        recommendation = recommendation_engine.generate_recommendation("url", risk_level, factors)

        breakdown = {
            "protocol": protocol,
            "domain": domain,
            "subdomain": subdomains if subdomains else "(none)",
            "path": path if path else "/",
            "query_params": query if query else "(none)",
            "tld": f".{tld}" if tld else "(none)"
        }

        return {
            "type": "url",
            "input_value": cleaned_url,
            "risk_score": risk_score,
            "trust_score": trust_score,
            "risk_level": risk_level,
            "result": result,
            "evidence": [f.dict() for f in factors],
            "indicators": [i.dict() for i in indicators],
            "recommendation": recommendation,
            "breakdown": breakdown
        }

url_analyzer = URLAnalyzer()
