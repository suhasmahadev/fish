from apscheduler.schedulers.asyncio import AsyncIOScheduler

from .supervisor import SupervisorAgent
from .domain_agents import RiskDomainAgent
from services.marine_service import MarineService
from repos.marine_repo import MarineRepo
from models.data_models import NotificationLog

class AutomationEngine:
    """
    Handles periodic autonomous execution.
    Fully independent from LLM.
    No DB modifications.
    """

    def __init__(self):
        self.supervisor = SupervisorAgent()
        self.risk_agent = RiskDomainAgent()
        self.scheduler = AsyncIOScheduler()
        self.marine_service = MarineService(MarineRepo())

    async def monitor_all_batches(self):
        """
        Periodically checks all batches and triggers supervisor logic.
        Protected against batch-level failures.
        Also scans for temperature violations and storage overload.
        """
        print("[AUTOMATION] Starting system scan...")
        
        # 1. Evaluate Storage Overload & Temperature Violations
        try:
            storage_units = await self.marine_service.list_storage_units()
            for unit in storage_units:
                if unit.max_capacity_kg and unit.max_capacity_kg > 0:
                    load_ratio = unit.current_load_kg / unit.max_capacity_kg
                    if load_ratio > 0.95:
                        await self.marine_service.log_notification(NotificationLog(
                            phone_number="SYSTEM",
                            message_type="STORAGE_OVERLOAD",
                            message_body=f"Storage Unit {unit.id} is at {load_ratio*100:.1f}% capacity.",
                            status="GENERATED"
                        ))
                
                if unit.current_temp is not None and unit.current_temp > 4.0:
                    await self.marine_service.log_notification(NotificationLog(
                        phone_number="SYSTEM",
                        message_type="TEMPERATURE_ALERT",
                        message_body=f"Storage Unit {unit.id} temperature breached threshold: {unit.current_temp:.1f}°C.",
                        status="GENERATED"
                    ))
        except Exception as e:
            print(f"[AUTOMATION ERROR] Failed to check storage: {e}")

        # 2. Evaluate Spoilage Risk on active batches
        try:
            batches = await self.risk_agent.list_batches()
        except Exception as e:
            # Prevent scheduler crash if DB fails
            print(f"[AUTOMATION ERROR] Failed to fetch batches: {e}")
            return

        for batch in batches:
            try:
                await self.supervisor.monitor_batch(batch.id)
            except Exception as e:
                # Prevent single batch failure from stopping loop
                print(
                    f"[AUTOMATION ERROR] Batch {batch.id} failed: {e}"
                )

    def start(self, interval_minutes: int = 10):
        """
        Starts background monitoring.
        """

        self.scheduler.add_job(
            self.monitor_all_batches,
            "interval",
            minutes=interval_minutes,
        )

        self.scheduler.start()
        print(f"[AUTOMATION] Scheduler started with {interval_minutes}m interval.")
