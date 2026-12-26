import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { Clock, ImageOff, Minus, Plus, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import ArtworkImage from './ArtworkImage';

// OpenSeadragon is only downloaded on the pages that use tiled deep zoom.
const DeepZoomCanvas = lazy(() => import('./DeepZoomCanvas'));

const MIN_SCALE = 1;
const MAX_SCALE = 8;

// The library positions the content with its own transform (origin top-left),
// so the wrapper must not add its own centring.
const WRAPPER_STYLE = {
  width: '100%',
  height: '100%',
  overflow: 'hidden',
  position: 'relative',
  touchAction: 'none',
};

const CONTROL_BUTTON =
  'inline-flex h-9 w-9 items-center justify-center rounded-full text-text transition-colors hover:bg-elevated hover:text-gold disabled:cursor-not-allowed disabled:opacity-40';

export default function ZoomCanvas({ artwork, debug, onOpenHotspot }) {
  const { t, pick } = useLanguage();
  const canvasRef = useRef(null);
  const [box, setBox] = useState(null);
  const [scale, setScale] = useState(1);

  const title = pick(artwork.title);
  const image = artwork.image || {};
  const naturalWidth = Number(image.width) || 1200;
  const naturalHeight = Number(image.height) || 1600;

  // Fit the artwork inside the canvas so the full image is visible at 1x.
  // Hotspot positions are percentages of this box, so pins stay locked to the
  // painting at every zoom level.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const updateBox = () => {
      const canvasWidth = canvas.clientWidth;
      const canvasHeight = canvas.clientHeight;
      if (!canvasWidth || !canvasHeight) return;
      const fit = Math.min(canvasWidth / naturalWidth, canvasHeight / naturalHeight);
      const width = Math.max(1, Math.round(naturalWidth * fit));
      const height = Math.max(1, Math.round(naturalHeight * fit));
      setBox({
        width,
        height,
        // Centre the artwork in the canvas; the zoom layer starts at the top-left.
        x: Math.round((canvasWidth - width) / 2),
        y: Math.round((canvasHeight - height) / 2),
      });
    };

    updateBox();
    window.addEventListener('resize', updateBox);

    if (typeof ResizeObserver === 'undefined') {
      return () => window.removeEventListener('resize', updateBox);
    }

    const observer = new ResizeObserver(updateBox);
    observer.observe(canvas);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateBox);
    };
  }, [naturalWidth, naturalHeight]);

  const hotspots = Array.isArray(artwork.hotspots) ? artwork.hotspots : [];

  // Data-only records and records under review have no image yet. Show an
  // explanation instead of an empty zoom canvas.
  if (!image.src) {
    const dataOnly = Boolean(artwork.dataOnly);
    const needsReview = Boolean(artwork.needsReview);
    const sourceUrl = image.sourceUrl || '';

    return (
      <div className="flex h-[58vh] max-h-[760px] min-h-[320px] w-full flex-col items-center justify-center rounded-sm border border-border bg-surface p-6 text-center">
        {dataOnly ? (
          <ImageOff className="h-8 w-8 text-gold" aria-hidden="true" />
        ) : needsReview ? (
          <Clock className="h-8 w-8 text-gold" aria-hidden="true" />
        ) : (
          <ImageOff className="h-8 w-8 text-gold" aria-hidden="true" />
        )}
        <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-gold">
          {t(dataOnly ? 'image.dataOnly' : needsReview ? 'image.needsReview' : 'image.placeholderTitle')}
        </p>
        <h2 className="mt-2 font-serif text-2xl leading-snug text-text">{title}</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          {t(
            dataOnly
              ? 'image.dataOnlyBody'
              : needsReview
                ? 'image.needsReviewBody'
                : 'image.placeholderTitle',
          )}
        </p>
        {dataOnly && sourceUrl && (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 text-sm text-gold underline underline-offset-2 transition-colors hover:text-amber"
          >
            {t('image.viewSource')}
          </a>
        )}
      </div>
    );
  }

  // Works with a tiled Commons original use OpenSeadragon deep zoom.
  if (image.deepZoom) {
    return (
      <Suspense
        fallback={
          <div
            aria-busy="true"
            aria-label={t('viewer.loading')}
            className="h-[58vh] max-h-[760px] min-h-[320px] w-full animate-pulse rounded-sm border border-border bg-surface"
          />
        }
      >
        <DeepZoomCanvas
          artwork={artwork}
          title={title}
          loadingText={t('viewer.loading')}
          onOpenHotspot={onOpenHotspot}
        />
      </Suspense>
    );
  }

  // Dev-only calibration aid (?hotspots=debug): log the clicked position in %.
  const handleBoxClick = (event) => {
    if (!debug) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    console.log(`[hotspots:debug] ${artwork.slug}`, {
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
    });
  };

  return (
    <div
      ref={canvasRef}
      className="relative h-[58vh] max-h-[760px] min-h-[320px] w-full overflow-hidden rounded-sm border border-border bg-surface"
    >
      {debug && (
        <p className="pointer-events-none absolute left-3 top-3 z-20 rounded-full border border-amber/50 bg-background/85 px-3 py-1 text-xs text-amber">
          {t('viewer.debugHint')}
        </p>
      )}

      {box && (
        <TransformWrapper
          initialScale={1}
          initialPositionX={box.x}
          initialPositionY={box.y}
          minScale={MIN_SCALE}
          maxScale={MAX_SCALE}
          limitToBounds
          centerOnInit
          doubleClick={{ mode: 'zoomIn' }}
          wheel={{ step: 0.2 }}
          onTransformed={(_, state) => {
            setScale((previous) =>
              Math.abs(previous - state.scale) < 0.001 ? previous : state.scale,
            );
          }}
        >
          {({ zoomIn, zoomOut, resetTransform }) => (
            <>
              <TransformComponent
                wrapperStyle={WRAPPER_STYLE}
                contentStyle={{
                  width: `${box.width}px`,
                  height: `${box.height}px`,
                  transformOrigin: '0 0',
                }}
              >
                <div
                  onClick={handleBoxClick}
                  style={{ width: `${box.width}px`, height: `${box.height}px` }}
                  className={`relative select-none ${debug ? 'cursor-crosshair' : ''}`}
                >
                  <ArtworkImage
                    src={image.src}
                    altSrc={image.thumb}
                    alt={title}
                    title={title}
                    width={naturalWidth}
                    height={naturalHeight}
                    loading="eager"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                  />

                  {hotspots.map((hotspot) => (
                    <button
                      key={hotspot.id}
                      type="button"
                      aria-label={pick(hotspot.title)}
                      aria-haspopup="dialog"
                      onClick={(event) => {
                        event.stopPropagation();
                        onOpenHotspot(hotspot, event.currentTarget);
                      }}
                      style={{
                        left: `${hotspot.x}%`,
                        top: `${hotspot.y}%`,
                        // Counter the canvas scale so every pin keeps one visual size.
                        // Origin top-left makes the translate happen before the scale.
                        transformOrigin: '0 0',
                        transform: `scale(${1 / scale}) translate(-50%, -50%)`,
                      }}
                      className="absolute z-10 flex h-11 w-11 items-center justify-center rounded-full"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inline-flex h-5 w-5 animate-ping rounded-full bg-amber/60"
                      />
                      <span
                        aria-hidden="true"
                        className="relative inline-flex h-3.5 w-3.5 rounded-full border border-background bg-amber shadow-[0_0_0_3px_rgba(224,178,90,0.3)]"
                      />
                    </button>
                  ))}
                </div>
              </TransformComponent>

              <div
                role="group"
                aria-label={t('viewer.zoomControls')}
                className="absolute right-4 top-4 z-20 flex items-center gap-1 rounded-full border border-border bg-background/85 p-1 backdrop-blur"
              >
                <button
                  type="button"
                  aria-label={t('viewer.zoomOut')}
                  onClick={() => zoomOut(0.5, 200)}
                  disabled={scale <= MIN_SCALE + 0.001}
                  className={CONTROL_BUTTON}
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t('viewer.zoomIn')}
                  onClick={() => zoomIn(0.5, 200)}
                  disabled={scale >= MAX_SCALE - 0.001}
                  className={CONTROL_BUTTON}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t('viewer.resetZoom')}
                  onClick={() => resetTransform(200)}
                  disabled={scale <= MIN_SCALE + 0.001}
                  className={CONTROL_BUTTON}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </TransformWrapper>
      )}
    </div>
  );
}
