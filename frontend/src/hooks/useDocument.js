import { api } from "../services/api";
import { useDocumentStore } from "../store/documentStore";

const st = () => useDocumentStore.getState();

// Résultats remis à zéro quand le texte du document change
const FRESH = {
  analysis: null,
  issues: null,
  summary: null,
  structured: null,
  changes: [],
  view: "document",
  tab: "analysis",
};

/** Exécute une action en signalant quel agent travaille et en capturant les erreurs. */
async function run(agent, fn) {
  const { patch } = st();
  patch({ error: null, notice: null, ...(agent ? { activeAgent: agent } : {}) });
  try {
    return await fn();
  } catch (e) {
    patch({ error: e.message || "Erreur inconnue" });
    return null;
  } finally {
    patch({ activeAgent: null });
  }
}

export function useDocument() {
  const doc = useDocumentStore((s) => s.doc);

  const loadText = (text, filename = "document.txt") =>
    run("ingest", async () => {
      const d = await api.createFromText(text, filename);
      st().patch({ doc: d, messages: [], ...FRESH });
      return d;
    });

  const uploadFile = (file) =>
    run("ingest", async () => {
      const d = await api.upload(file);
      st().patch({ doc: d, messages: [], ...FRESH });
      return d;
    });

  const analyze = () =>
    run("analysis", async () => {
      const r = await api.analyze(st().doc.id);
      st().patch({ analysis: r, tab: "analysis" });
    });

  const verify = () =>
    run("verification", async () => {
      const r = await api.verify(st().doc.id);
      st().patch({ issues: r, tab: "issues" });
    });

  const summarize = () =>
    run("structuring", async () => {
      const r = await api.summary(st().doc.id);
      st().patch({ summary: r, tab: "summary" });
    });

  const structure = (instruction = "") =>
    run("structuring", async () => {
      const r = await api.structure(st().doc.id, instruction);
      st().patch({ structured: r, tab: "structure" });
    });

  const correct = (instruction = "") =>
    run("correction", async () => {
      const r = await api.correct(st().doc.id, instruction);
      st().patch({
        changes: r,
        view: r.length ? "changes" : "document",
        notice: r.length ? null : "Aucune modification proposée pour cette consigne.",
      });
    });

  const decide = (changeId, status) =>
    run(null, async () => {
      const r = await api.decide(st().doc.id, [{ change_id: changeId, status }]);
      st().patch({ changes: r });
    });

  const acceptAll = () =>
    run(null, async () => {
      st().patch({ changes: await api.acceptAll(st().doc.id) });
    });

  const rejectAll = () =>
    run(null, async () => {
      const decisions = st().changes.map((c) => ({ change_id: c.id, status: "rejected" }));
      st().patch({ changes: await api.decide(st().doc.id, decisions) });
    });

  const applyChanges = () =>
    run(null, async () => {
      const n = st().changes.filter((c) => c.status === "accepted").length;
      const d = await api.apply(st().doc.id);
      st().patch({ doc: d, ...FRESH, notice: `${n} modification(s) appliquée(s) au document.` });
    });

  const resetDoc = () =>
    run(null, async () => {
      const d = await api.reset(st().doc.id);
      st().patch({ doc: d, ...FRESH, notice: "Document remis dans son état d'origine." });
    });

  /** Suppression côté serveur (RGPD) puis retour à l'écran d'import. */
  const removeDoc = () =>
    run(null, async () => {
      await api.deleteDocument(st().doc.id);
      st().clearAll();
    });

  return {
    doc,
    loadText,
    uploadFile,
    analyze,
    verify,
    summarize,
    structure,
    correct,
    decide,
    acceptAll,
    rejectAll,
    applyChanges,
    resetDoc,
    removeDoc,
  };
}
