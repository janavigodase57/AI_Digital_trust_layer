import os
import shutil
import sys
import tempfile

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# Run existing test suites against an isolated temporary copy of trust_layer.db
# so the original production trust_layer.db stays 100% byte-for-byte untouched.
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ORIG_DB = os.path.join(BASE_DIR, "trust_layer.db")

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmpdir:
    tmp_db = os.path.join(tmpdir, "trust_layer_test_copy.db")
    shutil.copy2(ORIG_DB, tmp_db)

    import config
    config.settings.DATABASE_URL = f"sqlite:///{tmp_db}"

    # Now import test modules after overriding DATABASE_URL
    import database
    import advanced_database
    import test_api
    import test_enhancements

    try:
        print("=== RUNNING test_api.py AGAINST ISOLATED TEMP DB COPY ===")
        test_api.test_health()
        test_api.test_url_analysis_phishing()
        test_api.test_url_analysis_clean()
        test_api.test_email_analysis()
        test_api.test_screenshot_analysis()
        test_api.test_dashboard_stats()
        test_api.test_history_and_filters()

        print("\n=== RUNNING test_enhancements.py AGAINST ISOLATED TEMP DB COPY ===")
        b_token, a_token = test_enhancements.test_auth_workflow()
        test_enhancements.test_user_history_privacy(b_token, a_token)
        test_enhancements.test_threat_alerts(b_token)
        test_enhancements.test_safe_link_preview(b_token)
        test_enhancements.test_email_integration(b_token)

        print("\n[OK] ALL EXISTING SUITES PASSED IN ISOLATED TEMP DB COPY!")
    finally:
        database.engine.dispose()
        advanced_database.adv_engine.dispose()
        advanced_database.readonly_trust_engine.dispose()
