'use client';

import dynamic from 'next/dynamic';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { WealthPool } from '@/components/GlobalWealthGlobe/wealthData';
import MoneyPyramid from './MoneyPyramid';
import MoneyPeopleSpread from './MoneyPeopleSpread';
import ViewportFit from './ViewportFit';

type View = 'globe' | 'pyramid' | 'spread';

const VIEWS: { id: View; label: string; short: string }[] = [
  { id: 'globe', label: '3D Globe', short: 'Globe' },
  { id: 'pyramid', label: 'Money Pyramid', short: 'Pyramid' },
  { id: 'spread', label: 'Money/People Spread', short: 'Spread' },
];

/** Desktop auto-rotate row below the canvas. Mobile controls float on the canvas. */
const GLOBE_CONTROLS_H = 44;
const MIN_GLOBE_H = 240;

function useCoarsePointer() {
  const [coarse, setCoarse] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const apply = () => setCoarse(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  return coarse;
}

function GlobeSkeleton({
  height,
  controlsBelow,
}: {
  height: number;
  controlsBelow: boolean;
}) {
  const canvasH = Math.max(
    MIN_GLOBE_H,
    height - (controlsBelow ? GLOBE_CONTROLS_H : 0)
  );
  return (
    <div style={{ height: controlsBelow ? height : canvasH }} aria-hidden>
      <div
        className="animate-pulse rounded-xl bg-surface sm:rounded-2xl"
        style={{ height: canvasH }}
      />
      {controlsBelow && (
        <div className="mt-3 h-7 w-full max-w-md animate-pulse rounded-lg bg-surface sm:mt-4" />
      )}
    </div>
  );
}

const GlobalWealthGlobe = dynamic(
  () => import('@/components/GlobalWealthGlobe/GlobalWealthGlobe'),
  {
    ssr: false,
    loading: () => (
      <GlobeSkeleton
        height={MIN_GLOBE_H + GLOBE_CONTROLS_H}
        controlsBelow
      />
    ),
  }
);

export default function GlobeExperience() {
  const viewSlotRef = useRef<HTMLDivElement>(null);
  const [globeHeight, setGlobeHeight] = useState<number | null>(null);
  const [view, setView] = useState<View>('globe');
  const isCoarsePointer = useCoarsePointer();
  const controlsBelow = !isCoarsePointer;

  // Size globe canvas to the measured slot (ViewportFit scales down if detail panel overflows).
  useLayoutEffect(() => {
    if (view !== 'globe') return;

    const el = viewSlotRef.current;
    if (!el) return;

    const measure = () => {
      const chromeH = controlsBelow ? GLOBE_CONTROLS_H : 0;
      const canvasH = el.clientHeight - chromeH;
      setGlobeHeight(Math.max(MIN_GLOBE_H, Math.floor(canvasH)));
    };

    measure();
    const ro = new ResizeObserver(() => requestAnimationFrame(measure));
    ro.observe(el);
    return () => ro.disconnect();
  }, [view, controlsBelow]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const handleCountrySelect = (_pool: WealthPool) => {
    // TODO(analytics): no PostHog/GA found in this repo. Once added, track with:
    // posthog.capture('globe_country_selected', { country: pool.name, wealth_t: pool.wealth });
  };

  const skeletonHeight =
    globeHeight ??
    MIN_GLOBE_H + (controlsBelow ? GLOBE_CONTROLS_H : 0);

  return (
    <section
      aria-label="Global wealth visualizations"
      className="mx-auto flex h-[calc(100dvh-var(--site-header-h))] max-w-6xl flex-col px-2 pt-2 sm:px-6 sm:pt-4"
    >
      <div className="mb-2 shrink-0 flex justify-center sm:mb-4">
        <div
          role="tablist"
          aria-label="Choose visualization"
          className="inline-flex w-full max-w-md gap-0.5 rounded-full border border-line bg-surface p-1 sm:w-auto sm:max-w-full sm:gap-1"
        >
          {VIEWS.map((v) => (
            <button
              key={v.id}
              role="tab"
              aria-selected={view === v.id}
              aria-label={v.label}
              onClick={() => setView(v.id)}
              className={`min-w-0 flex-1 rounded-full px-2 py-2 text-[11px] font-medium transition-colors touch-manipulation sm:flex-none sm:px-4 sm:py-1.5 sm:text-sm ${
                view === v.id
                  ? 'bg-accent-strong text-white'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              <span className="sm:hidden">{v.short}</span>
              <span className="hidden sm:inline">{v.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div ref={viewSlotRef} className="flex min-h-0 flex-1 flex-col">
        {view === 'globe' && (
          <ViewportFit remeasureKey="globe">
            {globeHeight === null ? (
              <GlobeSkeleton
                height={skeletonHeight}
                controlsBelow={controlsBelow}
              />
            ) : (
              <GlobalWealthGlobe
                height={globeHeight}
                onCountrySelect={handleCountrySelect}
              />
            )}
          </ViewportFit>
        )}

        {view === 'pyramid' && (
          <ViewportFit remeasureKey="pyramid">
            <MoneyPyramid immersive />
          </ViewportFit>
        )}

        {view === 'spread' && (
          <ViewportFit remeasureKey="spread">
            <MoneyPeopleSpread immersive />
          </ViewportFit>
        )}
      </div>
    </section>
  );
}
