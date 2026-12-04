import { useDocument } from "../../hooks/useDocument";

// Mini rendu Markdown (titres, listes, gras, marqueurs [À COMPLÉTER]) sans dépendance externe.
function inline(text) {
  return text.split(/(\*\*[^*]+\*\*|\[À COMPLÉTER\])/g).map((part, i) => {
    if (part === "[À COMPLÉTER]") return <mark key={i} className="todo">{part}</mark>;
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    return part;
  });
}

function renderMarkdown(md) {
  const out = [];
  let list = [];
  const flush = () => {
    if (list.length) {
      out.push(
        <ul key={`ul${out.length}`}>
          {list.map((t, i) => <li key={i}>{inline(t)}</li>)}
        </ul>
      );
      list = [];
    }
  };

  md.split("\n").forEach((raw) => {
    const line = raw.trimEnd();
    if (/^[-*]\s+/.test(line)) {
      list.push(line.replace(/^[-*]\s+/, ""));
      return;
    }
    flush();
    const h = line.match(/^(#{1,3})\s+(.*)/);
    if (h) {
      const Tag = `h${h[1].length + 1}`;
      out.push(<Tag key={`h${out.length}`}>{inline(h[2])}</Tag>);
    } else if (line.trim().startsWith("|")) {
      out.push(<p key={`t${out.length}`} className="mono">{line}</p>);
    } else if (line.trim()) {
      out.push(<p key={`p${out.length}`}>{inline(line)}</p>);
    }
  });
  flush();
  return out;
}

export default function StructureView({ structured }) {
  const { loadText } = useDocument();

  return (
    <div className="card-stack">
      <div className="structured">{renderMarkdown(structured.markdown)}</div>

      {structured.missing_fields.length > 0 && (
        <>
          <h4>Informations à compléter</h4>
          <ul>{structured.missing_fields.map((f, i) => <li key={i}>{f}</li>)}</ul>
        </>
      )}

      <button
        className="btn btn-sm"
        onClick={() => loadText(structured.markdown, "document-structure.md")}
      >
        📥 Utiliser comme nouveau document
      </button>
    </div>
  );
}
