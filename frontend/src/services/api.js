let BASE = import.meta.env.VITE_API_URL || "";

/** Permet au widget intégré de pointer vers un autre backend. */
export const setApiBase = (url) => {
  BASE = (url || "").replace(/\/$/, "");
};

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, options);
  if (!res.ok) {
    let detail = `Erreur ${res.status}`;
    try {
      const data = await res.json();
      if (data.detail) detail = typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail);
    } catch {
      /* réponse sans JSON */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  return res.json();
}

const json = (method, body) => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: body === undefined ? undefined : JSON.stringify(body),
});

export const api = {
  // documents
  createFromText: (text, filename = "document.txt") =>
    request("/api/documents/text", json("POST", { text, filename })),
  upload: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return request("/api/documents/upload", { method: "POST", body: fd });
  },
  getDocument: (id) => request(`/api/documents/${id}`),
  deleteDocument: (id) => request(`/api/documents/${id}`, { method: "DELETE" }),
  exportUrl: (id, format) => `${BASE}/api/documents/${id}/export?format=${format}`,

  // agents
  analyze: (id) => request(`/api/analysis/${id}/analyze`, json("POST")),
  verify: (id) => request(`/api/analysis/${id}/verify`, json("POST")),
  correct: (id, instruction = "") => request(`/api/analysis/${id}/correct`, json("POST", { instruction })),
  summary: (id) => request(`/api/analysis/${id}/summary`, json("POST")),
  structure: (id, instruction = "") => request(`/api/analysis/${id}/structure`, json("POST", { instruction })),

  // chat
  chat: (document_id, message, history) => request("/api/chat", json("POST", { document_id, message, history })),

  // modifications
  decide: (id, decisions) => request(`/api/changes/${id}/decide`, json("POST", { decisions })),
  acceptAll: (id) => request(`/api/changes/${id}/accept-all`, json("POST")),
  apply: (id) => request(`/api/changes/${id}/apply`, json("POST")),
  reset: (id) => request(`/api/changes/${id}/reset`, json("POST")),
};
