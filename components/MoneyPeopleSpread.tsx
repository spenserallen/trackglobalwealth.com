'use client';

// Money/People Spread — wordless pictogram of who holds the world's ≈$470T.
// Left: 100 person icons (each = 1% of adults). Right: 100 banknotes
// (each = 1% of wealth). Color links the two grids — gold is the
// millionaire band. Tap any icon or chip to spotlight a band.
// Data: WEALTH_PYRAMID in wealthData.ts (UBS GWR 2025).

import { useEffect, useMemo, useState } from 'react';
import {
  WEALTH_PYRAMID,
  GLOBAL_TOTAL_T,
} from './GlobalWealthGlobe/wealthData';

// Band order matches WEALTH_PYRAMID: richest first. Gold → greens → slate.
const BAND_COLORS = ['#ffd166', '#85bb65', '#44679c', '#566179'];

const SHORT_LABELS: Record<string, string> = {
  '> $1M': '> $1M',
  '$100k – $1M': '$100k–1M',
  '$10k – $100k': '$10k–100k',
  '< $10k': '< $10k',
};

function fmtAdults(m: number) {
  return m >= 1000 ? `${(m / 1000).toFixed(2).replace(/0$/, '')}B` : `${m}M`;
}

function fmtT(t: number) {
  return `$${t.toFixed(1).replace(/\.0$/, '')}T`;
}

/** Largest-remainder rounding → exactly 100 cells per grid. */
function waffleCells(shares: number[]): number[] {
  const floors = shares.map((s) => Math.floor(s));
  let used = floors.reduce((a, b) => a + b, 0);
  const order = shares
    .map((s, i) => ({ i, r: s - Math.floor(s) }))
    .sort((a, b) => b.r - a.r);
  const counts = [...floors];
  for (let k = 0; used < 100; k++, used++) counts[order[k % order.length].i]++;
  const cells: number[] = [];
  counts.forEach((c, band) => {
    for (let j = 0; j < c; j++) cells.push(band);
  });
  return cells;
}

function PersonGlyph({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-full w-full" aria-hidden>
      <circle cx="12" cy="7" r="4.4" fill={color} />
      <path d="M3.2 21.5a8.8 8.8 0 0 1 17.6 0z" fill={color} />
    </svg>
  );
}

function BillGlyph({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 24 15" className="h-full w-full" aria-hidden>
      <rect x="0.5" y="0.5" width="23" height="14" rx="2.2" fill={color} />
      <rect
        x="2.6"
        y="2.4"
        width="18.8"
        height="10.2"
        rx="1.4"
        fill="none"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="0.9"
      />
      <text
        x="12"
        y="11"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        fill="rgba(20,30,20,0.65)"
        fontFamily="serif"
      >
        $
      </text>
    </svg>
  );
}

