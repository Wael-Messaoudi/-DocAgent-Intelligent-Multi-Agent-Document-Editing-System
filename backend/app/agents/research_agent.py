from app.agents.base_agent import BaseAgent
from app.schemas.analysis import ResearchAnswer


class ResearchAgent(BaseAgent):
    name = "research"
    prompt_file = "research.md"

    def run(self, question: str, passages: list[str]) -> ResearchAnswer:
        context = "\n\n---\n\n".join(passages)
        return self.ask(f"QUESTION : {question}\n\nEXTRAITS :\n{context}", ResearchAnswer)
