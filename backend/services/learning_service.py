from typing import List, Dict, Any

QUIZ_BANK: List[Dict[str, Any]] = [
    # ==================== BEGINNER ====================
    {
        "id": "beg-url-1",
        "difficulty": "Beginner",
        "challenge_type": "url_spot",
        "title": "Spot the Fake Banking Login URL",
        "prompt": "Which URL below is a deceptive phishing lookalike rather than the official domain?",
        "options": [
            {"id": "a", "text": "https://www.paypal.com/signin", "meta": "TLS HTTPS • Official root domain"},
            {"id": "b", "text": "http://paypa1-security-check.xyz/login", "meta": "HTTP • Digit '1' substitution • .xyz TLD"},
            {"id": "c", "text": "https://developer.paypal.com/docs", "meta": "TLS HTTPS • Official subdomain"},
            {"id": "d", "text": "https://www.paypal.com/us/webapps/mpp/home", "meta": "TLS HTTPS • Official path"}
        ],
        "correct_option": "b",
        "explanation": "Option B uses homoglyph/typosquatting ('paypa1' with the number 1), runs over unencrypted HTTP, and uses a high-abuse '.xyz' top-level domain."
    },
    {
        "id": "beg-email-1",
        "difficulty": "Beginner",
        "challenge_type": "email_phish",
        "title": "Urgent Account Suspension Lure",
        "prompt": "Inspect this incoming email. What is the strongest phishing indicator?",
        "artifact": {
            "sender": "security-notice901@mailinator.com",
            "subject": "FINAL WARNING: Your corporate account locks in 30 minutes",
            "snippet": "Click here immediately and enter your password and 6-digit OTP to stop permanent deletion."
        },
        "options": [
            {"id": "a", "text": "It uses a temporary/disposable sender domain and demands password + OTP", "meta": "High confidence social engineering"},
            {"id": "b", "text": "The subject line is capitalized", "meta": "Formatting style only"},
            {"id": "c", "text": "It arrived during business hours", "meta": "Not a threat signal"},
            {"id": "d", "text": "The email mentions a 30-minute window", "meta": "Minor cue compared to disposable sender + credential demand"}
        ],
        "correct_option": "a",
        "explanation": "Legitimate IT teams never email from disposable providers like mailinator.com and never ask you to submit both your password and one-time passcode via a link."
    },
    {
        "id": "beg-scr-1",
        "difficulty": "Beginner",
        "challenge_type": "screenshot_challenge",
        "title": "Visual Alert Screenshot Inspection",
        "prompt": "You see this popup screenshot on a colleague's screen. Should they follow its instructions?",
        "artifact": {
            "header": "WINDOWS DEFENDER CRITICAL FIREWALL BREACH",
            "url_bar": "http://198.51.100.44/win-support-fix/alert.html",
            "body": "Your PC is infected! Call Toll-Free 1-800-555-0199 immediately or enter your Windows PIN to unlock.",
            "badge": "RED FULLSCREEN POPUP"
        },
        "options": [
            {"id": "a", "text": "Yes, Microsoft displays toll-free phone numbers in browser popups", "meta": "False"},
            {"id": "b", "text": "No — this is a classic tech-support scam hosted on a raw IP address", "meta": "Correct defensive action"},
            {"id": "c", "text": "Yes, if they close all other tabs first and enter their PIN", "meta": "Dangerous"},
            {"id": "d", "text": "Only call the number to verify whether it is real", "meta": "Social engineering trap"}
        ],
        "correct_option": "b",
        "explanation": "Real OS security alerts never appear inside browser webpages hosted on raw IP addresses (198.51.100.44) and never demand phone calls or PIN entry."
    },
    {
        "id": "beg-url-2",
        "difficulty": "Beginner",
        "challenge_type": "url_spot",
        "title": "Identifying Safe Official Links",
        "prompt": "Which of these links demonstrates proper transport security and genuine domain hierarchy?",
        "options": [
            {"id": "a", "text": "https://github.com/security/advisories", "meta": "Exact official domain over HTTPS"},
            {"id": "b", "text": "http://github.com.verify-user-session.tk/login", "meta": "Spoofed subdomain over .tk"},
            {"id": "c", "text": "https://bit.ly/3x8K9m2", "meta": "Masked shortener hiding destination"},
            {"id": "d", "text": "http://192.0.2.55/github-auth", "meta": "Unencrypted direct IP"}
        ],
        "correct_option": "a",
        "explanation": "In Option B, the actual registered domain is 'verify-user-session.tk', NOT github.com. Always read the domain immediately preceding the first single '/'."
    },

    # ==================== INTERMEDIATE ====================
    {
        "id": "int-url-1",
        "difficulty": "Intermediate",
        "challenge_type": "url_spot",
        "title": "Subdomain Deception Challenge",
        "prompt": "A user receives a link to reset their Microsoft 365 password. Which domain actually owns Option C?",
        "artifact": {
            "url": "https://login.microsoftonline.com.account-recovery-desk.top/oauth2/authorize"
        },
        "options": [
            {"id": "a", "text": "microsoftonline.com", "meta": "Misread left-to-right trap"},
            {"id": "b", "text": "microsoft.com", "meta": "Not present in host"},
            {"id": "c", "text": "account-recovery-desk.top", "meta": "True registered domain before the slash"},
            {"id": "d", "text": "oauth2.authorize", "meta": "URL path, not a domain"}
        ],
        "correct_option": "c",
        "explanation": "Attackers stack trusted names as subdomains ('login.microsoftonline.com') ahead of their own domain ('account-recovery-desk.top'). The true owner is always the two labels right before the path '/'."
    },
    {
        "id": "int-email-1",
        "difficulty": "Intermediate",
        "challenge_type": "email_phish",
        "title": "Invoice Attachment & Redirect Trap",
        "prompt": "Evaluate this B2B finance email. What makes it high risk even without obvious typos?",
        "artifact": {
            "sender": "billing@vendor-payments-portal.ga",
            "subject": "Overdue Wire Invoice #INV-88412 — Immediate Remittance",
            "snippet": "Review the attached PDF or open https://tinyurl.com/remit-88412 and sign in with your corporate SSO to view wire instructions."
        },
        "options": [
            {"id": "a", "text": "Uses a shortened URL to mask an SSO login prompt from an unverified .ga domain", "meta": "Credential harvesting + BEC pattern"},
            {"id": "b", "text": "It uses an invoice number", "meta": "Normal business pattern"},
            {"id": "c", "text": "Finance emails always require SSO", "meta": "Invoices shouldn't require third-party SSO via tinyurl"},
            {"id": "d", "text": "Only because the amount wasn't listed in the subject", "meta": "Incomplete assessment"}
        ],
        "correct_option": "a",
        "explanation": "Business Email Compromise (BEC) lures combine urgency ('Overdue Wire'), masked shorteners (tinyurl.com), high-abuse TLDs (.ga), and fake SSO login walls."
    },
    {
        "id": "int-scr-1",
        "difficulty": "Intermediate",
        "challenge_type": "screenshot_challenge",
        "title": "QR Code & 2FA Interception Screenshot",
        "prompt": "Inspect this screenshot from a chat message. What attack technique is being attempted?",
        "artifact": {
            "header": "HR Benefits Bonus Claim Portal",
            "url_bar": "https://hr-benefits-claim.support-desk.link/?redirect=https://evil-collector.io",
            "body": "Scan the QR code below and approve the Microsoft Authenticator push notification (Code: 48) to receive your bonus.",
            "badge": "OPEN REDIRECT + MFA FATIGUE"
        },
        "options": [
            {"id": "a", "text": "Routine HR multi-factor enrollment", "meta": "False"},
            {"id": "b", "text": "MFA/2FA push phishing combined with an open redirect parameter", "meta": "Accurate threat identification"},
            {"id": "c", "text": "Safe because the link begins with https://", "meta": "HTTPS only encrypts traffic; attackers use HTTPS too"},
            {"id": "d", "text": "Broken CSS layout only", "meta": "Misses the threat"}
        ],
        "correct_option": "b",
        "explanation": "HTTPS does NOT guarantee legitimacy. The URL contains an open redirect parameter and tricks the victim into approving an attacker's 2FA push/number-match request."
    },
    {
        "id": "int-url-2",
        "difficulty": "Intermediate",
        "challenge_type": "url_spot",
        "title": "URL Shortener & Percent-Encoding",
        "prompt": "Why should security analysts inspect `https://example.org/login?next=http%3A%2F%2Fsteal-creds.xyz` before clicking?",
        "options": [
            {"id": "a", "text": "Percent-encoded query parameters hide an unencrypted redirect to an external .xyz host", "meta": "Open redirect obfuscation"},
            {"id": "b", "text": "The domain example.org cannot handle query strings", "meta": "Incorrect"},
            {"id": "c", "text": "HTTPS automatically blocks any query redirect", "meta": "Incorrect"},
            {"id": "d", "text": "It is guaranteed 100% safe because the main host is example.org", "meta": "Dangerous assumption"}
        ],
        "correct_option": "a",
        "explanation": "`%3A%2F%2F` decodes to `://`. Attackers exploit open redirects on trusted domains to bounce victims to credential harvesters after login."
    },

    # ==================== ADVANCED ====================
    {
        "id": "adv-url-1",
        "difficulty": "Advanced",
        "challenge_type": "url_spot",
        "title": "IDN Homograph & Punycode Detection",
        "prompt": "A security log flags `https://xn--pple-43d.com/auth/device`. What does the `xn--` prefix signify?",
        "options": [
            {"id": "a", "text": "An official Apple CDN edge server prefix", "meta": "Incorrect"},
            {"id": "b", "text": "Punycode encoding for non-ASCII Unicode characters (possible lookalike homograph attack)", "meta": "Accurate protocol knowledge"},
            {"id": "c", "text": "An internal intranet routing alias", "meta": "Incorrect"},
            {"id": "d", "text": "Extended validation TLS identifier", "meta": "Incorrect"}
        ],
        "correct_option": "b",
        "explanation": "Internationalized Domain Names use `xn--` Punycode to represent Unicode glyphs (e.g., Cyrillic 'а' instead of Latin 'a') that visually impersonate trusted brands."
    },
    {
        "id": "adv-email-1",
        "difficulty": "Advanced",
        "challenge_type": "email_phish",
        "title": "Display-Name Spoofing vs Envelope Auth",
        "prompt": "An email shows `From: CEO Jane Doe <exec-update@external-mail.work>` and passes SPF for `external-mail.work`. Why is it still dangerous?",
        "artifact": {
            "sender": "CEO Jane Doe <exec-update@external-mail.work>",
            "subject": "Confidential M&A Gift Card / Wire Request",
            "snippet": "I am in a board meeting and cannot take calls. Reply with your personal mobile number so I can send urgent task details."
        },
        "options": [
            {"id": "a", "text": "Passing SPF only proves the attacker owns external-mail.work, not that they are your CEO", "meta": "Display-name impersonation + BEC"},
            {"id": "b", "text": "If SPF passes, the email is cryptographically verified as your internal CEO", "meta": "Common misconception"},
            {"id": "c", "text": "Because it mentions a board meeting", "meta": "Secondary pretext only"},
            {"id": "d", "text": "External domains cannot send valid MIME headers", "meta": "False"}
        ],
        "correct_option": "a",
        "explanation": "Attackers register lookalike domains (.work) with valid SPF/DKIM records so they pass basic domain checks, while abusing the Display Name ('CEO Jane Doe') for executive impersonation."
    },
    {
        "id": "adv-scr-1",
        "difficulty": "Advanced",
        "challenge_type": "screenshot_challenge",
        "title": "Adversary-in-the-Middle (AiTM) Proxy Login Page",
        "prompt": "Look closely at the screenshot details of this Microsoft login prompt. Which sign indicates an AiTM session-hijacking proxy?",
        "artifact": {
            "header": "Sign in to your organization",
            "url_bar": "https://login.microsoftonline-auth-portal.com/common/oauth2/v2.0/authorize?client_id=...",
            "body": "Looks pixel-identical to Microsoft's login page and requests your password AND 2FA token immediately.",
            "badge": "VALID HTTPS PADLOCK ON LOOKALIKE DOMAIN"
        },
        "options": [
            {"id": "a", "text": "Nothing is wrong because it has a green padlock and accepts MFA", "meta": "Padlocks only prove encryption to the attacker's server"},
            {"id": "b", "text": "Visual perfection + TLS padlock cannot override a non-Microsoft domain (`microsoftonline-auth-portal.com`); AiTM proxies relay your MFA cookie", "meta": "Accurate AiTM analysis"},
            {"id": "c", "text": "Only old browsers are affected by AiTM", "meta": "False"},
            {"id": "d", "text": "Query parameter `client_id` is always malicious", "meta": "client_id is normal in OAuth; the domain is the proof"}
        ],
        "correct_option": "b",
        "explanation": "Modern Adversary-in-the-Middle phishing kits mirror genuine UI pixel-for-pixel over HTTPS and relay your 2FA code in real time to steal the resulting session cookie. Hardware FIDO2/passkeys and strict domain inspection stop AiTM."
    },
    {
        "id": "adv-url-2",
        "difficulty": "Advanced",
        "challenge_type": "url_spot",
        "title": "Userinfo `@` Trick in URLs",
        "prompt": "Where does a browser actually connect when given `https://accounts.google.com@203.0.113.19/signin`?",
        "options": [
            {"id": "a", "text": "accounts.google.com", "meta": "Left-of-@ is treated as username userinfo, NOT the host"},
            {"id": "b", "text": "203.0.113.19", "meta": "Correct: RFC 3986 userinfo@host syntax connects to the IP after '@'"},
            {"id": "c", "text": "Both domains simultaneously", "meta": "False"},
            {"id": "d", "text": "Nowhere; `@` is invalid in every URL", "meta": "Modern browsers warn, but URI syntax parses it as userinfo@host"}
        ],
        "correct_option": "b",
        "explanation": "Per URI syntax `scheme://userinfo@host/path`, everything before `@` is treated as optional credentials while the actual destination host is `203.0.113.19`."
    }
]