function Waffle({
  cells,
  kind,
  active,
  grown,
  reduceMotion,
  onPick,
}: {
  cells: number[];
  kind: 'people' | 'money';
  active: number | null;
  grown: boolean;
  reduceMotion: boolean;
  onPick: (band: number) => void;
}) {
  return (
    <div
      className={`grid grid-cols-10 ${
        kind === 'people' ? 'gap-[2px] sm:gap-1' : 'gap-[3px] sm:gap-1'
      }`}
    >
      {cells.map((band, i) => {
        const dimmed = active !== null && active !== band;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPick(band)}
            aria-label={`${kind === 'people' ? 'Adults' : 'Wealth'} — band ${
              WEALTH_PYRAMID[band].label
            }`}
            className={`touch-manipulation transition-all duration-300 ${
              kind === 'people' ? 'aspect-square' : 'aspect-[8/5]'
            }`}
            style={{
              opacity: grown ? (dimmed ? 0.14 : 1) : 0,
              transform: grown ? 'scale(1)' : 'scale(0.2)',
              transitionDelay: reduceMotion ? '0ms' : `${i * 9}ms`,
            }}
          >
            {kind === 'people' ? (
              <PersonGlyph color={BAND_COLORS[band]} />
            ) : (
              <BillGlyph color={BAND_COLORS[band]} />
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function MoneyPeopleSpread({
  immersive = false,
}: {
  immersive?: boolean;
}) {
  const [grown, setGrown] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [displayTotal, setDisplayTotal] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setReduceMotion(rm);
    if (rm) {
      setGrown(true);
      setDisplayTotal(GLOBAL_TOTAL_T);
      return;
    }

    const raf = requestAnimationFrame(() => setGrown(true));

    let countRaf = 0;
    const start = performance.now();
    const duration = 1600;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setDisplayTotal(GLOBAL_TOTAL_T * (1 - Math.pow(1 - p, 3)));
      if (p < 1) countRaf = requestAnimationFrame(tick);
    };
    countRaf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(countRaf);
    };
  }, []);

  const peopleCells = useMemo(
    () => waffleCells(WEALTH_PYRAMID.map((b) => b.adultShare)),
    []
  );
  const moneyCells = useMemo(
    () => waffleCells(WEALTH_PYRAMID.map((b) => b.wealthShare)),
    []
  );

  // The story band: defaults to the millionaires until the user explores.
  const storyBand = active ?? 0;
  const story = WEALTH_PYRAMID[storyBand];
  const top = WEALTH_PYRAMID[0];

  const pick = (band: number) =>
    setActive((prev) => (prev === band ? null : band));

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-line bg-[#0b1018] ${
        immersive ? 'px-3 py-3 sm:px-6 sm:py-4' : 'px-3 py-4 sm:px-8 sm:py-6'
      }`}
      role="img"
      aria-label={`Money/people spread: ${top.adultShare}% of adults hold ${top.wealthShare}% of the world's ≈ $${GLOBAL_TOTAL_T} trillion in household wealth. Each person icon is 1% of adults, each banknote is 1% of wealth, colored by wealth band.`}
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-1/4 top-0 h-64 w-64 rounded-full bg-accent-strong/10 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute -right-1/4 bottom-0 h-56 w-56 rounded-full bg-flow/8 blur-3xl sm:h-80 sm:w-80" />
      </div>

      {/* Header — the total, counting up */}
      <div className="relative text-center">
        <p
          className={`font-semibold tabular-nums tracking-tight text-accent ${
            immersive ? 'text-2xl sm:text-4xl' : 'text-3xl sm:text-5xl'
          }`}
        >
          ≈ ${displayTotal.toFixed(1)}T
        </p>
      </div>

      {/* The picture: 100 people vs 100 banknotes */}
      <div
        className={`relative mx-auto flex w-full max-w-2xl items-start justify-center ${
          immersive ? 'mt-3 gap-4 sm:mt-4 sm:gap-8' : 'mt-5 gap-5 sm:gap-10'
        }`}
      >
        {/* People grid */}
        <div className="min-w-0 flex-1 max-w-[230px]">
          <div className="mb-1.5 flex items-center justify-center gap-1.5 sm:mb-2">
            <span className="h-4 w-4 text-slate-200 sm:h-5 sm:w-5">
              <PersonGlyph color="#cbd5e8" />
            </span>
            <span className="text-[11px] font-semibold tabular-nums text-slate-200 sm:text-sm">
              3.81B
            </span>
          </div>
          <Waffle
            cells={peopleCells}
            kind="people"
            active={active}
            grown={grown}
            reduceMotion={reduceMotion}
            onPick={pick}
          />
        </div>

        {/* Money grid */}
        <div className="min-w-0 flex-1 max-w-[230px]">
          <div className="mb-1.5 flex items-center justify-center gap-1.5 sm:mb-2">
            <span className="h-4 w-6 sm:h-5 sm:w-7">
              <BillGlyph color="#85bb65" />
            </span>
            <span className="text-[11px] font-semibold tabular-nums text-slate-200 sm:text-sm">
              {fmtT(GLOBAL_TOTAL_T)}
            </span>
          </div>
          <Waffle
            cells={moneyCells}
            kind="money"
            active={active}
            grown={grown}
            reduceMotion={reduceMotion}
            onPick={pick}
          />
        </div>
      </div>

      {/* The equation — icons and numbers, no sentences */}
      <div
        className={`relative flex items-center justify-center gap-2 sm:gap-3 ${
          immersive ? 'mt-3 sm:mt-4' : 'mt-5'
        }`}
        aria-label={`${story.adultShare}% of adults hold ${story.wealthShare}% of the money`}
      >
        <span
          className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 sm:px-3 sm:py-1.5"
          style={{
            borderColor: `${BAND_COLORS[storyBand]}55`,
            background: `${BAND_COLORS[storyBand]}14`,
          }}
        >
          <span className="h-3.5 w-3.5 sm:h-4 sm:w-4">
            <PersonGlyph color={BAND_COLORS[storyBand]} />
          </span>
          <span
            className="text-sm font-bold tabular-nums sm:text-lg"
            style={{ color: BAND_COLORS[storyBand] }}
          >
            {story.adultShare}%
          </span>
        </span>
        <span className="text-base text-muted sm:text-xl" aria-hidden>
          →
        </span>
        <span
          className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 sm:px-3 sm:py-1.5"
          style={{
            borderColor: `${BAND_COLORS[storyBand]}55`,
            background: `${BAND_COLORS[storyBand]}14`,
          }}
        >
          <span className="h-3.5 w-5 sm:h-4 sm:w-6">
            <BillGlyph color={BAND_COLORS[storyBand]} />
          </span>
          <span
            className="text-sm font-bold tabular-nums sm:text-lg"
            style={{ color: BAND_COLORS[storyBand] }}
          >
            {story.wealthShare}%
          </span>
        </span>
      </div>

      {/* Band chips — color key, tap to spotlight */}
      <div
        className={`relative flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 ${
          immersive ? 'mt-2.5 sm:mt-3' : 'mt-4'
        }`}
      >
        {WEALTH_PYRAMID.map((band, i) => {
          const isActive = active === i;
          return (
            <button
              key={band.label}
              type="button"
              onClick={() => pick(i)}
              className={`flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-medium tabular-nums transition-colors touch-manipulation sm:px-2.5 sm:text-xs ${
                isActive
                  ? 'border-white/30 bg-white/10 text-foreground'
                  : 'border-line bg-surface/60 text-muted'
              }`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5"
                style={{ background: BAND_COLORS[i] }}
              />
              {SHORT_LABELS[band.label] ?? band.label}
              <span className="opacity-60">{fmtAdults(band.adultsM)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
