import io
import sys
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from PIL import Image
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "Operational"
    print("✓ Health check passed")

def test_url_analysis_phishing():
    payload = {"url": "http://paypa1-security-verification.account-update.xyz/login?redirect=bank"}
    response = client.post("/api/analyze/url", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] >= 60
    assert data["risk_level"] == "High Risk"
    assert data["result"] == "Potentially suspicious"
    assert len(data["evidence"]) > 0
    assert "breakdown" in data
    print(f"✓ Phishing URL test passed: Risk={data['risk_score']}, Level={data['risk_level']}")

def test_url_analysis_clean():
    payload = {"url": "https://www.google.com"}
    response = client.post("/api/analyze/url", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] <= 29
    assert data["risk_level"] == "Low Risk"
    assert data["result"] == "No obvious risk indicators"
    print(f"✓ Clean URL test passed: Risk={data['risk_score']}, Level={data['risk_level']}")

def test_email_analysis():
    payload = {
        "sender_email": "security-alert9182@mailinator.com",
        "subject": "CRITICAL: Account Suspended within 24 hours",
        "body": "Enter your password and OTP code immediately to restore access."
    }
    response = client.post("/api/analyze/email", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_score"] >= 60
    assert data["risk_level"] == "High Risk"
    assert len(data["evidence"]) >= 2
    print(f"✓ Email analysis test passed: Risk={data['risk_score']}, Level={data['risk_level']}")

def test_screenshot_analysis():
    # Create in-memory test image
    img = Image.new("RGB", (300, 150), color=(20, 20, 30))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)

    files = {"file": ("test_phish_alert.png", buf, "image/png")}
    response = client.post("/api/analyze/screenshot", files=files)
    assert response.status_code == 200
    data = response.json()
    assert "risk_score" in data
    assert "indicators" in data
    assert "breakdown" in data
    print(f"✓ Screenshot analysis test passed: Risk={data['risk_score']}, Level={data['risk_level']}")

def test_dashboard_stats():
    response = client.get("/api/dashboard/stats")
    assert response.status_code == 200
    data = response.json()
    assert data["total_verifications"] > 0
    assert "type_distribution" in data
    assert "daily_activity" in data
    print(f"✓ Dashboard stats test passed: Total verifications={data['total_verifications']}")

def test_history_and_filters():
    response = client.get("/api/history?type=url")
    assert response.status_code == 200
    items = response.json()
    assert all(i["type"] == "url" for i in items)
    print(f"✓ History query test passed: Returned {len(items)} URL items")

if __name__ == "__main__":
    print("--- RUNNING AUTOMATED BACKEND INTEGRATION TESTS ---")
    test_health()
    test_url_analysis_phishing()
    test_url_analysis_clean()
    test_email_analysis()
    test_screenshot_analysis()
    test_dashboard_stats()
    test_history_and_filters()
    print("--- ALL BACKEND TESTS PASSED SUCCESSFULLY! ---")
