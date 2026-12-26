import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

/**
 * Side drawer on desktop, bottom sheet on mobile.
 * Escape closes it, Tab stays inside it, and focus starts on the close button.
 */
export default function HotspotDrawer({ hotspot, onClose }) {
  const { t, pick } = useLanguage();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const open = Boolean(hotspot);

  useEffect(() => {
    if (!open) return undefined;

    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!hotspot) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden="true"
        className="drawer-backdrop absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="hotspot-title"
        className="drawer-panel absolute inset-x-0 bottom-0 max-h-[75vh] overflow-y-auto rounded-t-lg border-t border-gold/40 bg-surface p-5 pb-8 sm:inset-y-0 sm:left-auto sm:right-0 sm:w-[380px] sm:max-h-none sm:rounded-none sm:border-l sm:border-t-0 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="hotspot-title" className="font-serif text-2xl leading-snug text-text">
            {pick(hotspot.title)}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t('viewer.close')}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-gold/60 hover:text-text"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="hairline mt-4 w-12" />
        <p className="mt-4 text-sm leading-relaxed text-muted">
          {pick(hotspot.description)}
        </p>
      </div>
    </div>
  );
}
