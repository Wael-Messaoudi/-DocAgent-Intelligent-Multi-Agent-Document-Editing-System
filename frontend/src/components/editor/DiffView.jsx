import { useDocumentStore } from "../../store/documentStore";
import { useDocument } from "../../hooks/useDocument";

const CATEGORY = {
  spelling: "Orthographe",
  grammar: "Grammaire",
  style: "Style",
  simplification: "Simplification",
  structure: "Structure",
};

const STATUS_LABEL = { pending: "En attente", accepted: "Accepté", rejected: "Refusé" };

export default function DiffView() {
  const changes = useDocumentStore((s) => s.changes);
  const { decide, acceptAll, rejectAll, applyChanges, resetDoc } = useDocument();

  const accepted = changes.filter((c) => c.status === "accepted").length;

  if (!changes.length) {
    return (
      <div className="empty">
        <p>Aucune modification en attente.</p>
        <p className="muted small">
          Clique sur « Corriger » ou demande-le dans le chat (ex. « corrige seulement l'introduction »).
        </p>
        <button className="btn btn-sm btn-ghost" onClick={resetDoc}>
          ↩️ Revenir au texte d'origine
        </button>
      </div>
    );
  }

  return (
    <div className="diff">
      <div className="diff-toolbar">
        <strong>
          {changes.length} modification(s) · {accepted} acceptée(s)
        </strong>
        <div className="row">
          <button className="btn btn-sm" onClick={acceptAll}>✅ Tout accepter</button>
          <button className="btn btn-sm" onClick={rejectAll}>❌ Tout refuser</button>
          <button className="btn btn-sm btn-primary" disabled={!accepted} onClick={applyChanges}>
            Appliquer ({accepted})
          </button>
        </div>
      </div>

      <ul className="change-list">
        {changes.map((c) => (
          <li key={c.id} className={`change change-${c.status}`}>
            <div className="change-head">
              <span className="badge">{CATEGORY[c.category] || c.category}</span>
              <span className={`status status-${c.status}`}>{STATUS_LABEL[c.status]}</span>
            </div>

            <p className="diff-text">
              {c.diff.map((p, i) => (
                <span key={i} className={`d-${p.op}`}>
                  {p.text}
                </span>
              ))}
            </p>

            {c.reason && <p className="muted small">💡 {c.reason}</p>}

            <div className="row">
              <button
                className="btn btn-sm"
                disabled={c.status === "accepted"}
                onClick={() => decide(c.id, "accepted")}
              >
                Accepter
              </button>
              <button
                className="btn btn-sm btn-ghost"
                disabled={c.status === "rejected"}
                onClick={() => decide(c.id, "rejected")}
              >
                Refuser
              </button>
            </div>
          </li>
        ))}
      </ul>

      <button className="btn btn-sm btn-ghost" onClick={resetDoc}>
        ↩️ Revenir au texte d'origine
      </button>
    </div>
  );
}
