import { useEffect, useState, type MouseEvent, type TouchEvent } from 'react';

const ZOOM_LEVELS = [2, 2.8, 3.6] as const;

export function useImageZoom(resetKey: unknown) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomStep, setZoomStep] = useState(0);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  const zoomScale = ZOOM_LEVELS[zoomStep] ?? 2;

  const resetZoom = () => {
    setIsZoomed(false);
    setZoomStep(0);
    setOrigin({ x: 50, y: 50 });
  };

  useEffect(() => {
    resetZoom();
  }, [resetKey]);

  useEffect(() => {
    if (!isZoomed) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setIsZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isZoomed]);

  const updateOrigin = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    setOrigin({
      x: Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100)),
    });
  };

  const handleImageClick = (ev: MouseEvent<HTMLDivElement>) => {
    if (isZoomed) {
      resetZoom();
      return;
    }
    updateOrigin(ev.clientX, ev.clientY, ev.currentTarget);
    setIsZoomed(true);
  };

  const handlePointerMove = (ev: MouseEvent<HTMLDivElement>) => {
    if (isZoomed) updateOrigin(ev.clientX, ev.clientY, ev.currentTarget);
  };

  const handleTouchMove = (ev: TouchEvent<HTMLDivElement>) => {
    const touch = ev.touches[0];
    if (isZoomed && touch) updateOrigin(touch.clientX, touch.clientY, ev.currentTarget);
  };

  const toggleZoom = () => {
    if (isZoomed) resetZoom();
    else {
      setOrigin({ x: 50, y: 50 });
      setIsZoomed(true);
    }
  };

  return {
    isZoomed,
    zoomStep,
    zoomScale,
    origin,
    canZoomOut: zoomStep > 0,
    canZoomIn: zoomStep < ZOOM_LEVELS.length - 1,
    stepOut: () => setZoomStep((s) => Math.max(0, s - 1)),
    stepIn: () => setZoomStep((s) => Math.min(ZOOM_LEVELS.length - 1, s + 1)),
    resetZoom,
    toggleZoom,
    handleImageClick,
    handlePointerMove,
    handleTouchMove,
  };
}
