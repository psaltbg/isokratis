import { forwardRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { COPY, type Lang } from '../lib/i18n';

type AboutDialogProps = {
  lang: Lang;
  onClose: () => void;
};

export const AboutDialog = forwardRef<HTMLDialogElement, AboutDialogProps>(function AboutDialog(
  { lang, onClose },
  ref,
) {
  const t = COPY[lang];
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
        <button type="button" className="dialog-close" onClick={onClose} aria-label={t.close}>
          <X size={18} />
        </button>

        <p className="eyebrow">{t.about}</p>
        <h2 id="about-title" className="about-title">
          {t.aboutTitleA}
          <br />
          <em>{t.aboutTitleEm}</em>
        </h2>

        <p className="about-lead">
          {t.aboutLeadStart}
          <strong>{t.pause}</strong>
          {t.aboutLeadEnd}
        </p>

        <div className="credit">
          <div className="credit-mark" aria-hidden="true">
            {'\uD062'}
          </div>
          <div>
            <p className="credit-kicker">{t.creditKicker}</p>
            <p className="credit-name">{t.creditName}</p>
            <p className="credit-role">{t.creditRole}</p>
          </div>
        </div>

        <p className="about-text">
          {t.aboutTextStart}
          <a href="https://melodos.com/isokratis/" target="_blank" rel="noreferrer">
            melodos.com/isokratis
          </a>
          {t.aboutTextEnd}
        </p>

        <div className="about-links">
          <a href="https://melodos.com/isokratis/" target="_blank" rel="noreferrer">
            <ExternalLink size={14} /> melodos.com/isokratis
          </a>
        </div>

        <div className="about-actions">
          <button type="button" className="primary-btn" onClick={onClose}>
            {t.backToDrone}
          </button>
        </div>
      </div>
    </dialog>
  );
});
