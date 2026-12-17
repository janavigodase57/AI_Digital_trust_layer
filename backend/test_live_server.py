import urllib.request
import urllib.parse
import json

BASE_URL = "http://127.0.0.1:8000"

def get(path):
    req = urllib.request.Request(f"{BASE_URL}{path}")
    with urllib.request.urlopen(req) as resp:
        return resp.status, json.loads(resp.read().decode())

def post_json(path, data):
    payload = json.dumps(data).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=payload,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        return resp.status, json.loads(resp.read().decode())

def test_endpoints():
    print("Testing GET / ...")
    status, res = get("/")
    assert status == 200
    assert res["status"] == "Online"
    print(f"[PASS] Root endpoint: {res['platform']} v{res['version']}")

    print("Testing GET /api/health ...")
    status, res = get("/api/health")
    assert status == 200
    assert res["status"] == "Operational"
    print(f"[PASS] Health endpoint: DB is {res['database_status']}")

    print("Testing POST /api/analyze/url (Phishing)...")
    status, res = post_json("/api/analyze/url", {
        "url": "http://paypa1-security-verification.account-update.xyz/login?redirect=bank"
    })
    assert status == 200
    assert res["risk_score"] >= 60
    assert res["risk_level"] == "High Risk"
    assert res["result"] == "Potentially suspicious"
    print(f"[PASS] Phishing URL Analysis: Risk={res['risk_score']}, Verdict={res['result']}")

    print("Testing POST /api/analyze/url (Benign)...")
    status, res = post_json("/api/analyze/url", {
        "url": "https://www.google.com"
    })
    assert status == 200
    assert res["risk_score"] <= 29
    assert res["risk_level"] == "Low Risk"
    print(f"[PASS] Benign URL Analysis: Risk={res['risk_score']}, Verdict={res['result']}")

    print("Testing POST /api/analyze/email ...")
    status, res = post_json("/api/analyze/email", {
        "sender_email": "security-alert9182@mailinator.com",
        "subject": "CRITICAL: Account Suspended within 24 hours",
        "body": "Enter your password and OTP code immediately to restore access."
    })
    assert status == 200
    assert res["risk_score"] >= 60
    assert res["risk_level"] == "High Risk"
    print(f"[PASS] Email Analysis: Risk={res['risk_score']}, Level={res['risk_level']}")

    print("Testing GET /api/dashboard/stats ...")
    status, res = get("/api/dashboard/stats")
    assert status == 200
    assert res["total_verifications"] > 0
    print(f"[PASS] Dashboard Stats: Total={res['total_verifications']}, URLs={res['type_distribution']['urls']}")

    print("Testing GET /api/history ...")
    status, res = get("/api/history?limit=10")
    assert status == 200
    assert len(res) > 0
    print(f"[PASS] History query: Fetched {len(res)} records")

    print("\n========================================================")
    print("ALL LIVE REST API INTEGRATION TESTS PASSED WITH 100% SUCCESS!")
    print("========================================================")

if __name__ == "__main__":
    test_endpoints()
