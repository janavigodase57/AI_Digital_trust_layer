import json
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from advanced_database import get_readonly_trust_db
from models import VerificationHistory

router = APIRouter(prefix="/api/advanced/compare", tags=["Advanced - Analysis Comparison"])


def _safe_json_list(raw: str) -> list:
    try:
        return json.loads(raw) if raw else []
    except Exception:
        return []


@router.get("/records")
def list_comparable_records(
    limit: int = Query(100, ge=2, le=300),
    trust_db: Session = Depends(get_readonly_trust_db)
):
    """Read-only list of saved analysis records from trust_layer.db for comparison selection."""
    items = (
        trust_db.query(VerificationHistory)
        .order_by(VerificationHistory.created_at.desc())
        .limit(limit)
        .all()
    )
    return {
        "total": len(items),
        "records": [
            {
                "id": item.id,
                "type": item.type,
                "input_value": item.input_value,
                "risk_score": item.risk_score,
                "trust_score": item.trust_score,
                "risk_level": item.risk_level,
                "result": item.result,
                "created_at": item.created_at
            }
            for item in items
        ]
    }


@router.get("")
def compare_two_analyses(
    id_a: int = Query(..., description="First verification record ID"),
    id_b: int = Query(..., description="Second verification record ID"),
    trust_db: Session = Depends(get_readonly_trust_db)
):
    """Compare two verification reports side-by-side in strictly read-only mode."""
    if id_a == id_b:
        raise HTTPException(status_code=400, detail="Please select two different analysis records to compare.")

    item_a = trust_db.query(VerificationHistory).filter(VerificationHistory.id == id_a).first()
    item_b = trust_db.query(VerificationHistory).filter(VerificationHistory.id == id_b).first()

    if not item_a or not item_b:
        raise HTTPException(status_code=404, detail="One or both selected analysis records could not be found.")

    reasons_a = _safe_json_list(item_a.reasons)
    reasons_b = _safe_json_list(item_b.reasons)
    ind_a = _safe_json_list(item_a.indicators)
    ind_b = _safe_json_list(item_b.indicators)

    factors_a = {r.get("factor", str(r)): r for r in reasons_a if isinstance(r, dict)}
    factors_b = {r.get("factor", str(r)): r for r in reasons_b if isinstance(r, dict)}

    keys_a = set(factors_a.keys())
    keys_b = set(factors_b.keys())

    shared = [factors_a[k] for k in sorted(keys_a & keys_b)]
    only_a = [factors_a[k] for k in sorted(keys_a - keys_b)]
    only_b = [factors_b[k] for k in sorted(keys_b - keys_a)]

    risk_delta = item_b.risk_score - item_a.risk_score
    trust_delta = item_b.trust_score - item_a.trust_score

    if item_a.risk_level == item_b.risk_level:
        classification_change = f"Unchanged ({item_a.risk_level})"
    else:
        classification_change = f"{item_a.risk_level} -> {item_b.risk_level}"

    def format_rec(item, reasons, indicators):
        return {
            "id": item.id,
            "type": item.type,
            "input_value": item.input_value,
            "risk_score": item.risk_score,
            "trust_score": item.trust_score,
            "risk_level": item.risk_level,
            "result": item.result,
            "recommendation": item.recommendation,
            "reasons": reasons,
            "indicators": indicators,
            "created_at": item.created_at
        }

    return {
        "mode": "Read-Only Comparison (Original Database Unmodified)",
        "report_a": format_rec(item_a, reasons_a, ind_a),
        "report_b": format_rec(item_b, reasons_b, ind_b),
        "comparison": {
            "risk_score_delta": risk_delta,
            "trust_score_delta": trust_delta,
            "classification_change": classification_change,
            "shared_indicators": shared,
            "unique_to_a": only_a,
            "unique_to_b": only_b,
            "summary": (
                f"Report B (#{item_b.id}) carries a "
                + (f"+{risk_delta}" if risk_delta > 0 else f"{risk_delta}")
                + f" risk score difference compared to Report A (#{item_a.id}). Classification: {classification_change}."
            )
        }
    }
