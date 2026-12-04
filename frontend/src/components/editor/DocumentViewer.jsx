import { useDocumentStore } from "../../store/documentStore";

/** Découpe le texte en segments, en isolant les passages visés par des modifications. */
function buildSegments(text, changes) {
  const sorted = changes.filter((c) => c.start >= 0).sort((a, b) => a.start - b.start);
  const segments = [];
  let pos = 0;
  for (const c of sorted) {
    if (c.start < pos) continue;
    if (c.start > pos) segments.push({ text: text.slice(pos, c.start) });
    const end = c.start + c.original.length;
    segments.push({ text: text.slice(c.start, end), change: c });
    pos = end;
  }
  if (pos < text.length) segments.push({ text: text.slice(pos) });
  return segments;
}

export default function DocumentViewer() {
  const doc = useDocumentStore((s) => s.doc);
  const changes = useDocumentStore((s) => s.changes);
  const patch = useDocumentStore((s) => s.patch);
  if (!doc) return null;

  const segments = buildSegments(doc.text, changes);

  return (
    <div className="viewer">
      {changes.length > 0 && (
        <p className="muted small">
          Les passages surlignés ont une modification proposée (clique pour la voir).
        </p>
      )}
      <div className="doc-text">
        {segments.map((seg, i) =>
          seg.change ? (
            <mark
              key={i}
              className={`hl hl-${seg.change.status}`}
              title={seg.change.reason}
              onClick={() => patch({ view: "changes" })}
            >
              {seg.text}
            </mark>
          ) : (
            <span key={i}>{seg.text}</span>
          )
        )}
      </div>
    </div>
  );
}
