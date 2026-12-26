import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, RotateCw, Search, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getArtworks } from '../lib/api';
import ArtworkCard from './ArtworkCard';

const CATEGORIES = [
  { value: 'all', key: 'gallery.category.all' },
  { value: 'world', key: 'nav.world' },
  { value: 'rwandan', key: 'nav.rwandan' },
  { value: 'top-valued', key: 'nav.topValued' },
];

const SORTS = [
  { value: 'relevance', key: 'gallery.sort.relevance' },
  { value: 'valuation-desc', key: 'gallery.sort.valuationDesc' },
  { value: 'valuation-asc', key: 'gallery.sort.valuationAsc' },
  { value: 'year-desc', key: 'gallery.sort.yearDesc' },
  { value: 'year-asc', key: 'gallery.sort.yearAsc' },
  { value: 'title-asc', key: 'gallery.sort.titleAsc' },
];

const SKELETON_COUNT = 8;
const LIMIT = 24;

export default function GalleryGrid() {
  const { t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  // The Navbar links to /?category=..., so the active category comes from the URL.
  const rawCategory = searchParams.get('category');
  const category = CATEGORIES.some((item) => item.value === rawCategory) ? rawCategory : 'all';

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [sort, setSort] = useState('relevance');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ status: 'loading', artworks: [] });

  // Wait 300 ms after the last keystroke before searching.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  const minValue = minPrice.trim() === '' ? undefined : Number(minPrice);
  const maxValue = maxPrice.trim() === '' ? undefined : Number(maxPrice);
  const pricesValid =
    (minValue === undefined || Number.isFinite(minValue)) &&
    (maxValue === undefined || Number.isFinite(maxValue));
  const priceRangeError = pricesValid && minValue !== undefined && maxValue !== undefined && minValue > maxValue;

  useEffect(() => {
    if (priceRangeError) {
      setState((previous) => ({ ...previous, status: 'ready' }));
      return undefined;
    }

    const controller = new AbortController();
    setState({ status: 'loading', artworks: [] });

    getArtworks(
      {
        q: debouncedQuery,
        category,
        sort,
        minPrice: minValue,
        maxPrice: maxValue,
        limit: LIMIT,
      },
      { signal: controller.signal },
    )
      .then((payload) => {
        const artworks = payload && Array.isArray(payload.data) ? payload.data : [];
        setState({ status: 'ready', artworks });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', artworks: [] });
      });

    return () => controller.abort();
  }, [debouncedQuery, category, sort, minValue, maxValue, priceRangeError, reloadKey]);

  const selectCategory = (value) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'all') {
      next.delete('category');
    } else {
      next.set('category', value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearSearch = () => {
    setQuery('');
    setDebouncedQuery('');
  };

  const clearFilters = () => {
    clearSearch();
    setSort('relevance');
    setMinPrice('');
    setMaxPrice('');
    selectCategory('all');
  };

  const hasFilters = Boolean(
    query.trim() || debouncedQuery || category !== 'all' || sort !== 'relevance' || minPrice || maxPrice,
  );

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="page-shell py-16 sm:py-20">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="gallery-title" className="font-serif text-3xl text-text sm:text-4xl">
              {t('gallery.title')}
            </h2>
            <div className="hairline mt-5 w-16" />
          </div>

          <form
            role="search"
            onSubmit={(event) => event.preventDefault()}
            className="w-full md:w-80"
          >
            <label htmlFor="gallery-search" className="sr-only">
              {t('gallery.searchLabel')}
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                id="gallery-search"
                type="text"
                autoComplete="off"
                enterKeyHint="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('gallery.searchPlaceholder')}
                className="h-11 w-full rounded-full border border-border bg-surface pl-10 pr-10 text-sm text-text placeholder:text-muted transition-colors focus:border-gold/60"
              />
              {query && (
                <button
                  type="button"
                  aria-label={t('gallery.clearSearch')}
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-elevated hover:text-text"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="flex flex-col gap-4">
          <div
            role="group"
            aria-label={t('gallery.filterLabel')}
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((item) => {
              const active = item.value === category;
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectCategory(item.value)}
                  className={`min-h-[36px] rounded-full border px-4 text-sm transition-colors ${
                    active
                      ? 'border-gold/70 bg-gold/15 text-gold'
                      : 'border-border bg-surface text-muted hover:border-gold/40 hover:text-text'
                  }`}
                >
                  {t(item.key)}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-end gap-3 sm:gap-4">
            <label className="flex min-w-[170px] flex-col gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted">
              {t('gallery.sortLabel')}
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="h-11 rounded-sm border border-border bg-surface px-3 text-sm normal-case tracking-normal text-text transition-colors focus:border-gold/60"
              >
                {SORTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {t(item.key)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex w-[140px] flex-col gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted">
              {t('gallery.minPriceLabel')}
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                placeholder={t('gallery.minPricePlaceholder')}
                className="h-11 w-full rounded-sm border border-border bg-surface px-3 text-sm text-text placeholder:text-muted transition-colors focus:border-gold/60"
              />
            </label>

            <label className="flex w-[140px] flex-col gap-1.5 text-[11px] uppercase tracking-[0.16em] text-muted">
              {t('gallery.maxPriceLabel')}
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step="1"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                placeholder={t('gallery.maxPricePlaceholder')}
                className="h-11 w-full rounded-sm border border-border bg-surface px-3 text-sm text-text placeholder:text-muted transition-colors focus:border-gold/60"
              />
            </label>
          </div>

          <p className="max-w-3xl text-xs leading-relaxed text-muted">
            {t('gallery.priceHint')}
          </p>
          {priceRangeError && (
            <p role="alert" className="text-xs text-amber">
              {t('gallery.priceRangeError')}
            </p>
          )}
        </div>
      </div>

      <div className="mt-10" aria-busy={state.status === 'loading'}>
        {state.status === 'loading' && (
          <div
            role="status"
            aria-label={t('gallery.loading')}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="aspect-[4/5] w-full animate-pulse rounded-sm border border-border bg-surface"
              />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <div
            role="alert"
            className="rounded-sm border border-border bg-surface px-6 py-12 text-center"
          >
            <AlertCircle className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-2xl text-text">{t('gallery.errorTitle')}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {t('gallery.errorBody')}
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm text-gold transition-colors hover:bg-gold hover:text-background"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {t('gallery.retry')}
            </button>
          </div>
        )}

        {state.status === 'ready' && state.artworks.length === 0 && (
          <div className="rounded-sm border border-border bg-surface px-6 py-12 text-center">
            <Search className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
            <h3 className="mt-4 font-serif text-2xl text-text">{t('gallery.emptyTitle')}</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">{t('gallery.emptyBody')}</p>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm text-gold transition-colors hover:bg-gold hover:text-background"
              >
                {t('gallery.clearFilters')}
              </button>
            )}
          </div>
        )}

        {state.status === 'ready' && state.artworks.length > 0 && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {state.artworks.map((artwork) => (
              <ArtworkCard key={artwork.slug} artwork={artwork} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
