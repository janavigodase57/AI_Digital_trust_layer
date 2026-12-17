from typing import List, Tuple
from schemas import RiskFactor

class RiskEngine:
    @staticmethod
    def calculate_score(factors: List[RiskFactor]) -> Tuple[int, int, str, str]:
        """
        Calculates cumulative risk score, trust score, risk level, and standardized verdict.
        Risk score is capped at 100 and min at 0.
        
        Risk Categories:
        0 - 29: Low Risk -> "No obvious risk indicators"
        30 - 59: Medium Risk -> "Needs caution"
        60 - 100: High Risk -> "Potentially suspicious"
        """
        raw_risk = sum(f.score_contribution for f in factors)
        risk_score = max(0, min(100, raw_risk))
        trust_score = 100 - risk_score

        if risk_score <= 29:
            risk_level = "Low Risk"
            verdict = "No obvious risk indicators"
        elif risk_score <= 59:
            risk_level = "Medium Risk"
            verdict = "Needs caution"
        else:
            risk_level = "High Risk"
            verdict = "Potentially suspicious"

        return risk_score, trust_score, risk_level, verdict

risk_engine = RiskEngine()
