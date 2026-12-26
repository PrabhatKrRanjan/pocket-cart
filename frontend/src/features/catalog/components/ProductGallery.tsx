import { useEffect, useRef, useState } from 'react';
import {
  CaretLeftIcon,
  CaretRightIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  MinusIcon,
  PlusIcon,
} from '@phosphor-icons/react';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/utils/cn';
import { cssVars } from '@/utils/cssVars';
import { useImageZoom } from '../hooks/useImageZoom';

export interface ProductGalleryProps {
  readonly images: readonly string[];
  readonly title: string;
}

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const zoom = useImageZoom(images);
  const safeImages = images.length > 0 ? images : ['https://picsum.photos/seed/fallback/900/900'];

  useEffect(() => {
    setActiveIndex(0);
  }, [images]);

  const selectSlide = (idx: number) => {
    const clamped = ((idx % safeImages.length) + safeImages.length) % safeImages.length;
    setActiveIndex(clamped);
    zoom.resetZoom();
    const track = trackRef.current;
    if (track) track.scrollTo({ left: track.clientWidth * clamped, behavior: 'smooth' });
  };

  const handleTrackScroll = () => {
    if (zoom.isZoomed) return;
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    const next = Math.round(track.scrollLeft / track.clientWidth);
    if (next !== activeIndex && next >= 0 && next < safeImages.length) setActiveIndex(next);
  };

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <div className="pocket-scrollbar flex gap-2.5 overflow-x-auto pb-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pb-0">
        {safeImages.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => selectSlide(idx)}
            aria-label={`View image ${idx + 1} of ${title}`}
            className={cn(
              'h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 bg-surface-subtle transition-all sm:h-20 sm:w-20',
              activeIndex === idx ? 'border-brand-600 ring-2 ring-brand-100' : 'border-border opacity-75 hover:opacity-100',
            )}
          >
            <img src={src} alt={`${title} thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
          </button>
        ))}
      </div>

      <div className="surface-card relative flex-1 overflow-hidden">
        <div>
        {zoom.isZoomed ? (
          <div
            role="img"
            aria-label={`Zoomed view of ${title}`}
            onClick={zoom.handleImageClick}
            onMouseMove={zoom.handlePointerMove}
            onTouchMove={zoom.handleTouchMove}
            className="product-well relative aspect-square w-full cursor-zoom-out touch-none overflow-hidden select-none"
          >
            <img
              src={safeImages[activeIndex]}
              alt={`${title} zoomed ${zoom.zoomScale}x`}
              draggable={false}
              style={cssVars({
                '--zoom-scale': String(zoom.zoomScale),
                '--origin-x': `${zoom.origin.x}%`,
                '--origin-y': `${zoom.origin.y}%`,
              })}
              className="h-full w-full origin-[var(--origin-x)_var(--origin-y)] scale-[var(--zoom-scale)] object-contain mix-blend-multiply transition-transform duration-75 ease-out will-change-transform"
            />
          </div>
        ) : (
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="pocket-scrollbar flex snap-x snap-mandatory overflow-x-auto scroll-smooth"
          >
            {safeImages.map((src, idx) => (
              <div
                key={`${src}-main-${idx}`}
                onClick={zoom.handleImageClick}
                className="product-well relative aspect-square w-full shrink-0 snap-center cursor-zoom-in"
              >
                <img src={src} alt={`${title} view ${idx + 1}`} loading="eager" className="h-full w-full object-contain p-6 mix-blend-multiply" />
              </div>
            ))}
          </div>
        )}

        {!zoom.isZoomed && safeImages.length > 1 && (
          <>
            <IconButton
              round
              size="lg"
              tone="ghost"
              onClick={() => selectSlide(activeIndex - 1)}
              aria-label="Previous image"
              className="absolute top-1/2 left-3 -translate-y-1/2 border border-border bg-surface/95 text-ink shadow-sm backdrop-blur-xs hover:border-brand-600 hover:text-brand-600"
            >
              <CaretLeftIcon className="h-4.5 w-4.5" weight="bold" />
            </IconButton>
            <IconButton
              round
              size="lg"
              tone="ghost"
              onClick={() => selectSlide(activeIndex + 1)}
              aria-label="Next image"
              className="absolute top-1/2 right-3 -translate-y-1/2 border border-border bg-surface/95 text-ink shadow-sm backdrop-blur-xs hover:border-brand-600 hover:text-brand-600"
            >
              <CaretRightIcon className="h-4.5 w-4.5" weight="bold" />
            </IconButton>
          </>
        )}

        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {zoom.isZoomed && (
            <div className="inline-flex items-center overflow-hidden rounded-full border border-border bg-surface/95 shadow-sm backdrop-blur-xs">
              <button
                type="button"
                aria-label="Zoom out a step"
                disabled={!zoom.canZoomOut}
                onClick={zoom.stepOut}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-ink hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
              >
                <MinusIcon className="h-3.5 w-3.5" weight="bold" />
              </button>
              <span className="min-w-[2.5rem] text-center font-mono text-[11px] font-bold text-brand-700">
                {zoom.zoomScale}x
              </span>
              <button
                type="button"
                aria-label="Zoom in a step"
                disabled={!zoom.canZoomIn}
                onClick={zoom.stepIn}
                className="flex h-9 w-8 cursor-pointer items-center justify-center text-ink hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-40"
              >
                <PlusIcon className="h-3.5 w-3.5" weight="bold" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={zoom.toggleZoom}
            aria-label={zoom.isZoomed ? 'Exit zoom view' : 'Zoom into product image'}
            className={cn(
              'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-semibold shadow-sm backdrop-blur-xs transition-colors',
              zoom.isZoomed
                ? 'border-brand-600 bg-brand-600 text-white hover:bg-brand-700'
                : 'border-border bg-surface/95 text-ink hover:border-brand-600 hover:text-brand-700',
            )}
          >
            {zoom.isZoomed ? (
              <>
                <MagnifyingGlassMinusIcon className="h-4 w-4" weight="bold" />
                Exit zoom
              </>
            ) : (
              <>
                <MagnifyingGlassPlusIcon className="h-4 w-4" weight="bold" />
                Zoom
              </>
            )}
          </button>
        </div>

        {zoom.isZoomed ? (
          <div className="pointer-events-none absolute right-0 bottom-3 left-0 flex justify-center">
            <span className="rounded-full border border-border bg-surface/95 px-3 py-1 text-[11px] font-medium text-ink-secondary shadow-xs backdrop-blur-xs">
              Move pointer over image to inspect · Click to reset
            </span>
          </div>
        ) : (
          <div className="absolute right-0 bottom-3 left-0 flex items-center justify-center gap-1.5">
            {safeImages.map((_, idx) => (
              <button
                key={`dot-${idx}`}
                type="button"
                onClick={() => selectSlide(idx)}
                aria-label={`Jump to image ${idx + 1}`}
                className={cn(
                  'h-2 cursor-pointer rounded-full transition-all',
                  activeIndex === idx ? 'w-6 bg-brand-600' : 'w-2 bg-ink/30 hover:bg-ink/60',
                )}
              />
            ))}
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
