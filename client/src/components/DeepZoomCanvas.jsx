import { useCallback, useEffect, useRef, useState } from 'react';
import OpenSeadragon from 'openseadragon';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const MAX_RELATIVE = 8;

const CONTROL_BUTTON =
  'inline-flex h-9 w-9 items-center justify-center rounded-full text-text transition-colors hover:bg-elevated hover:text-gold disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Deep-zoom viewer for works with a tiled Commons original.
 * Hotspot coordinates are percentages of the full image, so the pins are
 * moved to the matching image pixel on every pan and zoom.
 */
export default function DeepZoomCanvas({ artwork, title, loadingText, onOpenHotspot }) {
  const { t, pick } = useLanguage();
  const viewerRef = useRef(null);
  const containerRef = useRef(null);
  const pinRefs = useRef({});
  const [scale, setScale] = useState(1);
  const [ready, setReady] = useState(false);

  const image = artwork.image || {};
  const imageWidth = Number(image.width) || 1;
  const imageHeight = Number(image.height) || 1;
  const hotspots = Array.isArray(artwork.hotspots) ? artwork.hotspots : [];

  const positionPins = useCallback(() => {
    const viewer = viewerRef.current;
    if (!viewer || !viewer.world || viewer.world.getItemCount() === 0) return;
    const item = viewer.world.getItemAt(0);
    const size = item.getContentSize();
    hotspots.forEach((hotspot) => {
      const element = pinRefs.current[hotspot.id];
      if (!element) return;
      const point = viewer.viewport.imageToViewerElementCoordinates(
        new OpenSeadragon.Point((hotspot.x / 100) * size.x, (hotspot.y / 100) * size.y),
      );
      element.style.transform = `translate3d(${point.x}px, ${point.y}px, 0) translate(-50%, -50%)`;
    });
  }, [hotspots]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !image.deepZoom) return undefined;

    setReady(false);
    setScale(1);

    const viewer = OpenSeadragon({
      element: container,
      tileSources: image.deepZoom,
      showNavigationControl: false,
      showNavigator: false,
      showFullPageControl: false,
      showHomeControl: false,
      showZoomControl: false,
      showRotationControl: false,
      gestureSettingsMouse: { clickToZoom: false, dblClickToZoom: true, scrollToZoom: true, flickEnabled: false },
      gestureSettingsTouch: { pinchToZoom: true, flickEnabled: true, clickToZoom: false, dblClickToZoom: true },
      animationTime: 0.4,
      visibilityRatio: 1,
      minZoomImageRatio: 1,
      maxZoomPixelRatio: 1.5,
      constrainDuringPan: true,
    });

    viewerRef.current = viewer;
    // Dev-only handle for hotspot alignment checks in the browser console.
    if (import.meta.env.DEV) container.__osdViewer = viewer;

    const updateScale = () => {
      const home = viewer.viewport.getHomeZoom();
      if (!home) return;
      const relative = viewer.viewport.getZoom() / home;
      setScale((previous) => (Math.abs(previous - relative) < 0.01 ? previous : relative));
      positionPins();
    };

    viewer.addHandler('open', () => {
      setReady(true);
      positionPins();
      updateScale();
    });
    viewer.addHandler('animation', updateScale);
    viewer.addHandler('resize', updateScale);
    viewer.addHandler('update-viewport', positionPins);
    viewer.addHandler('pan', positionPins);
    viewer.addHandler('zoom', positionPins);

    return () => {
      viewerRef.current = null;
      if (import.meta.env.DEV && container.__osdViewer === viewer) {
        delete container.__osdViewer;
      }
      viewer.destroy();
    };
  }, [image.deepZoom, positionPins]);

  const relativeZoom = () => {
    const viewer = viewerRef.current;
    if (!viewer) return 1;
    const home = viewer.viewport.getHomeZoom();
    return home ? viewer.viewport.getZoom() / home : 1;
  };

  const zoomIn = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const next = Math.min(MAX_RELATIVE, relativeZoom() * 1.5);
    viewer.viewport.zoomTo(viewer.viewport.getHomeZoom() * next, undefined, true);
  };

  const zoomOut = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    const next = Math.max(1, relativeZoom() / 1.5);
    viewer.viewport.zoomTo(viewer.viewport.getHomeZoom() * next, undefined, true);
  };

  const resetZoom = () => {
    const viewer = viewerRef.current;
    if (!viewer) return;
    viewer.viewport.goHome(true);
  };

  return (
    <div className="relative h-[58vh] max-h-[760px] min-h-[320px] w-full overflow-hidden rounded-sm border border-border bg-surface">
      <div
        ref={containerRef}
        className="h-full w-full"
        role="img"
        aria-label={`${title} — ${t('viewer.deepZoom')}`}
        data-deep-zoom={artwork.slug}
      />

      {!ready && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted">
          {loadingText || t('viewer.loading')}
        </p>
      )}

      <div className="pointer-events-none absolute inset-0 z-10">
        {hotspots.map((hotspot) => (
          <button
            key={hotspot.id}
            ref={(element) => {
              if (element) pinRefs.current[hotspot.id] = element;
              else delete pinRefs.current[hotspot.id];
            }}
            type="button"
            aria-label={pick(hotspot.title)}
            aria-haspopup="dialog"
            onClick={(event) => onOpenHotspot(hotspot, event.currentTarget)}
            className="pointer-events-auto absolute left-0 top-0 z-10 flex h-11 w-11 items-center justify-center rounded-full"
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

      <div
        role="group"
        aria-label={t('viewer.zoomControls')}
        className="absolute right-4 top-4 z-20 flex items-center gap-1 rounded-full border border-border bg-background/85 p-1 backdrop-blur"
      >
        <button
          type="button"
          aria-label={t('viewer.zoomOut')}
          onClick={zoomOut}
          disabled={scale <= 1.001}
          className={CONTROL_BUTTON}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={t('viewer.zoomIn')}
          onClick={zoomIn}
          disabled={scale >= MAX_RELATIVE - 0.001}
          className={CONTROL_BUTTON}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={t('viewer.resetZoom')}
          onClick={resetZoom}
          disabled={scale <= 1.001}
          className={CONTROL_BUTTON}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
