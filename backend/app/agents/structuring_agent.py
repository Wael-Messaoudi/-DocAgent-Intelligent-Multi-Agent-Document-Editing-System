from app.agents.base_agent import BaseAgent
from app.schemas.analysis import StructuredDocument, StructuredSummary


class StructuringAgent(BaseAgent):
    name = "structuring"
    prompt_file = "structuring.md"

    def summarize(self, text: str) -> StructuredSummary:
        return self.ask(f"TÂCHE : synthèse\n\n{self.wrap(text)}", StructuredSummary)

    def structure(self, text: str, instruction: str = "") -> StructuredDocument:
        extra = f"\nCONSIGNE : {instruction}" if instruction else ""
        return self.ask(f"TÂCHE : structuration{extra}\n\n{self.wrap(text)}", StructuredDocument)
