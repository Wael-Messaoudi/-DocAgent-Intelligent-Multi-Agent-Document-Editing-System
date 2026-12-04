from app.agents.base_agent import BaseAgent
from app.schemas.analysis import DocumentAnalysis


class AnalysisAgent(BaseAgent):
    name = "analysis"
    prompt_file = "analysis.md"

    def run(self, text: str) -> DocumentAnalysis:
        return self.ask(f"Analyse ce document.\n\n{self.wrap(text)}", DocumentAnalysis)
