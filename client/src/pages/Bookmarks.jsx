import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, RotateCw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useBookmarks } from '../context/BookmarksContext';
import { getArtwork } from '../lib/api';
import ArtworkCard from '../components/ArtworkCard';

export default function Bookmarks() {
  const { t } = useLanguage();
  const { bookmarks } = useBookmarks();
  const [state, setState] = useState({ status: 'loading', artworks: [] });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (bookmarks.length === 0) {
      setState({ status: 'ready', artworks: [] });
      return undefined;
    }

    const controller = new AbortController();
    setState({ status: 'loading', artworks: [] });

    Promise.all(
      bookmarks.map((slug) =>
        getArtwork(slug, { signal: controller.signal })
          .then((payload) => payload.data)
          .catch((error) => {
            if (error.name === 'AbortError') throw error;
            // A saved work may have been removed from the museum: skip it.
            return null;
          }),
      ),
    )
      .then((list) => {
        setState({ status: 'ready', artworks: list.filter(Boolean) });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', artworks: [] });
      });

    return () => controller.abort();
  }, [bookmarks, reloadKey]);

  return (
    <main className="page-shell pb-16 pt-10 sm:pt-14">
      <div className="flex items-start gap-3">
        <Bookmark className="mt-1 h-6 w-6 shrink-0 text-gold" aria-hidden="true" />
        <div>
          <h1 className="font-serif text-3xl text-text sm:text-4xl">{t('bookmarks.title')}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">{t('bookmarks.subtitle')}</p>
        </div>
      </div>
      <div className="hairline mt-6 w-16" />

      <div className="mt-10" aria-busy={state.status === 'loading'}>
        {state.status === 'loading' && (
          <div
            role="status"
            aria-label={t('bookmarks.loading')}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                aria-hidden="true"
                className="aspect-[4/5] w-full animate-pulse rounded-sm border border-border bg-surface"
              />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <div role="alert" className="rounded-sm border border-border bg-surface px-6 py-12 text-center">
            <h2 className="font-serif text-2xl text-text">{t('gallery.errorTitle')}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">{t('gallery.errorBody')}</p>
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
            <Bookmark className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
            <h2 className="mt-4 font-serif text-2xl text-text">{t('bookmarks.emptyTitle')}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">{t('bookmarks.emptyBody')}</p>
            <Link
              to="/"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-medium text-background transition-colors hover:bg-amber"
            >
              {t('bookmarks.browse')}
            </Link>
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
    </main>
  );
}
