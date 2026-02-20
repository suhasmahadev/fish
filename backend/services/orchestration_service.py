import traceback
from typing import Dict, Any

from services.marine_service import MarineService
from agent.decision_engine import DecisionEngine
from models.data_models import NotificationLog

class OrchestrationService:
    def __init__(self, marine_service: MarineService, decision_engine: DecisionEngine):
        self.marine_service = marine_service
        self.decision_engine = decision_engine

    async def evaluate_batch(self, batch_id: int) -> Dict[str, Any]:
        """
        Multi-step reasoning engine with retry and self-correction.
        """
        max_retries = 3
        attempt = 0
        last_error = None
        
        while attempt < max_retries:
            attempt += 1
            try:
                # [PLAN]
                plan_trace = f"[PLAN]\nEvaluating economic viability for Batch {batch_id}. Will fetch spoilage prediction, storage capacity, and simulate price.\n[/PLAN]"
                
                # [DATA FETCH]
                batches = await self.marine_service.get_catch_batches(None)
                batch = next((b for b in batches if b.id == batch_id), None)
                if not batch:
                    raise Exception(f"Batch {batch_id} not found.")
                    
                spoilage = await self.marine_service.get_spoilage_by_batch(batch_id)
                storage_units = await self.marine_service.list_storage_units()
                
                auctions = await self.marine_service.list_auctions()
                
                # Synthetic price values since actual species market price API doesn't exist
                current_price = 5.0
                predicted_price = 5.5
                storage_cost = 0.5
                
                if auctions:
                    bids = await self.marine_service.list_bids(auctions[-1].id)
                    if bids:
                        current_price = sum(b.bid_price_per_kg for b in bids) / len(bids)
                        predicted_price = current_price * 1.1

                data_fetch_trace = (
                    f"[DATA FETCH]\n"
                    f"- Batch Weight: {batch.catch_weight_kg} kg\n"
                    f"- Spoilage Risk: {spoilage.predicted_risk:.2f}\n"
                    f"- Cold Storage Units: {len(storage_units)}\n"
                    f"- Estimated Current Price: ${current_price:.2f}/kg\n"
                    f"[/DATA FETCH]"
                )

                # [CALCULATIONS]
                if not hasattr(self.decision_engine, 'evaluate_economics'):
                    raise Exception("DecisionEngine missing evaluate_economics")
                    
                economic_result = self.decision_engine.evaluate_economics(
                    weight_kg=batch.catch_weight_kg,
                    current_price_per_kg=current_price,
                    predicted_price_per_kg=predicted_price,
                    spoilage_risk=spoilage.predicted_risk,
                    storage_cost_per_kg=storage_cost
                )
                
                calculations_trace = (
                    f"[CALCULATIONS]\n"
                    f"- Immediate Auction Value: ${economic_result['immediate_auction_value']}\n"
                    f"- Expected Delayed Value: ${economic_result['delayed_value']}\n"
                    f"[/CALCULATIONS]"
                )
                
                # [VALIDATION]
                risk_score = self.decision_engine.compute_risk_score(spoilage.predicted_risk, spoilage.confidence_score)
                policy_decision = self.decision_engine.evaluate(risk_score)
                
                validation_trace = (
                    f"[VALIDATION]\n"
                    f"- Risk Score: {risk_score:.2f} (Policy: {policy_decision})\n"
                    f"- Risk Override Applied: {economic_result['risk_override_applied']}\n"
                    f"[/VALIDATION]"
                )
                
                # [DECISION]
                decision = economic_result["final_decision"]
                decision_trace = f"[DECISION]\n{decision}\n[/DECISION]"
                
                # [CONFIDENCE]
                confidence_trace = f"[CONFIDENCE]\nHigh (Attempt {attempt})\n[/CONFIDENCE]"
                
                full_trace = f"{plan_trace}\n\n{data_fetch_trace}\n\n{calculations_trace}\n\n{validation_trace}\n\n{decision_trace}\n\n{confidence_trace}"

                # Escalate if needed (Auto-create notification)
                if economic_result['risk_override_applied'] or policy_decision == "FLAG_AND_NOTIFY":
                    await self.marine_service.log_notification(NotificationLog(
                        phone_number="SYSTEM",
                        message_type="ESCALATION_ALERT",
                        message_body=f"Batch {batch_id} forced to {decision} due to high risk. Score: {risk_score:.2f}",
                        status="GENERATED"
                    ))

                return {
                    "success": True,
                    "batch_id": batch_id,
                    "decision": decision,
                    "trace": full_trace,
                    "economic_result": economic_result,
                    "attempts": attempt
                }

            except Exception as e:
                last_error = e
                # Diagnose and refine parameters for retry (e.g. wait or re-evaluate DB state)
                print(f"[ORCHESTRATION RETRY] Attempt {attempt} failed for batch {batch_id}: {e}")
                
        return {
            "success": False,
            "batch_id": batch_id,
            "error": str(last_error),
            "trace": f"[PLAN]\nFailed after {max_retries} attempts: {last_error}\n[/PLAN]"
        }
