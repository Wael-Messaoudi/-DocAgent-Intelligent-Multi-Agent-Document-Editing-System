import { create } from "zustand";

const EMPTY = {
  doc: null,
  analysis: null,
  issues: null,
  summary: null,
  structured: null,
  changes: [],
  messages: [],
  activeAgent: null, // agent en cours de travail (ou "ingest" pendant l'import)
  error: null,
  notice: null,
  view: "document", // panneau gauche : "document" | "changes"
  tab: "analysis", // panneau droit : analysis | issues | summary | structure
};

export const useDocumentStore = create((set) => ({
  ...EMPTY,
  patch: (partial) => set(partial),
  clearAll: () => set({ ...EMPTY }),
}));
