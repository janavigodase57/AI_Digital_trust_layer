import hashlib
import os
import sys

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

from fastapi.testclient import TestClient
from main import app

TRUST_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "trust_layer.db")
BACKUP_DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "trust_layer_pre_expansion_backup.db")


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


client = TestClient(app)


def run_all_advanced_tests():
    print("==========================================================")
    print(" TESTING ADVANCED SECURITY EXPANSION MODULES (READ-ONLY DB)")
    print("==========================================================")

    hash_before = sha256_file(TRUST_DB_PATH)
    backup_hash = sha256_file(BACKUP_DB_PATH)
    assert hash_before == backup_hash, "CRITICAL: trust_layer.db differed from backup before tests!"
    print(f"[OK] Baseline trust_layer.db SHA256 verified: {hash_before[:16]}...")

    # 1. Existing Health, Login, Protected Route, Email Integration, Dashboard & History Check
    res_health = client.get("/api/health")
    assert res_health.status_code == 200 and res_health.json()["status"] == "Operational"

    res_login = client.post("/api/auth/login", json={"username_or_email": "cyber_analyst_01", "password": "Analyst@2026!"})
    assert res_login.status_code == 200
    token = res_login.json()["access_token"]
    res_me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert res_me.status_code == 200 and res_me.json()["username"] == "cyber_analyst_01"

    res_ei = client.get("/api/email-integration/status")
    assert res_ei.status_code == 200

    res_dash = client.get("/api/dashboard/stats")
    assert res_dash.status_code == 200
    dash = res_dash.json()
    res_hist = client.get("/api/history")
    assert res_hist.status_code == 200
    hist = res_hist.json()
    assert len(hist) >= 19
    print(f"[OK] Existing Health, Login/JWT, Email Integration, Dashboard ({dash['total_verifications']} scans) & History ({len(hist)} records) preserved.")

    # 2. Cyber Awareness Learning Center
    res_q = client.get("/api/advanced/learning/questions?difficulty=Beginner")
    assert res_q.status_code == 200
    q_data = res_q.json()
    assert q_data["count"] >= 4
    answers = {q["id"]: q["options"][0]["id"] for q in q_data["questions"]}
    res_sub = client.post(
        "/api/advanced/learning/submit",
        json={"difficulty": "Beginner", "answers": answers, "guest_session": "verify_runner"}
    )
    assert res_sub.status_code == 200
    assert "score_percentage" in res_sub.json()
    res_prog = client.get("/api/advanced/learning/progress?guest_session=verify_runner")
    assert res_prog.status_code == 200
    assert res_prog.json()["total_attempts"] >= 1
    print(f"[OK] Cyber Awareness Learning Center verified ({q_data['count']} Beginner questions).")

    # 3. Advanced Domain Intelligence
    res_dom = client.post(
        "/api/advanced/domain-intel/inspect",
        json={"url_or_domain": "http://paypa1-security.account-update.xyz/signin?token=secret123&next=bank"}
    )
    assert res_dom.status_code == 200
    dom = res_dom.json()
    assert dom["extraction"]["registered_domain"] == "account-update.xyz"
    assert dom["extraction"]["protocol"] == "http"
    assert dom["risk_assessment"]["risk_score"] >= 60
    assert len(dom["unavailable_external_intel"]) >= 4
    # Ensure secret token was masked in query params
    token_param = [p for p in dom["extraction"]["query_params"] if p["key"] == "token"][0]
    assert "REDACTED" in token_param["value"] or "MASKED" in token_param["value"]
    print(f"[OK] Domain Intelligence verified: {dom['extraction']['registered_domain']} (Offline honesty + secret masking).")

    # 4. Professional PDF Security Reports
    first_id = hist[0]["id"]
    res_pdf_hist = client.get(f"/api/advanced/reports/pdf/{first_id}")
    assert res_pdf_hist.status_code == 200
    assert res_pdf_hist.headers["content-type"] == "application/pdf"
    assert res_pdf_hist.content.startswith(b"%PDF-1.4")

    res_pdf_live = client.post(
        "/api/advanced/reports/pdf",
        json={
            "type": "url",
            "input_value": "http://phish-test.xyz/login?password=MySecretPassword&token=ABC",
            "risk_score": 85,
            "risk_level": "High Risk",
            "result": "Potentially suspicious",
            "recommendation": "Do not submit credentials.",
            "reasons": [{"factor": "Test Factor", "impact": "High", "score_contribution": 25, "explanation": "Sample"}]
        }
    )
    assert res_pdf_live.status_code == 200
    assert res_pdf_live.content.startswith(b"%PDF-1.4")
    assert b"MySecretPassword" not in res_pdf_live.content
    print(f"[OK] Professional PDF Reports verified (History #{first_id} + Live PDF export + Secret redaction).")

    # 5. Enhanced Smart Alert Center
    res_sa_list = client.get("/api/advanced/alerts?severity=all&vector_type=all")
    assert res_sa_list.status_code == 200
    sa_data = res_sa_list.json()
    assert "counts_by_vector" in sa_data
    res_sa_create = client.post(
        "/api/advanced/alerts",
        json={
            "title": "Test Smart Phishing Alert",
            "severity": "High",
            "vector_type": "email",
            "risk_score": 78,
            "explanation": "Automated smart rule detected credential request lure.",
            "recommended_action": "Quarantine email and verify sender separately."
        }
    )
    assert res_sa_create.status_code == 200
    adv_id = res_sa_create.json()["id"]
    res_sa_read = client.patch(f"/api/advanced/alerts/{adv_id}/read?is_read=true")
    assert res_sa_read.status_code == 200
    assert res_sa_read.json()["is_read"] is True
    print(f"[OK] Smart Alert Center verified (Alert {adv_id} created & toggled in isolated DB).")

    # 6. Security Audit Log
    res_aud = client.get("/api/advanced/audit-logs")
    assert res_aud.status_code == 200
    aud_data = res_aud.json()
    assert aud_data["total"] >= 3
    print(f"[OK] Security Audit Log verified ({aud_data['total']} isolated audit events recorded).")

    # 7. Advanced Analysis Comparison
    res_cmp_list = client.get("/api/advanced/compare/records")
    assert res_cmp_list.status_code == 200
    recs = res_cmp_list.json()["records"]
    assert len(recs) >= 2
    res_cmp = client.get(f"/api/advanced/compare?id_a={recs[0]['id']}&id_b={recs[1]['id']}")
    assert res_cmp.status_code == 200
    cmp_data = res_cmp.json()
    assert "risk_score_delta" in cmp_data["comparison"]
    print(f"[OK] Analysis Comparison verified (#{recs[0]['id']} vs #{recs[1]['id']}).")

    # 8. Security Recommendations Center
    res_rec = client.get("/api/advanced/recommendations")
    assert res_rec.status_code == 200
    rec_data = res_rec.json()
    assert len(rec_data["personalized_recommendations"]) >= 1
    assert len(rec_data["playbook_guides"]) == 4
    print(f"[OK] Security Recommendations Center verified ({len(rec_data['personalized_recommendations'])} personalized + 4 playbooks).")

    # CRITICAL CHECK: Verify trust_layer.db was NOT altered by a single byte!
    hash_after = sha256_file(TRUST_DB_PATH)
    assert hash_after == hash_before, (
        f"CRITICAL FAILURE: trust_layer.db hash changed! Before={hash_before}, After={hash_after}"
    )
    print(f"\n[VERIFIED] Original trust_layer.db SHA256 UNCHANGED: {hash_after}")
    print("ALL 8 ADVANCED MODULES & DATABASE INTEGRITY TESTS PASSED!")


if __name__ == "__main__":
    run_all_advanced_tests()
