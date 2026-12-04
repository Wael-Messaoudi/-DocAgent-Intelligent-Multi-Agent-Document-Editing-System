import { useDocument } from "../../hooks/useDocument";

const SEVERITY = { high: "Critique", medium: "Moyenne", low: "Faible" };
const TYPE = {
  contradiction: "Contradiction",
  missing_info: "Info manquante",
  inconsistency: "Incohérence",
  ambiguity: "Ambiguïté",
};

export default function IssuesList({ report }) {
  const { correct } = useDocument();
  const score = report.consistency_score;
  const level = score >= 80 ? "good" : score >= 50 ? "mid" : "bad";

  const askFix = (issue) =>
    correct(
      `Corrige ce problème : ${issue.description}. Passage concerné : « ${issue.excerpt} ». Suggestion : ${issue.suggestion}`
    );

  return (
    <div className="card-stack">
      <div className="score-box">
        <div className="row between">
          <strong>Score de cohérence</strong>
          <strong>{score}/100</strong>
        </div>
        <div className="score">
          <div className={`bar bar-${level}`} style={{ width: `${score}%` }} />
        </div>
        {report.verdict && <p className="muted small">{report.verdict}</p>}
      </div>

      {report.issues.length === 0 && <p>✅ Aucun problème détecté.</p>}

      <ul className="issue-list">
        {report.issues.map((issue) => (
          <li key={issue.id} className={`issue sev-${issue.severity}`}>
            <div className="row">
              <span className="badge">{TYPE[issue.type] || issue.type}</span>
              <span className={`sev sev-tag-${issue.severity}`}>{SEVERITY[issue.severity]}</span>
            </div>
            <blockquote>{issue.excerpt}</blockquote>
            <p>{issue.description}</p>
            <p className="muted small">💡 {issue.suggestion}</p>
            {issue.type !== "missing_info" && (
              <button className="btn btn-sm" onClick={() => askFix(issue)}>
                ✍️ Proposer une correction
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
