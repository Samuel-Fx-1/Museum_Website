import { useLanguage } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';

export default function DetailsPanel({ artwork }) {
  const { t, pick } = useLanguage();
  const { formatValuation } = useCurrency();

  const artist = artwork.artist || {};
  const location = artwork.location || {};
  const valuation = artwork.valuation || null;

  const artistLife =
    Number.isFinite(artist.birthYear) && Number.isFinite(artist.deathYear)
      ? `${artist.birthYear}–${artist.deathYear}`
      : '';
  const nationality = pick(artist.nationality);
  const placeCreated = pick(artwork.placeCreated);
  const locationLine = [pick(location.institution), location.city, location.country]
    .filter(Boolean)
    .join(', ');
  const note = valuation && valuation.sourceNote ? pick(valuation.sourceNote) : '';
  const hasAmount = Boolean(valuation && Number.isFinite(valuation.amount));

  const rows = [
    { key: 'artist', label: t('viewer.artist'), value: artist.name, extra: artistLife },
    { key: 'nationality', label: t('viewer.nationality'), value: nationality },
    { key: 'year', label: t('viewer.year'), value: artwork.yearLabel },
    { key: 'medium', label: t('viewer.medium'), value: pick(artwork.medium) },
    { key: 'dimensions', label: t('viewer.dimensions'), value: artwork.dimensions },
    { key: 'placeCreated', label: t('viewer.placeCreated'), value: placeCreated },
    { key: 'location', label: t('viewer.location'), value: locationLine },
  ].filter((row) => row.value);

  return (
    <section
      aria-labelledby="details-title"
      className="rounded-sm border border-border bg-surface p-5 sm:p-6"
    >
      <h2 id="details-title" className="font-serif text-2xl text-text">
        {t('viewer.detailsTitle')}
      </h2>
      <div className="hairline mt-4 w-12" />

      <dl className="mt-5 divide-y divide-border/70">
        {rows.map((row) => (
          <div key={row.key} className="flex flex-col gap-1 py-3 first:pt-0">
            <dt className="text-[11px] uppercase tracking-[0.18em] text-muted">
              {row.label}
            </dt>
            <dd className="text-sm leading-relaxed text-text">
              {row.value}
              {row.extra && <span className="ml-2 text-muted">{row.extra}</span>}
            </dd>
          </div>
        ))}
      </dl>

      {valuation && (
        <div className="mt-5 rounded-sm border border-gold/30 bg-background/60 p-4">
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
            {t('viewer.valuation')}
          </p>
          <p className="mt-2 font-serif text-2xl leading-tight text-gold">
            {formatValuation(valuation)}
          </p>
          {hasAmount && (
            <p className="mt-1 text-xs text-muted">
              {t(`valuation.priceType.${valuation.priceType}`)}
              {valuation.year ? ` · ${valuation.year}` : ''}
            </p>
          )}
          {note && (
            <p className="mt-3 text-sm leading-relaxed text-muted">
              <span className="block text-[11px] uppercase tracking-[0.16em] text-muted">
                {t('valuation.sourceNote')}
              </span>
              {note}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
