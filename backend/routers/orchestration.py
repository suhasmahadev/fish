from fastapi import APIRouter, status, BackgroundTasks
from typing import Dict, Any
from pydantic import BaseModel

from agent.automation import AutomationEngine
from services.marine_service import MarineService
from repos.marine_repo import MarineRepo
from agent.decision_engine import DecisionEngine
from services.orchestration_service import OrchestrationService

router = APIRouter()
automation_engine = AutomationEngine()
repo = MarineRepo()
service = MarineService(repo)
decision_engine = DecisionEngine()
orchestration_service = OrchestrationService(service, decision_engine)

class EvaluateBatchRequest(BaseModel):
    batch_id: int

@router.post("/evaluate-batch", status_code=status.HTTP_200_OK)
async def evaluate_batch(req: EvaluateBatchRequest) -> Dict[str, Any]:
    """
    Runs the multi-step reasoning orchestration on a single batch.
    """
    return await orchestration_service.evaluate_batch(req.batch_id)

@router.post("/full-system-scan", status_code=status.HTTP_202_ACCEPTED)
async def full_system_scan(background_tasks: BackgroundTasks):
    """
    Triggers a manual full system scan for spoilage risks, temp violations, and storage overload.
    """
    background_tasks.add_task(automation_engine.monitor_all_batches)
    return {"message": "Full system scan initiated in background."}

@router.get("/status", status_code=status.HTTP_200_OK)
async def get_orchestration_status() -> Dict[str, Any]:
    """
    Returns the status of the background orchestration loop.
    """
    jobs = automation_engine.scheduler.get_jobs()
    return {
        "status": "RUNNING" if jobs else "STOPPED",
        "active_jobs": len(jobs),
        "scheduler_running": automation_engine.scheduler.running
    }
