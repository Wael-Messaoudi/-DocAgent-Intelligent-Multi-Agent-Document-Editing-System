export default function AnalysisCard({ analysis }) {
  const byType = analysis.entities.reduce((acc, e) => {
    (acc[e.type] = acc[e.type] || []).push(e.value);
    return acc;
  }, {});

  return (
    <div className="card-stack">
      <div className="kv">
        <div><span className="muted">Type</span><strong>{analysis.doc_type}</strong></div>
        <div><span className="muted">Langue</span><strong>{analysis.language}</strong></div>
        <div><span className="muted">Ton</span><strong>{analysis.tone || "—"}</strong></div>
      </div>

      <h3>{analysis.title}</h3>
      <p>{analysis.main_topic}</p>

      <h4>Sections</h4>
      <ul className="plain">
        {analysis.sections.map((s, i) => (
          <li key={i}>
            <strong>{s.title}</strong> — {s.summary}
          </li>
        ))}
      </ul>

      {Object.keys(byType).length > 0 && (
        <>
          <h4>Entités détectées</h4>
          {Object.entries(byType).map(([type, values]) => (
            <div key={type} className="entity-row">
              <span className="muted">{type}</span>
              {values.map((v, i) => (
                <span key={i} className="chip chip-static">{v}</span>
              ))}
            </div>
          ))}
        </>
      )}

      {analysis.quality_notes.length > 0 && (
        <>
          <h4>Remarques qualité</h4>
          <ul>
            {analysis.quality_notes.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
