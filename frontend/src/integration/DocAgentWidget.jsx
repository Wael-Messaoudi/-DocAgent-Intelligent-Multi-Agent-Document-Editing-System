import { useRef, useState, useEffect } from "react";
import Workspace from "../pages/Workspace";
import { setApiBase } from "../services/api";
import { useDocumentStore } from "../store/documentStore";
import "../styles/global.css";

/**
 * Widget DocAgent intégrable dans le projet principal.
 *
 * Props :
 *  - apiUrl      : URL du backend DocAgent (ex. "https://docagent-api.onrender.com")
 *  - initialText : texte du projet à analyser / améliorer (rapport, fiche, etc.)
 *  - onApply     : callback(texteFinal) appelé quand l'utilisateur valide le résultat
 *  - label       : texte du bouton flottant
 *
 * Exemple :
 *   <DocAgentWidget apiUrl={API} initialText={rapport} onApply={(t) => setRapport(t)} />
 */
export default function DocAgentWidget({ apiUrl, initialText = "", onApply, label = "✨ DocAgent" }) {
  const [open, setOpen] = useState(false);
  const lastText = useRef(null);

  useEffect(() => {
    if (apiUrl) setApiBase(apiUrl);
  }, [apiUrl]);

  const openWidget = () => {
    // Nouveau texte fourni par l'application hôte : on repart d'une session propre
    if (initialText && initialText !== lastText.current) {
      useDocumentStore.getState().clearAll();
      lastText.current = initialText;
    }
    setOpen(true);
  };

  return (
    <>
      <button className="widget-fab" onClick={openWidget}>{label}</button>

      {open && (
        <div className="widget-overlay" onClick={() => setOpen(false)}>
          <div className="widget-modal" onClick={(e) => e.stopPropagation()}>
            <button className="widget-close" onClick={() => setOpen(false)} aria-label="Fermer">✕</button>
            <Workspace
              embedded
              initialText={initialText}
              onApply={(text) => {
                onApply?.(text);
                setOpen(false);
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
