import { useLanguage } from '../context/LanguageContext';

/**
 * Credit, license link, source link and modification note for an artwork image.
 * Used on gallery cards and in the artwork viewer so every image shows its
 * credit and license link in both places.
 */
export default function ImageCredit({ artwork, className = '' }) {
  const { t } = useLanguage();
  const image = (artwork && artwork.image) || {};
  const credit = image.credit || '';
  const license = image.license || '';
  const licenseUrl = image.licenseUrl || '';
  const sourceUrl = image.sourceUrl || '';

  if (!credit && !license && !sourceUrl) return null;

  return (
    <p className={`text-[11px] leading-relaxed text-muted ${className}`}>
      {credit}
      {credit && license && ' · '}
      {license &&
        (licenseUrl ? (
          <a
            href={licenseUrl}
            target="_blank"
            rel="noreferrer"
            className="text-gold underline underline-offset-2 transition-colors hover:text-amber"
          >
            {license}
          </a>
        ) : (
          <span>{license}</span>
        ))}
      {sourceUrl && (
        <>
          {(credit || license) && ' · '}
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="text-gold underline underline-offset-2 transition-colors hover:text-amber"
          >
            {t('viewer.source')}
          </a>
        </>
      )}
      {image.modified && (
        <span className="mt-0.5 block text-muted/90">
          {t(image.cropped ? 'image.modifiedCropped' : 'image.modified')}
        </span>
      )}
    </p>
  );
}
