from app.agents.base_agent import BaseAgent
from app.schemas.change import Change, ChangeProposal
from app.services.diff_service import locate_changes

DEFAULT_INSTRUCTION = "Corrige les fautes et améliore la clarté sur l'ensemble du document."


class CorrectionAgent(BaseAgent):
    name = "correction"
    prompt_file = "correction.md"

    def run(self, text: str, instruction: str = "") -> list[Change]:
        user = f"CONSIGNE : {instruction.strip() or DEFAULT_INSTRUCTION}\n\n{self.wrap(text)}"
        proposal = self.ask(user, ChangeProposal)
        # Filtre anti-hallucination : on garde seulement les passages réellement présents
        return locate_changes(text, proposal.changes)
