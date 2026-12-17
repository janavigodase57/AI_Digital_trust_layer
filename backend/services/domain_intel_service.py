import re
from urllib.parse import urlparse, parse_qs
from typing import Dict, Any, List
from services.url_analyzer import url_analyzer, SHORTENER_DOMAINS, SUSPICIOUS_TLDS

SENSITIVE_PARAM_NAMES = {"token", "password", "passwd", "pwd", "otp", "secret", "key", "auth", "session"}


def inspect_domain_intelligence(raw_input: str) -> Dict[str, Any]:
    """
    Safely parses and evaluates domain/URL structural intelligence WITHOUT
    ever visiting, fetching, DNS-probing, or executing the destination.
    """
    cleaned = (raw_input or "").strip()
    if not cleaned:
        raise ValueError("URL or domain input cannot be empty.")

    has_scheme = bool(re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*://", cleaned))
    normalized = cleaned if has_scheme else f"https://{cleaned}"
    parsed = urlparse(normalized)

    protocol = parsed.scheme.lower() if has_scheme else "none (assumed https for parsing)"
    netloc = parsed.netloc.lower()
    has_userinfo_at = "@" in netloc
    host_port = netloc.split("@")[-1]
    host = host_port.split(":")[0]
    port = host_port.split(":")[1] if ":" in host_port else "default"

    parts = [p for p in host.split(".") if p]
    is_ipv4 = bool(re.match(r"^\d{1,3}(\.\d{1,3}){3}$", host))

    if is_ipv4:
        tld = "N/A (Direct IPv4)"
        registered_domain = host
        subdomain = "None"
    elif len(parts) >= 2:
        tld = parts[-1]
        registered_domain = f"{parts[-2]}.{parts[-1]}"
        subdomain = ".".join(parts[:-2]) if len(parts) > 2 else "None"
    else:
        tld = "Unknown"
        registered_domain = host
        subdomain = "None"

    # Extract query parameters safely with masking for sensitive keys
    raw_qs = parse_qs(parsed.query, keep_blank_values=True)
    query_params: List[Dict[str, str]] = []
    for k, vals in raw_qs.items():
        val_str = vals[0] if vals else ""
        if k.lower() in SENSITIVE_PARAM_NAMES and val_str:
            display_val = f"[MASKED ({len(val_str)} chars)]"
        else:
            display_val = val_str[:120]
        query_params.append({"key": k, "value": display_val})

    # Reuse deterministic URL analyzer without saving duplicate rows to trust_layer.db
    analysis = url_analyzer.analyze(cleaned)

    # Pattern checks
    is_punycode = "xn--" in host
    is_https = has_scheme and parsed.scheme.lower() == "https"
    is_shortener = registered_domain in SHORTENER_DOMAINS or host in SHORTENER_DOMAINS
    has_suspicious_tld = tld in SUSPICIOUS_TLDS

    suspicious_patterns: List[str] = []
    if not has_scheme or parsed.scheme.lower() != "https":
        suspicious_patterns.append("Lacks explicit HTTPS/TLS encryption in provided link.")
    if is_ipv4:
        suspicious_patterns.append("Uses raw IPv4 address instead of a registered hostname.")
    if is_punycode:
        suspicious_patterns.append("Contains 'xn--' Punycode prefix (potential IDN homograph lookalike).")
    if has_userinfo_at:
        suspicious_patterns.append("Contains '@' userinfo delimiter inside authority section (classic URL masking).")
    if is_shortener:
        suspicious_patterns.append(f"Uses URL shortener ({registered_domain}) concealing final host.")
    if has_suspicious_tld:
        suspicious_patterns.append(f"Uses elevated-abuse top-level domain (.{tld}).")
    if len(parts) >= 4 and not is_ipv4:
        suspicious_patterns.append(f"Deeply nested subdomains ({len(parts) - 2} levels) often used in phishing.")

    for factor in analysis.get("evidence", []):
        if isinstance(factor, dict):
            f_name = factor.get("factor", "")
            f_expl = factor.get("explanation", "")
        else:
            f_name = getattr(factor, "factor", "")
            f_expl = getattr(factor, "explanation", "")
        if f_name and f_name not in " ".join(suspicious_patterns):
            suspicious_patterns.append(f"{f_name}: {f_expl}")

    # Verified facts vs Unavailable external intelligence (Strict honesty: never invent WHOIS/age)
    verified_facts = [
        {"label": "Parsed Protocol", "value": protocol, "status": "safe" if is_https else "warning"},
        {"label": "HTTPS / TLS Scheme", "value": "Present (HTTPS)" if is_https else "Missing or Implicit", "status": "safe" if is_https else "warning"},
        {"label": "Registered Domain", "value": registered_domain or "Unavailable", "status": "danger" if (is_ipv4 or has_suspicious_tld) else "info"},
        {"label": "Subdomain(s)", "value": subdomain, "status": "warning" if (subdomain != "None" and len(parts) >= 4) else "info"},
        {"label": "Top-Level Domain (TLD)", "value": f".{tld}" if not is_ipv4 and tld != "Unknown" else tld, "status": "warning" if has_suspicious_tld else "info"},
        {"label": "Port", "value": port, "status": "info"},
        {"label": "Path", "value": parsed.path or "/", "status": "info"},
        {"label": "IDN / Punycode Check", "value": "Detected (xn--)" if is_punycode else "ASCII Standard", "status": "danger" if is_punycode else "safe"},
        {"label": "Shortener Service", "value": "Yes (Masked Target)" if is_shortener else "No", "status": "warning" if is_shortener else "safe"}
    ]

    unavailable_external_intel = [
        {
            "label": "Domain Registration Age & WHOIS",
            "value": "Unavailable (Offline Mode)",
            "reason": "Live WHOIS/RDAP lookups require external network queries and are intentionally omitted offline — domain age is never fabricated."
        },
        {
            "label": "Registrar & Registrant Organization",
            "value": "Unavailable (Offline Mode)",
            "reason": "Not queried externally; no synthetic registrar details generated."
        },
        {
            "label": "Live DNS Records (A / MX / TXT / DMARC)",
            "value": "Unavailable (Zero-Execution Mode)",
            "reason": "DNS resolution is disabled to avoid contacting potentially malicious infrastructure."
        },
        {
            "label": "Live SSL Certificate Issuer & Expiry",
            "value": "Unavailable (No Direct Handshake)",
            "reason": "TLS handshakes against untrusted destinations are blocked to protect client safety."
        },
        {
            "label": "Third-Party Threat Feeds (VirusTotal / SafeBrowsing)",
            "value": "Unavailable (No External API Key Configured)",
            "reason": "Deterministic local rule engine is used instead of third-party cloud feeds."
        }
    ]

    return {
        "input_submitted": cleaned,
        "safety_notice": "Static URI decomposition only. No HTTP request, DNS lookup, or script execution was performed against this target.",
        "extraction": {
            "protocol": protocol,
            "host": host,
            "subdomain": subdomain,
            "registered_domain": registered_domain,
            "tld": tld,
            "port": port,
            "path": parsed.path or "/",
            "query_params": query_params,
            "fragment": parsed.fragment or ""
        },
        "risk_assessment": {
            "risk_score": analysis["risk_score"],
            "trust_score": analysis["trust_score"],
            "risk_level": analysis["risk_level"],
            "verdict": analysis["result"],
            "recommendation": analysis["recommendation"]
        },
        "suspicious_patterns": suspicious_patterns,
        "verified_structural_facts": verified_facts,
        "unavailable_external_intel": unavailable_external_intel
    }
