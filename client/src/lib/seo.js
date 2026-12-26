import { useEffect } from 'react';

const DEFAULT_TITLE = 'Digital Museum & Art Encyclopedia';
const DEFAULT_DESCRIPTION =
  'A bilingual Kinyarwanda and English digital museum. Explore masterpieces and Rwandan heritage art with deep zoom, hotspots, provenance and an audio guide.';

function upsertMeta(attr, key, content) {
  let element = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (element) element.remove();
    return;
  }
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!href) {
    if (link) link.remove();
    return;
  }
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Sets the page title, description, canonical link and Open Graph / Twitter
 * tags for the current page. Values go back to the defaults on unmount.
 */
export default function useDocumentMeta({ title, description, image, type = 'website' }) {
  useEffect(() => {
    const pageTitle = title ? `${title} — ${DEFAULT_TITLE}` : DEFAULT_TITLE;
    const pageDescription = description || DEFAULT_DESCRIPTION;
    const canonical = `${window.location.origin}${window.location.pathname}`;

    document.title = pageTitle;
    upsertMeta('name', 'description', pageDescription);
    upsertMeta('property', 'og:title', pageTitle);
    upsertMeta('property', 'og:description', pageDescription);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:site_name', DEFAULT_TITLE);
    upsertMeta('property', 'og:image', image || '');
    upsertMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', pageTitle);
    upsertMeta('name', 'twitter:description', pageDescription);
    upsertMeta('name', 'twitter:image', image || '');
    upsertCanonical(canonical);

    return () => {
      document.title = DEFAULT_TITLE;
      upsertMeta('name', 'description', DEFAULT_DESCRIPTION);
      upsertMeta('property', 'og:title', DEFAULT_TITLE);
      upsertMeta('property', 'og:description', DEFAULT_DESCRIPTION);
      upsertMeta('property', 'og:type', 'website');
      upsertMeta('property', 'og:url', '');
      upsertMeta('property', 'og:image', '');
      upsertMeta('name', 'twitter:card', 'summary');
      upsertMeta('name', 'twitter:title', DEFAULT_TITLE);
      upsertMeta('name', 'twitter:description', DEFAULT_DESCRIPTION);
      upsertMeta('name', 'twitter:image', '');
      upsertCanonical('');
    };
  }, [title, description, image, type]);
}
