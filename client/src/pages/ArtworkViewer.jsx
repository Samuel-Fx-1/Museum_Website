import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Bookmark, RotateCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useBookmarks } from '../context/BookmarksContext';
import { getArtwork } from '../lib/api';
import ZoomCanvas from '../components/ZoomCanvas';
import HotspotDrawer from '../components/HotspotDrawer';
import DetailsPanel from '../components/DetailsPanel';
import ProvenanceTimeline from '../components/ProvenanceTimeline';
import AudioGuide from '../components/AudioGuide';
import ImageCredit from '../components/ImageCredit';
import useDocumentMeta from '../lib/seo';

export default function ArtworkViewer() {
  const { slug } = useParams();
  const location = useLocation();
  const { t, pick } = useLanguage();
  const { isBookmarked, toggleBookmark } = useBookmarks();

  const [state, setState] = useState({ status: 'loading', artwork: null, notFound: false });
  const [reloadKey, setReloadKey] = useState(0);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const hotspotTriggerRef = useRef(null);
  const artwork = state.artwork;
  const metaImage =
    artwork && artwork.image
      ? new URL(artwork.image.src || artwork.image.thumb || '/images/artworks/the-starry-night-1280.jpg', window.location.origin).href
      : '';
  const metaDescription =
    artwork && artwork.description
      ? pick(artwork.description).replace(/\s+/g, ' ').slice(0, 200)
      : '';
  useDocumentMeta({
    title: artwork ? pick(artwork.title) : '',
    description: metaDescription,
    image: metaImage,
    type: 'article',
  });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', artwork: null, notFound: false });
    setActiveHotspot(null);

    getArtwork(slug, { signal: controller.signal })
      .then((payload) => {
        setState({ status: 'ready', artwork: payload.data, notFound: false });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({
          status: 'error',
          artwork: null,
          notFound: Boolean(error.status === 404),
        });
      });

    return () => controller.abort();
  }, [slug, reloadKey]);

  const handleOpenHotspot = useCallback((hotspot, trigger) => {
    hotspotTriggerRef.current = trigger;
    setActiveHotspot(hotspot);
  }, []);

  const handleCloseHotspot = useCallback(() => {
    setActiveHotspot(null);
    const trigger = hotspotTriggerRef.current;
    hotspotTriggerRef.current = null;
    if (trigger && typeof trigger.focus === 'function') {
      // Return keyboard focus to the pin once the drawer has closed.
      window.setTimeout(() => trigger.focus(), 0);
    }
  }, []);

  if (state.status === 'loading') {
    return (
      <main
        className="page-shell py-8 sm:py-10"
        aria-busy="true"
        aria-label={t('viewer.loading')}
      >
        <div className="h-5 w-32 animate-pulse rounded bg-surface" />
        <div className="mt-6 h-10 w-2/3 max-w-md animate-pulse rounded bg-surface" />
        <div className="mt-3 h-5 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="h-[58vh] max-h-[760px] min-h-[320px] w-full animate-pulse rounded-sm border border-border bg-surface" />
          <div className="h-72 w-full animate-pulse rounded-sm border border-border bg-surface" />
        </div>
      </main>
    );
  }

  if (state.status === 'error' || !state.artwork) {
    const notFound = state.notFound;
    return (
      <main className="page-shell py-8 sm:py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('viewer.back')}
        </Link>
        <div
          role="alert"
          className="mx-auto mt-10 max-w-xl rounded-sm border border-border bg-surface px-6 py-12 text-center"
        >
          <AlertCircle className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
          <h1 className="mt-4 font-serif text-3xl text-text">
            {t(notFound ? 'viewer.notFoundTitle' : 'viewer.errorTitle')}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            {t(notFound ? 'viewer.notFoundBody' : 'viewer.errorBody')}
          </p>
          {!notFound && (
            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/60 px-5 py-2.5 text-sm text-gold transition-colors hover:bg-gold hover:text-background"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              {t('viewer.retry')}
            </button>
          )}
        </div>
      </main>
    );
  }

  const title = pick(artwork.title);
  const artist = artwork.artist || {};
  const artistLine = [artist.name, pick(artist.nationality), artwork.yearLabel]
    .filter(Boolean)
    .join(' · ');
  const categoryKey = artwork.category === 'rwandan-heritage' ? 'nav.rwandan' : 'nav.world';
  const saved = isBookmarked(artwork.slug);
  const debug =
    import.meta.env.DEV && new URLSearchParams(location.search).get('hotspots') === 'debug';

  return (
    <main>
      <div className="page-shell pb-16 pt-8 sm:pt-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-gold"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t('viewer.back')}
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-gold">
                {t(categoryKey)}
              </p>
              <h1 className="mt-3 font-serif text-3xl leading-tight text-text sm:text-4xl lg:text-5xl">
                {title}
              </h1>
              {artistLine && <p className="mt-3 text-base text-muted sm:text-lg">{artistLine}</p>}
              {(artwork.dataOnly || artwork.needsReview) && (
                <p className="mt-3 inline-flex rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-xs text-gold">
                  {t(`image.${artwork.dataOnly ? 'dataOnly' : 'needsReview'}`)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => toggleBookmark(artwork.slug)}
              aria-pressed={saved}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-colors ${
                saved
                  ? 'border-gold/70 bg-gold/15 text-gold'
                  : 'border-border bg-surface text-muted hover:border-gold/50 hover:text-text'
              }`}
            >
              <Bookmark
                className="h-4 w-4"
                fill={saved ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              {t(saved ? 'bookmarks.savedLabel' : 'bookmarks.save')}
            </button>
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
          <div>
            <ZoomCanvas artwork={artwork} debug={debug} onOpenHotspot={handleOpenHotspot} />
            <ImageCredit artwork={artwork} className="mt-3" />
          </div>

          <DetailsPanel artwork={artwork} />
        </div>

        <ProvenanceTimeline artwork={artwork} />
      </div>

      <AudioGuide artwork={artwork} />
      <HotspotDrawer hotspot={activeHotspot} onClose={handleCloseHotspot} />
    </main>
  );
}
