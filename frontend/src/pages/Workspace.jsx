import { useEffect } from "react";
import { useDocumentStore } from "../store/documentStore";
import { useDocument } from "../hooks/useDocument";
import Header from "../components/common/Header";
import DocumentInput from "../components/editor/DocumentInput";
import DocumentViewer from "../components/editor/DocumentViewer";
import DiffView from "../components/editor/DiffView";
import ChatPanel from "../components/chat/ChatPanel";
import AnalysisCard from "../components/analysis/AnalysisCard";
import IssuesList from "../components/analysis/IssuesList";
import SummaryCard from "../components/analysis/SummaryCard";
import StructureView from "../components/analysis/StructureView";
import ExportMenu from "../components/export/ExportMenu";

const RESULT_TABS = [
  ["analysis", "🔍 Analyse"],
  ["issues", "🧪 Cohérence"],
  ["summary", "📝 Synthèse"],
  ["structure", "🗂️ Structure"],
];

function Empty({ text, label, onClick, disabled }) {
  return (
    <div className="empty">
      <p className="muted">{text}</p>
      <button className="btn btn-sm" onClick={onClick} disabled={disabled}>
        {label}
      </button>
    </div>
  );
}

function ResultsPanel({ actions, busy }) {
  const tab = useDocumentStore((s) => s.tab);
  const patch = useDocumentStore((s) => s.patch);
  const analysis = useDocumentStore((s) => s.analysis);
  const issues = useDocumentStore((s) => s.issues);
  const summary = useDocumentStore((s) => s.summary);
  const structured = useDocumentStore((s) => s.structured);

  return (
    <section className="panel results">
      <div className="tabs">
        {RESULT_TABS.map(([id, label]) => (
          <button key={id} className={`tab ${tab === id ? "tab-active" : ""}`} onClick={() => patch({ tab: id })}>
            {label}
          </button>
        ))}
      </div>

      <div className="panel-body">
        {tab === "analysis" &&
          (analysis ? (
            <AnalysisCard analysis={analysis} />
          ) : (
            <Empty text="Pas encore d'analyse." label="Lancer l'analyse" onClick={actions.analyze} disabled={busy} />
          ))}
        {tab === "issues" &&
          (issues ? (
            <IssuesList report={issues} />
          ) : (
            <Empty
              text="Aucune vérification effectuée."
              label="Vérifier la cohérence"
              onClick={actions.verify}
              disabled={busy}
            />
          ))}
        {tab === "summary" &&
          (summary ? (
            <SummaryCard summary={summary} />
          ) : (
            <Empty text="Pas encore de synthèse." label="Générer la synthèse" onClick={actions.summarize} disabled={busy} />
          ))}
        {tab === "structure" &&
          (structured ? (
            <StructureView structured={structured} />
          ) : (
            <Empty
              text="Le document n'a pas encore été restructuré."
              label="Structurer le document"
              onClick={() => actions.structure()}
              disabled={busy}
            />
          ))}
      </div>
    </section>
  );
}

export default function Workspace({ initialText = "", onApply, embedded = false }) {
  const doc = useDocumentStore((s) => s.doc);
  const view = useDocumentStore((s) => s.view);
  const patch = useDocumentStore((s) => s.patch);
  const error = useDocumentStore((s) => s.error);
  const notice = useDocumentStore((s) => s.notice);
  const activeAgent = useDocumentStore((s) => s.activeAgent);
  const changesCount = useDocumentStore((s) => s.changes.length);
  const actions = useDocument();

  const busy = !!activeAgent;

  // Intégration : charge automatiquement le texte fourni par le projet principal
  useEffect(() => {
    if (initialText && !useDocumentStore.getState().doc) {
      actions.loadText(initialText, "texte-integre.txt");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialText]);

  return (
    <div className={`workspace ${embedded ? "embedded" : ""}`}>
      {!embedded && <Header />}

      {error && (
        <div className="banner banner-error">
          ⚠️ {error}
          <button className="link" onClick={() => patch({ error: null })}>Fermer</button>
        </div>
      )}
      {notice && (
        <div className="banner banner-info">
          ℹ️ {notice}
          <button className="link" onClick={() => patch({ notice: null })}>Fermer</button>
        </div>
      )}

      {!doc ? (
        <DocumentInput />
      ) : (
        <>
          <div className="toolbar">
            <button className="btn" disabled={busy} onClick={actions.analyze}>🔍 Analyser</button>
            <button className="btn" disabled={busy} onClick={actions.verify}>🧪 Vérifier</button>
            <button className="btn" disabled={busy} onClick={() => actions.correct()}>✍️ Corriger</button>
            <button className="btn" disabled={busy} onClick={actions.summarize}>📝 Synthèse</button>
            <button className="btn" disabled={busy} onClick={() => actions.structure()}>🗂️ Structurer</button>
            <span className="spacer" />
            <ExportMenu />
            {onApply && (
              <button className="btn btn-primary" onClick={() => onApply(doc.text)}>
                ✅ Utiliser ce texte
              </button>
            )}
          </div>

          <div className="grid">
            <section className="panel left">
              <div className="tabs">
                <button
                  className={`tab ${view === "document" ? "tab-active" : ""}`}
                  onClick={() => patch({ view: "document" })}
                >
                  📄 Document
                </button>
                <button
                  className={`tab ${view === "changes" ? "tab-active" : ""}`}
                  onClick={() => patch({ view: "changes" })}
                >
                  🔀 Modifications {changesCount > 0 && <span className="count">{changesCount}</span>}
                </button>
              </div>
              <div className="panel-body">{view === "document" ? <DocumentViewer /> : <DiffView />}</div>
            </section>

            <div className="right">
              <ResultsPanel actions={actions} busy={busy} />
              <section className="panel chat-panel">
                <ChatPanel />
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
