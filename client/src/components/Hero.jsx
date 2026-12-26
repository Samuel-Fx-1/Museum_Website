import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';
import { getFeatured } from '../lib/api';
import ArtworkImage from './ArtworkImage';

export default function Hero() {
  const { t, pick } = useLanguage();
  const { formatValuation } = useCurrency();
  const [status, setStatus] = useState('loading');
  const [artwork, setArtwork] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    getFeatured({ signal: controller.signal })
      .then((payload) => {
        const list = payload && Array.isArray(payload.data) ? payload.data : [];
        // The hero needs a wide image: prefer a landscape featured work with
        // a full image source, then a dated work, then the first featured work.
        const hasImage = (item) =>
          Boolean(item.image && item.image.src && item.image.width && item.image.height);
        const isWide = (item) => hasImage(item) && item.image.width > item.image.height;
        const dated = (item) => Number.isFinite(item.yearStart);
        const chosen =
          list.find((item) => isWide(item) && dated(item)) ||
          list.find((item) => isWide(item)) ||
          list.find((item) => hasImage(item) && dated(item)) ||
          list.find((item) => hasImage(item)) ||
          list.find(dated) ||
          list[0] ||
          null;
        setArtwork(chosen);
        setStatus('ready');
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setArtwork(null);
        setStatus('error');
      });

    return () => controller.abort();
  }, []);

  if (status === 'loading') {
    return (
      <section
        aria-busy="true"
        aria-label={t('hero.loading')}
        className="min-h-[460px] animate-pulse border-b border-border bg-surface sm:min-h-[560px] lg:min-h-[640px]"
      />
    );
  }

  // Without a featured work (server offline or no data), the gallery still stands on its own.
  if (status === 'error' || !artwork) return null;

  const title = pick(artwork.title);
  const artistName = artwork.artist ? artwork.artist.name : '';
  const valuation = artwork.valuation || null;
  const hasAmount = Boolean(valuation && Number.isFinite(valuation.amount));
  const yearLabel = artwork.yearLabel || '';
  const responsive =
    artwork.image && Array.isArray(artwork.image.responsive) ? artwork.image.responsive : [];
  const heroSrcSet = responsive.length
    ? responsive.map((variant) => `${variant.src} ${variant.width}w`).join(', ')
    : undefined;

  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[520px] overflow-hidden border-b border-border sm:min-h-[600px] lg:min-h-[680px]"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <ArtworkImage
          src={artwork.image && artwork.image.src}
          altSrc={artwork.image && artwork.image.thumb}
          alt={title}
          title={title}
          width={artwork.image && artwork.image.width}
          height={artwork.image && artwork.image.height}
          loading="eager"
          fetchpriority="high"
          srcSet={heroSrcSet}
          sizes={heroSrcSet ? '100vw' : undefined}
          style={{ objectPosition: '50% 42%' }}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Soft gradients keep the title readable while the painting stays bright. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/30 to-transparent"
      />

      <div className="page-shell relative flex flex-col justify-end pb-12 pt-28 sm:pb-16 lg:pb-20">
        <div className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
            {t('hero.featured')}
          </p>
          <h1
            id="hero-title"
            className="mt-4 font-serif text-4xl leading-[1.05] text-text sm:text-5xl lg:text-6xl"
          >
            {title}
          </h1>
          <p className="mt-4 text-base text-muted sm:text-lg">
            {artistName}
            {yearLabel ? ` · ${yearLabel}` : ''}
          </p>

          {valuation && (
            <p className="mt-6 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-gold/40 bg-background/70 px-4 py-2 backdrop-blur">
              <span className="font-medium text-gold">{formatValuation(valuation)}</span>
              {hasAmount && (
                <span className="text-xs text-muted">
                  {t(`valuation.priceType.${valuation.priceType}`)}
                </span>
              )}
            </p>
          )}

          <div className="mt-8">
            <Link
              to={`/artwork/${artwork.slug}`}
              className="inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-background transition-colors hover:bg-amber"
            >
              {t('hero.enter')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
