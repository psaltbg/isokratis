import { forwardRef } from 'react';
import { ExternalLink, Mail, X } from 'lucide-react';

type AboutDialogProps = {
  onClose: () => void;
};

export const AboutDialog = forwardRef<HTMLDialogElement, AboutDialogProps>(function AboutDialog(
  { onClose },
  ref,
) {
  return (
    <dialog
      ref={ref}
      className="about-dialog"
      aria-labelledby="about-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="about-card">
        <button type="button" className="dialog-close" onClick={onClose} aria-label="Κλείσιμο">
          <X size={18} />
        </button>

        <p className="eyebrow">Σχετικά</p>
        <h2 id="about-title" className="about-title">
          Ένα απλό ίσο,
          <br />
          <em>φτιαγμένο για ψαλτική.</em>
        </h2>

        <p className="about-lead">
          Ο Ισοκράτης κρατά το ίσο και τον ρυθμό, χωρίς περιττά κουμπιά. Διάλεξε κλίμακα,
          πάτησε μια νότα κι άφησέ την να ακουστεί· ξαναπάτησέ την ή πάτησε <strong>Παύση</strong>{' '}
          για να σταματήσει.
        </p>

        <div className="credit">
          <div className="credit-mark" aria-hidden="true">
            {'\uD062'}
          </div>
          <div>
            <p className="credit-kicker">Πρωτότυπη ιδέα &amp; ηχητικά</p>
            <p className="credit-name">Σάββας Μελωδός</p>
            <p className="credit-role">Δημιουργός του Ισοκράτη στο melodos.com</p>
          </div>
        </div>

        <p className="about-text">
          Οι κλίμακες, οι συχνότητες και τα δείγματα ήχου προέρχονται από το πρωτότυπο εργαλείο{' '}
          <a href="https://melodos.com/isokratis/" target="_blank" rel="noreferrer">
            melodos.com/isokratis
          </a>
          . Οι κλίμακες ακολουθούν την Επιτροπή (2024) και τα ηχητικά βασίζονται στο WebAudioFont
          (GPL3).
        </p>

        <div className="about-links">
          <a href="https://melodos.com/isokratis/" target="_blank" rel="noreferrer">
            <ExternalLink size={14} /> melodos.com/isokratis
          </a>
          <a href="mailto:savvas.melodos@gmail.com">
            <Mail size={14} /> savvas.melodos@gmail.com
          </a>
        </div>

        <div className="about-actions">
          <button type="button" className="primary-btn" onClick={onClose}>
            Πίσω στο ίσο
          </button>
        </div>
      </div>
    </dialog>
  );
});
