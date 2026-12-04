from functools import lru_cache

from app.agents.orchestrator import Orchestrator


@lru_cache
def get_orchestrator() -> Orchestrator:
    return Orchestrator()
