import { useDocumentStore } from "../../store/documentStore";
import { useDocument } from "../../hooks/useDocument";

export default function Header() {
  const doc = useDocumentStore((s) => s.doc);
  const { removeDoc } = useDocument();

  return (
    <header className="header">
      <div className="brand">
        <span className="logo">📄</span>
        <div>
          <h1>DocAgent</h1>
          <p>Assistant documentaire multi-agents</p>
        </div>
      </div>
      {doc && (
        <div className="header-right">
          <span className="doc-info">
            {doc.filename} · {doc.word_count} mots
          </span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={removeDoc}
            title="Supprime le document du serveur et revient à l'accueil"
          >
            🗑️ Supprimer &amp; nouveau
          </button>
        </div>
      )}
    </header>
  );
}
