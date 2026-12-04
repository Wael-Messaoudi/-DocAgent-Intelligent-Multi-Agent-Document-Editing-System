export default function SummaryCard({ summary }) {
  return (
    <div className="card-stack">
      <h3>{summary.title}</h3>
      <p>{summary.executive_summary}</p>

      {summary.key_points.length > 0 && (
        <>
          <h4>Points clés</h4>
          <ul>{summary.key_points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </>
      )}

      {summary.sections.length > 0 && (
        <>
          <h4>Sections</h4>
          <ul className="plain">
            {summary.sections.map((s, i) => (
              <li key={i}><strong>{s.title}</strong> — {s.summary}</li>
            ))}
          </ul>
        </>
      )}

      {summary.key_data.length > 0 && (
        <>
          <h4>Données clés</h4>
          <table className="table">
            <tbody>
              {summary.key_data.map((d, i) => (
                <tr key={i}><td className="muted">{d.type}</td><td>{d.value}</td></tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {summary.action_items.length > 0 && (
        <>
          <h4>Actions à mener</h4>
          <ul>{summary.action_items.map((a, i) => <li key={i}>{a}</li>)}</ul>
        </>
      )}

      {summary.open_questions.length > 0 && (
        <>
          <h4>Questions ouvertes</h4>
          <ul>{summary.open_questions.map((q, i) => <li key={i}>{q}</li>)}</ul>
        </>
      )}
    </div>
  );
}
