from app.agents.base_agent import BaseAgent
from app.schemas.issue import IssuesReport, Severity

_ORDER = {Severity.high: 0, Severity.medium: 1, Severity.low: 2}


class VerificationAgent(BaseAgent):
    name = "verification"
    prompt_file = "verification.md"

    def run(self, text: str) -> IssuesReport:
        report = self.ask(
            f"Vérifie la cohérence et la complétude de ce document.\n\n{self.wrap(text)}",
            IssuesReport,
        )
        report.issues.sort(key=lambda i: _ORDER[i.severity])
        for n, issue in enumerate(report.issues, 1):
            issue.id = f"i{n}"
        return report
