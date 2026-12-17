import io
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from PIL import Image
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_auth_workflow():
    print("\n--- Testing Authentication & Security ---")
    
    import time
    ts = int(time.time())
    bob_username = f"sec_bob_{ts}"
    bob_email = f"bob_{ts}@securitycorp.io"

    # 1. Test weak password rejection
    bad_signup = {
        "username": f"weak_{ts}",
        "email": f"weak_{ts}@test.com",
        "password": "123"  # too short
    }
    res = client.post("/api/auth/signup", json=bad_signup)
    assert res.status_code == 400
    assert "at least 8 characters" in res.json()["detail"]
    print("✓ Weak password rejected successfully")

    # 2. Test successful signup
    valid_signup = {
        "username": bob_username,
        "email": bob_email,
        "password": "SecurePassword@2026!",
        "full_name": "Bob Security Engineer"
    }
    res = client.post("/api/auth/signup", json=valid_signup)
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["user"]["username"] == bob_username
    token = data["access_token"]
    print(f"✓ Signup passed: User {data['user']['username']} registered with JWT")

    # 3. Test duplicate registration prevention
    res_dup = client.post("/api/auth/signup", json=valid_signup)
    assert res_dup.status_code == 400
    print("✓ Duplicate username/email prevention passed")

    # 4. Test login with wrong password
    bad_login = {
        "username_or_email": bob_username,
        "password": "WrongPassword123!"
    }
    res_bad_log = client.post("/api/auth/login", json=bad_login)
    assert res_bad_log.status_code == 401
    print("✓ Wrong password login rejected with 401")

    # 5. Test login with valid credentials
    good_login = {
        "username_or_email": bob_username,
        "password": "SecurePassword@2026!"
    }
    res_log = client.post("/api/auth/login", json=good_login)
    assert res_log.status_code == 200
    bob_token = res_log.json()["access_token"]
    print("✓ Login passed with valid JWT token")

    # 6. Test protected /me endpoint
    headers = {"Authorization": f"Bearer {bob_token}"}
    res_me = client.get("/api/auth/me", headers=headers)
    assert res_me.status_code == 200
    assert res_me.json()["email"] == bob_email
    print("✓ Protected /api/auth/me endpoint verified")

    # 7. Test default analyst login (seeded user)
    analyst_login = {
        "username_or_email": "cyber_analyst_01",
        "password": "Analyst@2026!"
    }
    res_analyst = client.post("/api/auth/login", json=analyst_login)
    assert res_analyst.status_code == 200
    analyst_token = res_analyst.json()["access_token"]
    print("✓ Seeded Lead Auditor (cyber_analyst_01) login verified")

    return bob_token, analyst_token

def test_user_history_privacy(bob_token, analyst_token):
    print("\n--- Testing Per-User History Isolation & Privacy ---")
    bob_headers = {"Authorization": f"Bearer {bob_token}"}

    # 1. Bob runs an analysis
    bob_scan = {"url": "https://suspicious-bob-target.xyz/login"}
    scan_res = client.post("/api/analyze/url", json=bob_scan, headers=bob_headers)
    assert scan_res.status_code == 200
    bob_item_id = scan_res.json()["id"]

    # 2. Sign up a separate user: Alice
    import time
    alice_ts = int(time.time() * 1000)
    alice_signup = {
        "username": f"alice_{alice_ts}",
        "email": f"alice_{alice_ts}@securitycorp.io",
        "password": "AliceSecurePassword#2026!",
        "full_name": "Alice Security Analyst"
    }
    res_alice = client.post("/api/auth/signup", json=alice_signup)
    alice_token = res_alice.json()["access_token"]
    alice_headers = {"Authorization": f"Bearer {alice_token}"}

    # 3. Alice fetches her history - should NOT see Bob's scan!
    res_alice_hist = client.get("/api/history?scope=mine", headers=alice_headers)
    assert res_alice_hist.status_code == 200
    alice_items = res_alice_hist.json()
    bob_scans_in_alice = [i for i in alice_items if i["id"] == bob_item_id]
    assert len(bob_scans_in_alice) == 0
    print("✓ Privacy verified: Alice cannot view Bob's private scan in history query")

    # 4. Alice attempts direct detail inspection on Bob's private scan ID -> 403 Forbidden!
    direct_res = client.get(f"/api/history/{bob_item_id}", headers=alice_headers)
    assert direct_res.status_code == 403
    print("✓ Privacy verified: Alice direct detail access to Bob's item rejected with 403")

    # 5. Alice attempts to delete Bob's private scan ID -> 403 Forbidden!
    del_res = client.delete(f"/api/history/{bob_item_id}", headers=alice_headers)
    assert del_res.status_code == 403
    print("✓ Privacy verified: Alice deletion attempt on Bob's item rejected with 403")

