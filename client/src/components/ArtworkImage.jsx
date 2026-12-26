import { useState } from 'react';

/**
 * Artwork image with a dark title fallback, so the app still runs
 * before the image files are added to client/public/images/artworks/.
 * If the primary source (thumb) fails, it tries altSrc (full image) once more.
 */
export default function ArtworkImage({
  src,
  altSrc,
  alt,
  title,
  width,
  height,
  className = '',
  loading = 'lazy',
  style,
  fetchPriority,
  srcSet,
  sizes,
}) {
  const sources = [src, altSrc].filter((value, index, list) => value && list.indexOf(value) === index);
  const [failed, setFailed] = useState({ key: src, count: 0 });
  const attempt = failed.key === src ? failed.count : 0;
  const current = sources[attempt];

  if (!current) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-elevated p-5 text-center ${className}`}
      >
        <span className="font-serif text-lg leading-snug text-muted sm:text-xl">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={current}
      srcSet={srcSet || undefined}
      sizes={sizes || undefined}
      alt={alt}
      width={width || undefined}
      height={height || undefined}
      loading={loading}
      decoding="async"
      style={style}
      fetchpriority={fetchPriority}
      onError={() => {
        setFailed((previous) => ({
          key: src,
          count: (previous.key === src ? previous.count : 0) + 1,
        }));
      }}
      className={className}
    />
  );
}
