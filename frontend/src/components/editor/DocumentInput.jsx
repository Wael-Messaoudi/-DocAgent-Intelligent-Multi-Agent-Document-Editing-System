import { useRef, useState } from "react";
import { useDocumentStore } from "../../store/documentStore";
import { useDocument } from "../../hooks/useDocument";
import { SAMPLE_TEXT } from "../../utils/sample";
import Loader from "../common/Loader";

export default function DocumentInput() {
  const [text, setText] = useState("");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const busy = useDocumentStore((s) => s.activeAgent) === "ingest";
  const { loadText, uploadFile } = useDocument();

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  return (
    <section className="panel input-panel">
      <h2>Soumettre un document</h2>
      <p className="muted">Colle un texte ou importe un fichier (TXT, MD, PDF, DOCX).</p>

      <textarea
        className="textarea"
        rows={12}
        placeholder="Colle ici ton rapport, compte rendu, fiche..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <div
        className={`dropzone ${drag ? "drag" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        onClick={() => fileRef.current?.click()}
      >
        📎 Glisse un fichier ici ou clique pour parcourir
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,.pdf,.docx"
          hidden
          onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])}
        />
      </div>

      <div className="row">
        <button className="btn btn-primary" disabled={!text.trim() || busy} onClick={() => loadText(text)}>
          Charger le texte
        </button>
        <button className="btn" disabled={busy} onClick={() => loadText(SAMPLE_TEXT, "compte-rendu-demo.txt")}>
          ✨ Charger un exemple
        </button>
        {busy && <Loader label="Import en cours..." />}
      </div>
    </section>
  );
}
