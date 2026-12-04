import { useDocumentStore } from "../../store/documentStore";
import { api } from "../../services/api";

const FORMATS = [
  ["docx", "Word (.docx)"],
  ["pdf", "PDF"],
  ["md", "Markdown"],
  ["json", "JSON (avec analyses)"],
  ["txt", "Texte brut"],
];

export default function ExportMenu() {
  const doc = useDocumentStore((s) => s.doc);
  const changes = useDocumentStore((s) => s.changes);
  if (!doc) return null;

  const unapplied = changes.filter((c) => c.status === "accepted").length;

  return (
    <details className="menu">
      <summary className="btn">⬇️ Exporter</summary>
      <div className="menu-list">
        {unapplied > 0 && (
          <p className="warn small">
            ⚠️ {unapplied} modification(s) acceptée(s) non appliquée(s) : clique d'abord sur « Appliquer ».
          </p>
        )}
        {FORMATS.map(([format, label]) => (
          <a key={format} href={api.exportUrl(doc.id, format)} download>
            {label}
          </a>
        ))}
      </div>
    </details>
  );
}
