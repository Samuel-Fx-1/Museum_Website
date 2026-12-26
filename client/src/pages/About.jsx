import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Image as ImageIcon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { getArtworks } from '../lib/api';
import ImageCredit from '../components/ImageCredit';

export default function About() {
  const { t, pick } = useLanguage();
  const [credits, setCredits] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    getArtworks({ limit: 48 }, { signal: controller.signal })
      .then((payload) => {
        const list = payload && Array.isArray(payload.data) ? payload.data : [];
        setCredits(list.filter((artwork) => artwork.image && artwork.image.src && artwork.image.credit));
      })
      .catch(() => {
        setCredits([]);
      });
    return () => controller.abort();
  }, []);

  const sections = [
    { title: 'about.introTitle', body: 'about.introBody' },
    { title: 'about.dataTitle', body: 'about.dataBody' },
    { title: 'about.imagesTitle', body: 'about.imagesBody' },
    { title: 'about.bookmarksTitle', body: 'about.bookmarksBody' },
    { title: 'about.curatorTitle', body: 'about.curatorBody' },
    { title: 'about.reviewTitle', body: 'about.reviewBody' },
  ];

  return (
    <main className="page-shell pb-16 pt-10 sm:pt-14">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-gold"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('about.backHome')}
      </Link>

      <header className="mt-6 max-w-3xl">
        <h1 className="font-serif text-3xl text-text sm:text-4xl">{t('about.title')}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted">{t('about.subtitle')}</p>
        <div className="hairline mt-6 w-16" />
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="font-serif text-2xl text-text">{t(section.title)}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
                {t(section.body)}
              </p>
            </section>
          ))}

          <section>
            <h2 className="font-serif text-2xl text-text">{t('about.priceTypesTitle')}</h2>
            <dl className="mt-4 space-y-3 text-sm leading-relaxed">
              {[
                ['about.priceAuction', 'valuation.priceType.auction'],
                ['about.pricePrivate', 'valuation.priceType.private-reported'],
                ['about.priceInsured', 'valuation.priceType.insured'],
                ['about.priceNotForSale', 'valuation.priceType.not-for-sale'],
              ].map(([bodyKey, labelKey]) => (
                <div key={bodyKey} className="rounded-sm border border-border bg-surface p-4">
                  <dt className="font-medium text-gold">{t(labelKey)}</dt>
                  <dd className="mt-1 text-muted">{t(bodyKey)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="rounded-sm border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-gold" aria-hidden="true" />
            <h2 className="font-serif text-xl text-text">{t('about.creditsTitle')}</h2>
          </div>
          <div className="hairline mt-4 w-12" />
          {credits.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t('about.noCredits')}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {credits.map((artwork) => (
                <li key={artwork.slug} className="border-b border-border/60 pb-3 last:border-b-0 last:pb-0">
                  <Link
                    to={`/artwork/${artwork.slug}`}
                    className="font-serif text-base leading-snug text-text transition-colors hover:text-gold"
                  >
                    {pick(artwork.title)}
                  </Link>
                  <ImageCredit artwork={artwork} className="mt-1" />
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </main>
  );
}
