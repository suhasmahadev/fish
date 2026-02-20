class EconomicEvaluator:
    """
    Evaluates the economic viability of storing vs. auctioning marine catch batches.
    No direct DB access. Pure computation layer.
    """

    def __init__(self, risk_threshold: float = 0.8):
        self.risk_threshold = risk_threshold

    def evaluate(
        self,
        weight_kg: float,
        current_price_per_kg: float,
        predicted_price_per_kg: float,
        spoilage_risk: float, # 0.0 to 1.0 (1.0 = 100% spoiled)
        storage_cost_per_kg: float = 0.5 # default synthetic cost
    ) -> dict:
        """
        Calculates Expected Delayed Value vs Immediate Auction Value.
        Returns a structured dictionary with the decision and breakdown.
        """
        
        survival_probability = 1.0 - spoilage_risk
        
        # 1. Immediate Auction Value
        immediate_auction_value = current_price_per_kg * weight_kg
        
        # 2. Delayed Value
        delayed_value = (predicted_price_per_kg * survival_probability * weight_kg) - (storage_cost_per_kg * weight_kg)
        
        # Base decision based on economics
        if delayed_value > immediate_auction_value:
            economic_decision = "STORE"
        else:
            economic_decision = "AUCTION"
            
        # Risk override
        final_decision = economic_decision
        risk_override_applied = False
        if spoilage_risk > self.risk_threshold:
            final_decision = "AUCTION"
            risk_override_applied = True
            
        return {
            "immediate_auction_value": round(immediate_auction_value, 2),
            "delayed_value": round(delayed_value, 2),
            "spoilage_risk": round(spoilage_risk, 4),
            "survival_probability": round(survival_probability, 4),
            "economic_decision": economic_decision,
            "final_decision": final_decision,
            "risk_override_applied": risk_override_applied,
            "metrics_used": {
                "weight_kg": weight_kg,
                "current_price_per_kg": current_price_per_kg,
                "predicted_price_per_kg": predicted_price_per_kg,
                "storage_cost_per_kg": storage_cost_per_kg
            }
        }