def get_questions_for_difficulty(difficulty: str = "All") -> List[Dict[str, Any]]:
    diff_norm = (difficulty or "All").strip().lower()
    if diff_norm == "all":
        source = QUIZ_BANK
    else:
        source = [q for q in QUIZ_BANK if q["difficulty"].lower() == diff_norm]
        if not source:
            source = QUIZ_BANK

    # Return public-safe question payload without leaking correct_option upfront until graded,
    # OR include explanations cleanly upon submission. Let's strip correct_option/explanation on fetch.
    safe_questions = []
    for q in source:
        safe_questions.append({
            "id": q["id"],
            "difficulty": q["difficulty"],
            "challenge_type": q["challenge_type"],
            "title": q["title"],
            "prompt": q["prompt"],
            "artifact": q.get("artifact"),
            "options": q["options"]
        })
    return safe_questions


def grade_quiz_submission(answers: Dict[str, str], difficulty: str) -> Dict[str, Any]:
    questions = [
        q for q in QUIZ_BANK
        if difficulty.lower() == "all" or q["difficulty"].lower() == difficulty.lower()
    ]
    if not questions:
        questions = QUIZ_BANK

    correct_count = 0
    results = []
    for q in questions:
        qid = q["id"]
        chosen = (answers.get(qid) or "").strip().lower()
        is_correct = chosen == q["correct_option"]
        if is_correct:
            correct_count += 1
        results.append({
            "id": qid,
            "title": q["title"],
            "difficulty": q["difficulty"],
            "challenge_type": q["challenge_type"],
            "selected_option": chosen or None,
            "correct_option": q["correct_option"],
            "is_correct": is_correct,
            "explanation": q["explanation"]
        })

    total = len(questions)
    score_pct = round((correct_count / total) * 100) if total > 0 else 0

    if score_pct >= 85:
        badge = "Cyber Defense Specialist"
    elif score_pct >= 60:
        badge = "Phishing Vigilant Analyst"
    else:
        badge = "Security Trainee (Review Explanations)"

    return {
        "difficulty": difficulty,
        "total_questions": total,
        "correct_answers": correct_count,
        "score_percentage": score_pct,
        "mastery_badge": badge,
        "results": results
    }
