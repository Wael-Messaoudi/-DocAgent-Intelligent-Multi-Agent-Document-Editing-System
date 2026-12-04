import { useEffect, useRef, useState } from "react";
import { useDocumentStore } from "../../store/documentStore";
import { useChat } from "../../hooks/useChat";
import AgentStatus from "./AgentStatus";

const SUGGESTIONS = [
  "Corrige seulement l'introduction",
  "Rends le ton plus formel",
  "Quelles informations manquent ?",
  "Fais-moi une synthèse",
];

export default function ChatPanel() {
  const [input, setInput] = useState("");
  const { messages, send } = useChat();
  const busy = !!useDocumentStore((s) => s.activeAgent);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const submit = (text) => {
    if (!text.trim() || busy) return;
    setInput("");
    send(text);
  };

  return (
    <div className="chat">
      <AgentStatus />

      <div className="messages">
        {messages.length === 0 && (
          <p className="muted small">Dis à l'assistant ce que tu veux faire, en langage naturel.</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg msg-${m.role}`}>
            {m.role === "assistant" && m.agent && <span className="msg-agent">{m.agent}</span>}
            {m.content}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="chip" disabled={busy} onClick={() => submit(s)}>
            {s}
          </button>
        ))}
      </div>

      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <input
          className="input"
          placeholder="Ex. : corrige les fautes du paragraphe Budget..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={busy || !input.trim()}>
          Envoyer
        </button>
      </form>
    </div>
  );
}
