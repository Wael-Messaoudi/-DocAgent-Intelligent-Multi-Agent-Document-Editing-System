import { useDocumentStore } from "../../store/documentStore";

const AGENTS = [
  { id: "orchestrator", label: "Orchestrateur", icon: "🧭" },
  { id: "analysis", label: "Analyse", icon: "🔍" },
  { id: "correction", label: "Correction", icon: "✍️" },
  { id: "verification", label: "Vérification", icon: "🧪" },
  { id: "structuring", label: "Structuration", icon: "🗂️" },
  { id: "research", label: "Recherche", icon: "📚" },
];

export default function AgentStatus() {
  const active = useDocumentStore((s) => s.activeAgent);

  return (
    <div className="agents" aria-live="polite">
      {AGENTS.map((a) => (
        <span key={a.id} className={`agent ${active === a.id ? "agent-active" : ""}`}>
          {a.icon} {a.label}
        </span>
      ))}
      {active && <span className="agent-working">⏳ Traitement en cours...</span>}
    </div>
  );
}
