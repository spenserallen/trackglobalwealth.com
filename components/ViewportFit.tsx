'use client';

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type FitLayout = {
  scale: number;
  naturalWidth: number;
  naturalHeight: number;
};

type ViewportFitProps = {
  children: ReactNode;
  className?: string;
  /** Re-run layout when this changes (e.g. active view id). */
  remeasureKey?: string | number;
};

/**
 * Scales children down (never up) so the full content fits inside the
 * available flex slot — keeps immersive views wholly visible on load.
 */
export default function ViewportFit({
  children,
  className = '',
  remeasureKey,
}: ViewportFitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<FitLayout | null>(null);

  const measure = useCallback(() => {
    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) return;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    if (!cw || !ch) return;

    const prevTransform = content.style.transform;
    const prevWidth = content.style.width;
    content.style.transform = 'none';

    // Height-only fit: width is handled by the content's own responsive
    // layout (inner rows may scroll horizontally, so scrollWidth lies).
    content.style.width = `${cw}px`;
    const nh1 = content.scrollHeight;

    let scale = Math.min(1, ch / nh1);
    let naturalWidth = cw;
    let naturalHeight = nh1;

    if (scale < 0.995) {
      // Width compensation: lay out wider so the scaled result still spans
      // the full container width, then re-fit the (usually shorter) height.
      const w2 = cw / scale;
      content.style.width = `${w2}px`;
      const nh2 = content.scrollHeight;
      scale = Math.min(scale, ch / nh2);
      naturalWidth = w2;
      naturalHeight = nh2;
    }

    content.style.transform = prevTransform;
    content.style.width = prevWidth;

    if (!naturalHeight) return;

    setLayout((prev) => {
      if (
        prev &&
        Math.abs(prev.scale - scale) < 0.001 &&
        Math.abs(prev.naturalWidth - naturalWidth) < 1 &&
        Math.abs(prev.naturalHeight - naturalHeight) < 1
      ) {
        return prev;
      }
      return { scale, naturalWidth, naturalHeight };
    });
  }, []);

  useLayoutEffect(() => {
    measure();
    const raf1 = requestAnimationFrame(measure);
    const raf2 = requestAnimationFrame(() => requestAnimationFrame(measure));

    const container = containerRef.current;
    const content = contentRef.current;
    if (!container || !content) {
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
      };
    }

    const schedule = () => requestAnimationFrame(measure);

    const ro = new ResizeObserver(schedule);
    ro.observe(container);
    ro.observe(content);

    const mo = new MutationObserver(schedule);
    mo.observe(content, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });

    window.addEventListener('load', measure);
    window.addEventListener('orientationchange', measure);

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      ro.disconnect();
      mo.disconnect();
      window.removeEventListener('load', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [measure, remeasureKey]);

  const scaledW = layout ? layout.naturalWidth * layout.scale : undefined;
  const scaledH = layout ? layout.naturalHeight * layout.scale : undefined;

  return (
    <div
      ref={containerRef}
      className={`flex min-h-0 min-w-0 flex-1 items-start justify-center overflow-hidden ${className}`}
    >
      <div
        style={
          layout
            ? { width: scaledW, height: scaledH, overflow: 'hidden', flexShrink: 0 }
            : { width: '100%', height: '100%', overflow: 'hidden', flexShrink: 0 }
        }
      >
        <div
          ref={contentRef}
          style={
            layout
              ? {
                  transform: `scale(${layout.scale})`,
                  transformOrigin: 'top left',
                  width: layout.naturalWidth,
                }
              : { width: '100%' }
          }
        >
          {children}
        </div>
      </div>
    </div>
  );
}
