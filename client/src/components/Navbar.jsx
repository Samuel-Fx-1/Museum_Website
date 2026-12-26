import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Landmark, Menu, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';

const NAV_ITEMS = [
  { key: 'nav.home', to: '/', category: null },
  { key: 'nav.world', to: '/?category=world', category: 'world' },
  { key: 'nav.rwandan', to: '/?category=rwandan', category: 'rwandan' },
  { key: 'nav.topValued', to: '/?category=top-valued', category: 'top-valued' },
  { key: 'nav.bookmarks', to: '/bookmarks', path: '/bookmarks' },
  { key: 'nav.about', to: '/about', path: '/about' },
];

function SegmentedSwitch({ label, options, value, onChange }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-border bg-surface p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.ariaLabel}
            onClick={() => onChange(option.value)}
            className={`min-h-[32px] rounded-full px-3 text-xs font-medium tracking-wide transition-colors ${
              active
                ? 'bg-gold text-background'
                : 'text-muted hover:text-text'
            }`}
          >
            {option.short}
          </button>
        );
      })}
    </div>
  );
}

export default function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  const { currency, setCurrency } = useCurrency();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const currentCategory = new URLSearchParams(location.search).get('category');

  // Close the mobile menu after a route change.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const languageSwitch = (
    <SegmentedSwitch
      label={t('lang.label')}
      value={language}
      onChange={setLanguage}
      options={[
        { value: 'en', short: t('lang.enShort'), ariaLabel: t('lang.en') },
        { value: 'rw', short: t('lang.rwShort'), ariaLabel: t('lang.rw') },
      ]}
    />
  );

  const currencySwitch = (
    <SegmentedSwitch
      label={t('currency.label')}
      value={currency}
      onChange={setCurrency}
      options={[
        { value: 'USD', short: t('currency.usdShort'), ariaLabel: t('currency.usd') },
        { value: 'FRW', short: t('currency.frwShort'), ariaLabel: t('currency.rwf') },
      ]}
    />
  );

  const isActive = (item) => {
    if (item.path) return location.pathname === item.path;
    if (location.pathname !== '/') return false;
    if (item.category === null) return !currentCategory || currentCategory === 'all';
    return currentCategory === item.category;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur">
      <nav aria-label={t('nav.main')} className="page-shell flex h-16 items-center gap-4">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2.5 text-text transition-colors hover:text-gold"
        >
          <Landmark className="h-5 w-5 shrink-0 text-gold" aria-hidden="true" />
          <span className="truncate">
            <span className="font-serif text-lg leading-none sm:text-xl">{t('brand.name')}</span>
            <span className="ml-1.5 hidden text-[11px] tracking-[0.18em] text-muted 2xl:inline">
              {t('brand.subtitle')}
            </span>
          </span>
        </Link>

        <ul className="ml-auto hidden items-center gap-0.5 lg:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.key}>
              <Link
                to={item.to}
                className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm transition-colors ${
                  isActive(item)
                    ? 'text-gold'
                    : 'text-muted hover:text-text'
                }`}
              >
                {t(item.key)}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {languageSwitch}
          {currencySwitch}
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-text transition-colors hover:border-gold/60 lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-border bg-surface lg:hidden">
          <div className="page-shell flex flex-col gap-1 py-4">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`rounded-md px-3 py-3 text-base transition-colors ${
                  isActive(item)
                    ? 'bg-elevated text-gold'
                    : 'text-text hover:bg-elevated'
                }`}
              >
                {t(item.key)}
              </Link>
            ))}
            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border pt-4">
              {languageSwitch}
              {currencySwitch}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
