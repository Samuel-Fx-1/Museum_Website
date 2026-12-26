import { useEffect, useRef, useState } from 'react';
import { Brush, Building2, Coins, Flag, KeyRound, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const TYPE_ICONS = {
  creation: Brush,
  ownership: KeyRound,
  sale: Coins,
  event: Flag,
  exhibition: Building2,
};

function RevealItem({ children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <li
      ref={ref}
      className={`relative pl-12 transition-all duration-700 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
      }`}
    >
      {children}
    </li>
  );
}

function EventIcon({ type }) {
  const Icon = TYPE_ICONS[type] || Flag;
  return (
    <span className="absolute left-0 top-0 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-gold/40 bg-surface text-gold">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
  );
}

export default function ProvenanceTimeline({ artwork }) {
  const { t, pick } = useLanguage();
  const events = [...(Array.isArray(artwork.provenance) ? artwork.provenance : [])].sort(
    (a, b) => a.sortYear - b.sortYear,
  );
  const location = artwork.location || {};
  const locationLine = [pick(location.institution), location.city, location.country]
    .filter(Boolean)
    .join(', ');

  return (
    <section aria-labelledby="timeline-title" className="mt-16 max-w-3xl">
      <h2 id="timeline-title" className="font-serif text-2xl text-text sm:text-3xl">
        {t('viewer.timelineTitle')}
      </h2>
      <div className="hairline mt-5 w-16" />

      <ol className="timeline mt-8 space-y-8">
        {events.map((event, index) => (
          <RevealItem key={`${event.sortYear}-${event.type}-${index}`}>
            <EventIcon type={event.type} />
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold">
              {event.yearLabel}
            </p>
            <h3 className="mt-1 font-serif text-lg leading-snug text-text">
              {pick(event.title)}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {pick(event.description)}
            </p>
          </RevealItem>
        ))}

        {locationLine && (
          <RevealItem>
            <EventIcon type="exhibition" />
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold">
              {t('viewer.currentLocation')}
            </p>
            <h3 className="mt-1 flex items-start gap-2 font-serif text-lg leading-snug text-text">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{locationLine}</span>
            </h3>
          </RevealItem>
        )}
      </ol>
    </section>
  );
}
