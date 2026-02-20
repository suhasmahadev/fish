from .economic_evaluator import EconomicEvaluator

class DecisionEngine:
    """
    Pure policy engine.
    No DB access.
    No service calls.
    No side effects.
    """

    def __init__(self, risk_threshold: float = 0.65):
        self.risk_threshold = risk_threshold
        self.monitor_threshold = 0.45
        self.economic_evaluator = EconomicEvaluator(risk_threshold=0.8)

    def evaluate_economics(
        self,
        weight_kg: float,
        current_price_per_kg: float,
        predicted_price_per_kg: float,
        spoilage_risk: float,
        storage_cost_per_kg: float = 0.5
    ) -> dict:
        return self.economic_evaluator.evaluate(
            weight_kg,
            current_price_per_kg,
            predicted_price_per_kg,
            spoilage_risk,
            storage_cost_per_kg
        )

    def compute_risk_score(self, predicted_risk: float, confidence_score: float) -> float:
        """
        Deterministic risk scoring formula.
        """
        return predicted_risk * confidence_score

    def evaluate(self, risk_score: float) -> str:
        """
        Returns decision label.
        """
        if risk_score >= self.risk_threshold:
            return "FLAG_AND_NOTIFY"

        if risk_score >= self.monitor_threshold:
            return "MONITOR"

        return "SAFE"
