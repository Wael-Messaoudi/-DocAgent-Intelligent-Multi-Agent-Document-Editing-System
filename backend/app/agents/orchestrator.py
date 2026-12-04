from app.agents.analysis_agent import AnalysisAgent
from app.agents.base_agent import BaseAgent
from app.agents.correction_agent import CorrectionAgent
from app.agents.research_agent import ResearchAgent
from app.agents.structuring_agent import StructuringAgent
from app.agents.verification_agent import VerificationAgent
from app.schemas.analysis import DocumentAnalysis, ResearchAnswer, StructuredDocument, StructuredSummary
from app.schemas.change import Change
from app.schemas.chat import ChatMessage, ChatResponse, IntentDecision
from app.schemas.issue import IssuesReport
from app.services import rag_service
from app.services.store import Session


class Orchestrator(BaseAgent):
    """Comprend la demande en langage naturel et délègue à l'agent spécialisé."""

    name = "orchestrator"
    prompt_file = "orchestrator.md"

    def __init__(self) -> None:
        super().__init__()
        self.analysis_agent = AnalysisAgent()
        self.correction_agent = CorrectionAgent()
        self.verification_agent = VerificationAgent()
        self.structuring_agent = StructuringAgent()
        self.research_agent = ResearchAgent()

    # ---- actions directes (utilisées par les routes ET par le chat) ----
    def analyze(self, s: Session) -> DocumentAnalysis:
        s.analysis = self.analysis_agent.run(s.text)
        return s.analysis

    def correct(self, s: Session, instruction: str = "") -> list[Change]:
        s.changes = self.correction_agent.run(s.text, instruction)
        return s.changes

    def verify(self, s: Session) -> IssuesReport:
        s.issues = self.verification_agent.run(s.text)
        return s.issues

    def summarize(self, s: Session) -> StructuredSummary:
        s.summary = self.structuring_agent.summarize(s.text)
        return s.summary

    def structure(self, s: Session, instruction: str = "") -> StructuredDocument:
        return self.structuring_agent.structure(s.text, instruction)

    def research(self, s: Session, question: str) -> ResearchAnswer:
        return self.research_agent.run(question, rag_service.retrieve(s.text, question))

    # ---- chat en langage naturel ----
    def chat(self, s: Session, message: str, history: list[ChatMessage]) -> ChatResponse:
        recent = "\n".join(f"{m.role}: {m.content}" for m in history[-6:])
        decision = self.ask(
            f"HISTORIQUE :\n{recent or '(vide)'}\n\nMESSAGE : {message}", IntentDecision
        )
        intent, instr = decision.intent, decision.scope_instruction or message

        if intent == "analyze":
            a = self.analyze(s)
            return ChatResponse(
                agent="analysis", intent=intent, analysis=a,
                reply=f"Analyse terminée : {a.doc_type}, {len(a.sections)} section(s) identifiée(s).",
            )
        if intent == "correct":
            changes = self.correct(s, instr)
            return ChatResponse(
                agent="correction", intent=intent, changes=changes,
                reply=f"{len(changes)} modification(s) proposée(s). Vérifie-les avant de valider.",
            )
        if intent == "verify":
            r = self.verify(s)
            return ChatResponse(
                agent="verification", intent=intent, issues=r,
                reply=f"{len(r.issues)} problème(s) détecté(s). Score de cohérence : {r.consistency_score}/100.",
            )
        if intent == "summarize":
            summary = self.summarize(s)
            return ChatResponse(
                agent="structuring", intent=intent, summary=summary,
                reply="Voici la synthèse structurée du document.",
            )
        if intent == "structure":
            doc = self.structure(s, decision.scope_instruction)
            return ChatResponse(
                agent="structuring", intent=intent, structured=doc,
                reply="Document restructuré. Les éléments manquants sont marqués [À COMPLÉTER].",
            )
        if intent == "research":
            ans = self.research(s, message)
            return ChatResponse(agent="research", intent=intent, reply=ans.answer)

        return ChatResponse(
            agent="orchestrator", intent="chitchat",
            reply=decision.reply or "Que veux-tu faire : analyser, corriger, vérifier ou synthétiser ?",
        )
