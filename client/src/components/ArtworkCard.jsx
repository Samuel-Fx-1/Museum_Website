import { Link } from 'react-router-dom';
import { Bookmark, Clock, ImageOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { useBookmarks } from '../context/BookmarksContext';
import ArtworkImage from './ArtworkImage';
import ImageCredit from './ImageCredit';

export default function ArtworkCard({ artwork }) {
  const { t, pick } = useLanguage();
  const { formatValuation } = useCurrency();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const title = pick(artwork.title);
  const artist = artwork.artist || {};
  const artistName = artist.name || '';
  const nationality = pick(artist.nationality);
  const placeCreated = pick(artwork.placeCreated);
  const valuation = artwork.valuation || null;
  const hasAmount = Boolean(valuation && Number.isFinite(valuation.amount));
  const hasImage = Boolean(artwork.image && artwork.image.src);
  const dataOnly = Boolean(artwork.dataOnly);
  const needsReview = Boolean(artwork.needsReview);
  const sourceUrl = artwork.image && artwork.image.sourceUrl ? artwork.image.sourceUrl : '';
  const saved = isBookmarked(artwork.slug);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-gold/50">
      {hasImage ? (
        <Link
          to={`/artwork/${artwork.slug}`}
          className="relative block aspect-[4/5] w-full overflow-hidden bg-elevated"
          aria-label={title}
        >
          <ArtworkImage
            src={artwork.image.thumb || artwork.image.src}
            altSrc={artwork.image.src}
            alt={title}
            title={title}
            width={artwork.image.width}
            height={artwork.image.height}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
      ) : (
        <div className="relative flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 bg-elevated p-5 text-center">
          {dataOnly ? (
            <ImageOff className="h-7 w-7 text-gold" aria-hidden="true" />
          ) : (
            <Clock className="h-7 w-7 text-gold" aria-hidden="true" />
          )}
          <p className="font-serif text-lg leading-snug text-text">{title}</p>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-gold">
            {t(dataOnly ? 'image.dataOnly' : 'image.needsReview')}
          </p>
          <p className="text-xs leading-relaxed text-muted">
            {t(dataOnly ? 'image.dataOnlyBody' : 'image.needsReviewBody')}
          </p>
          {dataOnly && sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1 text-xs text-gold underline underline-offset-2 transition-colors hover:text-amber"
            >
              {t('image.viewSource')}
            </a>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={() => toggleBookmark(artwork.slug)}
        aria-pressed={saved}
        aria-label={t(saved ? 'bookmarks.remove' : 'bookmarks.add')}
        title={t(saved ? 'bookmarks.remove' : 'bookmarks.add')}
        className={`absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border bg-background/85 backdrop-blur transition-colors ${
          saved
            ? 'border-gold/70 text-gold'
            : 'border-border text-muted hover:border-gold/60 hover:text-gold'
        }`}
      >
        <Bookmark
          className="h-4 w-4"
          fill={saved ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      </button>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link to={`/artwork/${artwork.slug}`} className="block">
          <h3 className="font-serif text-xl leading-snug text-text transition-colors group-hover:text-gold">
            {title}
          </h3>
        </Link>
        {artistName && (
          <p className="mt-1 text-sm text-muted">
            {artistName}
            {nationality ? ` · ${nationality}` : ''}
          </p>
        )}
        {placeCreated && (
          <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-muted">
            {placeCreated}
          </p>
        )}

        {valuation && (
          <div className="mt-auto pt-4">
            <div className="hairline pt-3">
              <p className="text-sm font-medium text-gold">{formatValuation(valuation)}</p>
              {hasAmount && (
                <p className="mt-0.5 text-[11px] text-muted">
                  {t(`valuation.priceType.${valuation.priceType}`)}
                </p>
              )}
            </div>
          </div>
        )}

        <ImageCredit artwork={artwork} className="mt-3 border-t border-border/70 pt-2" />
      </div>
    </article>
  );
}