def test_threat_alerts(bob_token):
    print("\n--- Testing Threat Alerts System ---")
    headers = {"Authorization": f"Bearer {bob_token}"}

    # 1. Fetch alerts
    res = client.get("/api/alerts", headers=headers)
    assert res.status_code == 200
    data = res.json()
    assert "alerts" in data
    assert "unread_count" in data
    assert len(data["alerts"]) > 0
    print(f"✓ Alerts fetch verified: {len(data['alerts'])} alerts retrieved, {data['unread_count']} unread")

    # 2. Mark single alert as read
    alert_id = data["alerts"][0]["id"]
    res_read = client.patch(f"/api/alerts/{alert_id}/read", headers=headers)
    assert res_read.status_code == 200
    print(f"✓ Alert #{alert_id} marked as read")

    # 3. Mark all read
    res_all_read = client.post("/api/alerts/mark-all-read", headers=headers)
    assert res_all_read.status_code == 200
    res_after = client.get("/api/alerts", headers=headers)
    assert res_after.json()["unread_count"] == 0
    print("✓ Mark all alerts as read verified")

def test_safe_link_preview(bob_token):
    print("\n--- Testing Safe Link Preview & Controlled Warning ---")
    headers = {"Authorization": f"Bearer {bob_token}"}

    # 1. High-risk phishing link (should be blocked with warning)
    phish_payload = {"url": "http://paypa1-security-verification.account-update.xyz/login?redirect=bank"}
    res_phish = client.post("/api/preview/link", json=phish_payload, headers=headers)
    assert res_phish.status_code == 200
    data_phish = res_phish.json()
    assert data_phish["is_blocked"] is True
    assert data_phish["risk_score"] >= 60
    assert "BLOCKED" in data_phish["warning_title"]
    assert "disclaimer" in data_phish
    print("✓ High-risk link properly blocked with safety warning")

    # 2. Clean low-risk link
    clean_payload = {"url": "https://www.github.com/security/advisories"}
    res_clean = client.post("/api/preview/link", json=clean_payload, headers=headers)
    assert res_clean.status_code == 200
    data_clean = res_clean.json()
    assert data_clean["is_blocked"] is False
    assert data_clean["risk_level"] == "Low Risk"
    print("✓ Clean link preview verified without false blocking")

def test_email_integration(bob_token):
    print("\n--- Testing Email Protection Integration ---")
    headers = {"Authorization": f"Bearer {bob_token}"}

    # 1. Status check
    res_status = client.get("/api/email-integration/status", headers=headers)
    assert res_status.status_code == 200
    data_status = res_status.json()
    assert "providers_supported" in data_status
    assert "safety_guarantee_statement" in data_status
    print("✓ Email integration status verified")

    # 2. Connect demo account
    res_conn = client.post("/api/email-integration/connect?provider=microsoft&mode=demo", headers=headers)
    assert res_conn.status_code == 200
    print("✓ Microsoft 365 demo integration connected")

    # 3. List messages
    res_msgs = client.get("/api/email-integration/messages", headers=headers)
    assert res_msgs.status_code == 200
    msgs = res_msgs.json()["messages"]
    assert len(msgs) >= 3
    print(f"✓ Retrieved {len(msgs)} incoming email messages")

    # 4. Scan mailbox
    res_scan = client.post("/api/email-integration/scan", headers=headers)
    assert res_scan.status_code == 200
    scan_data = res_scan.json()
    assert scan_data["high_threat_count"] >= 1
    print(f"✓ Mailbox scanned: Flagged {scan_data['high_threat_count']} phishing vectors")

    # 5. Quarantine flagged message with user confirmation
    quarantine_payload = {
        "message_id": "msg-ms-9041",
        "sender": "security-update@micosoft-online-support.xyz",
        "subject": "ACTION REQUIRED: Microsoft 365 Password Expiring Today",
        "body_snippet": "Your password will expire in 2 hours.",
        "risk_score": 85,
        "risk_level": "High Risk",
        "action": "quarantine"
    }
    res_quar = client.post("/api/email-integration/quarantine", json=quarantine_payload, headers=headers)
    assert res_quar.status_code == 200
    assert res_quar.json()["status"] == "success"
    print("✓ Email quarantine action verified with user confirmation")

    # 6. List quarantined items
    res_q_list = client.get("/api/email-integration/quarantined", headers=headers)
    assert res_q_list.status_code == 200
    assert len(res_q_list.json()["quarantined_items"]) >= 1
    print("✓ Quarantined items list verified")

    # 7. Restore action
    res_restore = client.post("/api/email-integration/restore?message_id=msg-ms-9041", headers=headers)
    assert res_restore.status_code == 200
    print("✓ Quarantined message restored verified")

if __name__ == "__main__":
    print("==========================================================")
    print(" RUNNING COMPREHENSIVE AI TRUST LAYER ENHANCEMENT TESTS   ")
    print("==========================================================")
    b_token, a_token = test_auth_workflow()
    test_user_history_privacy(b_token, a_token)
    test_threat_alerts(b_token)
    test_safe_link_preview(b_token)
    test_email_integration(b_token)
    print("\n==========================================================")
    print(" ALL 5 FEATURE SUITES PASSED FLAWLESSLY!                  ")
    print("==========================================================")
