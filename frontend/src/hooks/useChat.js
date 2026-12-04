import { api } from "../services/api";
import { useDocumentStore } from "../store/documentStore";

const st = () => useDocumentStore.getState();

export function useChat() {
  const messages = useDocumentStore((s) => s.messages);

  const send = async (text) => {
    const { doc, messages: current, patch } = st();
    const message = text.trim();
    if (!doc || !message) return;

    const history = current.map(({ role, content }) => ({ role, content }));
    patch({
      messages: [...current, { role: "user", content: message }],
      activeAgent: "orchestrator",
      error: null,
      notice: null,
    });

    try {
      const r = await api.chat(doc.id, message, history);
      const update = {
        messages: [...st().messages, { role: "assistant", content: r.reply, agent: r.agent }],
      };
      if (r.analysis) Object.assign(update, { analysis: r.analysis, tab: "analysis" });
      if (r.issues) Object.assign(update, { issues: r.issues, tab: "issues" });
      if (r.summary) Object.assign(update, { summary: r.summary, tab: "summary" });
      if (r.structured) Object.assign(update, { structured: r.structured, tab: "structure" });
      if (r.intent === "correct") {
        Object.assign(update, { changes: r.changes, view: r.changes.length ? "changes" : "document" });
      }
      patch(update);
    } catch (e) {
      patch({
        messages: [...st().messages, { role: "assistant", content: `⚠️ ${e.message}`, agent: "error" }],
        error: e.message,
      });
    } finally {
      patch({ activeAgent: null });
    }
  };

  return { messages, send };
}
