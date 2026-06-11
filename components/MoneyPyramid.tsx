'use client';

// Money Pyramid — interactive, true-scale visualization of all world wealth.
// Mobile-first: pyramid + pill legend fit on open; desktop adds sidebar cards.
// Data: wealthData.ts (UBS GWR 2025).

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  WEALTH_PYRAMID,
  WEALTH_POOLS,
  GLOBAL_TOTAL_T,
} from './GlobalWealthGlobe/wealthData';

const H = 300;
const W = 320;
const CX = W / 2;

const SHORT_LABELS: Record<string, string> = {
  '> $1M': '> $1M',
  '$100k – $1M': '$100k–1M',
  '$10k – $100k': '$10k–100k',
  '< $10k': '< $10k',
};

// Dollar-bill palette — each slice reads as a stack of real banknotes,
// with the millionaire band rendered in gold like the bill's capstone.
const SLICE_META: Record<
  string,
  { gradient: [string, string]; glow: string; insight: string }
> = {
  '< $10k': {
    gradient: ['#46703c', '#283f25'],
    glow: '#6f9c63',
    insight:
      '41% of all adults — more than 1.5 billion people — share less than 1% of the money.',
  },
  '$10k – $100k': {
    gradient: ['#6ba35a', '#3c6630'],
    glow: '#8cc474',
    insight:
      'The broad middle class: 40% of adults, yet only 12% of global wealth.',
  },
  '$100k – $1M': {
    gradient: ['#9ccc7e', '#5e9648'],
    glow: '#b9e6a0',
    insight:
      '16% of adults hold 39% of all money — the engine of global middle wealth.',
  },
  '> $1M': {
    gradient: ['#eed688', '#c39b35'],
    glow: '#ffd97a',
    insight:
      'Just 1.6% of adults — 60 million people — own nearly half of everything.',
  },
};

function fmtT(t: number) {
  return `$${t.toFixed(1).replace(/\.0$/, '')}T`;
}

function fmtAdults(m: number) {
  return m >= 1000 ? `${(m / 1000).toFixed(2).replace(/0$/, '')}B` : `${m}M`;
}

function scaleHeight(amountT: number, fullHeight: number) {
  return fullHeight * Math.sqrt(amountT / GLOBAL_TOTAL_T);
}

function buildSlices() {
  const bands = [...WEALTH_PYRAMID].reverse();
  let cum = 0;
  return bands.map((band, i) => {
    const y1 = H * Math.sqrt(cum / GLOBAL_TOTAL_T);
    cum += band.wealthT;
    const y2 = H * Math.sqrt(cum / GLOBAL_TOTAL_T);
    const halfAt = (y: number) => (W / 2) * (y / H);
    const cy = (y1 + y2) / 2;
    return {
      band,
      index: i,
      y1,
      y2,
      cy,
      points: `${CX - halfAt(y1)},${y1} ${CX + halfAt(y1)},${y1} ${
        CX + halfAt(y2)
      },${y2} ${CX - halfAt(y2)},${y2}`,
      meta: SLICE_META[band.label] ?? {
        gradient: ['#44679c', '#2a4060'],
        glow: '#44679c',
        insight: '',
      },
    };
  });
}

const SLICES = buildSlices();
const TOP_COUNTRIES = [...WEALTH_POOLS]
  .sort((a, b) => b.wealth - a.wealth)
  .slice(0, 6);

export default function MoneyPyramid({ immersive = false }: { immersive?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const [grown, setGrown] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [displayTotal, setDisplayTotal] = useState(0);
  const [ladderPick, setLadderPick] = useState<string | null>(null);

  const selected = active !== null ? SLICES[active] : null;
  const highlighted = hovered ?? active;

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (reduceMotion) {
      setGrown(true);
      setDisplayTotal(GLOBAL_TOTAL_T);
      return;
    }
    const raf = requestAnimationFrame(() => setGrown(true));
    let countRaf = 0;
    const start = performance.now();
    const duration = 1800;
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

  const selectSlice = useCallback((index: number) => {
    setActive((prev) => (prev === index ? null : index));
  }, []);

  const millionT = 1e6 / 1e12;
  const SCALE_H = 120;
  const millionH = scaleHeight(millionT, SCALE_H);
  const millionBase = Math.max(millionH * (W / H), 0.5);
  const everestM = 8849;
  const millionVsEverestCm = Math.round(
    everestM * Math.sqrt(millionT / GLOBAL_TOTAL_T) * 100
  );

  const ladder = useMemo(
    () => [
      {
        id: 'world',
        label: 'World',
        amountT: GLOBAL_TOTAL_T,
        sub: fmtT(GLOBAL_TOTAL_T),
        note: 'Every household on Earth — the full pyramid above.',
      },
      ...TOP_COUNTRIES.slice(0, 4).map((p) => ({
        id: p.name,
        label: p.name === 'United States' ? 'US' : p.name === 'United Kingdom' ? 'UK' : p.name.split(' ')[0],
        amountT: p.wealth,
        sub: fmtT(p.wealth),
        note: p.note ?? `${((p.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1)}% of global wealth.`,
      })),
      {
        id: 'million',
        label: '$1M',
        amountT: millionT,
        sub: '$1M',
        note: 'One million dollars — invisible at true scale.',
      },
    ],
    [millionT]
  );

  const LADDER_H = 72;

  const pyramidSvg = (
    <svg
      viewBox={`0 0 ${W} ${H + 20}`}
      className="mx-auto w-full max-w-[min(260px,40dvh)] drop-shadow-2xl sm:max-w-[min(300px,46dvh)] lg:max-w-[340px]"
      role="group"
      aria-label="Wealth pyramid by band — tap a slice for details"
    >
      <defs>
        {SLICES.map((s, i) => (
          <linearGradient
            key={s.band.label}
            id={`${uid}-grad-${i}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor={s.meta.gradient[0]} />
            <stop offset="100%" stopColor={s.meta.gradient[1]} />
          </linearGradient>
        ))}
        <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Stacked-banknote texture — thin shadow line per "bill" with a
            lighter top edge, so each slice reads as bundled cash. */}
        <pattern
          id={`${uid}-bills`}
          width="10"
          height="5"
          patternUnits="userSpaceOnUse"
        >
          <rect width="10" height="0.6" y="0" fill="rgba(255,255,255,0.10)" />
          <rect width="10" height="1.1" y="3.9" fill="rgba(0,0,0,0.30)" />
        </pattern>
      </defs>

      <ellipse
        cx={CX}
        cy={H + 14}
        rx={W * 0.42}
        ry={10}
        fill="rgba(133,187,101,0.14)"
        className={`transition-opacity duration-700 ${grown ? 'opacity-100' : 'opacity-0'}`}
      />

      {SLICES.map((s, i) => {
        const isHot = highlighted === i;
        const dimmed = highlighted !== null && !isHot;
        const sliceH = s.y2 - s.y1;
        const delay = `${(SLICES.length - 1 - i) * 120}ms`;
        return (
          <g key={s.band.label}>
            <polygon
              points={s.points}
              fill={`url(#${uid}-grad-${i})`}
              stroke={isHot ? s.meta.glow : 'rgba(255,255,255,0.10)'}
              strokeWidth={isHot ? 2 : 0.6}
              filter={isHot ? `url(#${uid}-glow)` : undefined}
              className="cursor-pointer touch-manipulation transition-all duration-300"
              style={{
                opacity: grown ? (dimmed ? 0.45 : 1) : 0,
                transitionDelay: delay,
              }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => selectSlice(i)}
              role="button"
              tabIndex={0}
              aria-label={`${s.band.label}: ${fmtT(s.band.wealthT)}, ${s.band.wealthShare}%`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  selectSlice(i);
                }
              }}
            />
            {/* Banknote stack lines */}
            <polygon
              points={s.points}
              fill={`url(#${uid}-bills)`}
              className="pointer-events-none transition-opacity duration-300"
              style={{
                opacity: grown ? (dimmed ? 0.3 : 0.85) : 0,
                transitionDelay: delay,
              }}
            />
            {/* Faint engraved $ — like a bill's seal */}
            {sliceH > 26 && !isHot && (
              <text
                x={CX}
                y={s.cy + sliceH * 0.16}
                textAnchor="middle"
                className="pointer-events-none select-none font-serif font-bold transition-opacity duration-500"
                style={{
                  fontSize: Math.min(44, sliceH * 0.5),
                  fill: 'rgba(255,255,255,0.13)',
                  opacity: grown ? 1 : 0,
                  transitionDelay: delay,
                }}
              >
                $
              </text>
            )}
            {isHot && (
              <text
                x={CX}
                y={s.cy + 4}
                textAnchor="middle"
                className="pointer-events-none select-none fill-white text-[11px] font-semibold sm:text-[12px]"
                style={{ textShadow: '0 1px 4px rgba(0,0,0,.8)' }}
              >
                {s.band.wealthShare}%
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-line bg-[#0b1018] ${
        immersive ? 'px-3 py-3 sm:px-6 sm:py-4' : 'px-3 py-4 sm:px-8 sm:py-6'
      }`}
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        <div className="absolute -left-1/4 top-0 h-64 w-64 rounded-full bg-accent-strong/10 blur-3xl sm:h-96 sm:w-96" />
        <div className="absolute -right-1/4 bottom-0 h-56 w-56 rounded-full bg-flow/8 blur-3xl sm:h-80 sm:w-80" />
      </div>

      {/* Header — compact on mobile */}
      <div className="relative text-center">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent sm:text-xs">
          True scale · UBS GWR 2025
        </p>
        <p
          className={`mt-1 font-semibold tabular-nums tracking-tight text-foreground ${
            immersive
              ? 'text-2xl sm:mt-1.5 sm:text-4xl'
              : 'text-3xl sm:mt-2 sm:text-5xl'
          }`}
        >
          ≈ ${displayTotal.toFixed(1)}T
        </p>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          Tap a slice to explore who owns it
        </p>
      </div>

      {/* Pyramid — always visible on open */}
      <div
        className={`relative md:grid md:grid-cols-[1fr_1.1fr] md:items-start md:gap-5 lg:gap-6 ${
          immersive ? 'mt-3 sm:mt-4' : 'mt-4 sm:mt-8'
        }`}
      >
        <div className="flex flex-col items-center">
          {pyramidSvg}
          <p className="mt-2 text-center text-[10px] text-muted sm:mt-3 sm:text-xs">
            Slice <span className="text-accent">area</span> = money ·{' '}
            <span className="text-accent">height</span> = share
          </p>

        </div>

        {/* Tablet+ sidebar cards */}
        <div className="mt-4 hidden space-y-3 md:mt-0 md:block">
          {[...SLICES].reverse().map((s) => {
            const origIndex = s.index;
            const isActive = active === origIndex;
            const isHovered = hovered === origIndex;
            return (
              <button
                key={s.band.label}
                type="button"
                onClick={() => selectSlice(origIndex)}
                onMouseEnter={() => setHovered(origIndex)}
                onMouseLeave={() => setHovered(null)}
                className={`group w-full rounded-xl border p-4 text-left transition-all duration-300 ${
                  isActive
                    ? 'border-accent/60 bg-accent-deep/25 shadow-lg shadow-accent/10'
                    : isHovered
                      ? 'border-line bg-surface-raised'
                      : 'border-line/60 bg-surface/60 hover:border-line hover:bg-surface'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-10 w-1.5 shrink-0 rounded-full"
                      style={{
                        background: `linear-gradient(180deg, ${s.meta.gradient[0]}, ${s.meta.gradient[1]})`,
                        boxShadow: isActive ? `0 0 12px ${s.meta.glow}` : undefined,
                      }}
                    />
                    <div>
                      <p className="font-semibold">{s.band.label}</p>
                      <p className="text-2xl font-semibold tabular-nums text-accent">
                        {fmtT(s.band.wealthT)}
                        <span className="ml-2 text-sm font-normal text-muted">
                          {s.band.wealthShare}%
                        </span>
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      isActive ? 'bg-accent-strong text-white' : 'bg-surface-raised text-muted'
                    }`}
                  >
                    {fmtAdults(s.band.adultsM)}
                  </span>
                </div>
                {(isActive || isHovered) && (
                  <p className="mt-3 text-sm leading-relaxed text-muted pyramid-fade-in">
                    {s.meta.insight}{' '}
                    <span className="text-foreground/80">
                      ({s.band.adultShare}% of adults)
                    </span>
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile selected detail — band-tinted pop-up, slides in on tap */}
      {selected && (
        <div
          key={selected.band.label}
          className="pyramid-fade-in relative mt-3 overflow-hidden rounded-2xl border p-4 backdrop-blur-sm md:hidden"
          style={{
            borderColor: `${selected.meta.glow}45`,
            background: `linear-gradient(150deg, ${selected.meta.gradient[1]}33 0%, rgba(13,17,23,0.88) 60%)`,
            boxShadow: `0 8px 32px rgba(0,0,0,0.35), inset 0 1px 0 ${selected.meta.glow}25`,
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                className="h-9 w-1.5 shrink-0 rounded-full"
                style={{
                  background: `linear-gradient(180deg, ${selected.meta.gradient[0]}, ${selected.meta.gradient[1]})`,
                  boxShadow: `0 0 10px ${selected.meta.glow}80`,
                }}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-100">
                  {SHORT_LABELS[selected.band.label] ?? selected.band.label}
                </p>
                <p className="text-[11px] tabular-nums text-slate-400">
                  {fmtAdults(selected.band.adultsM)} adults ·{' '}
                  {selected.band.adultShare}% of the world
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-sm text-slate-300 transition-colors touch-manipulation active:bg-white/20"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <p
              className="text-3xl font-bold tabular-nums tracking-tight"
              style={{ color: selected.meta.glow }}
            >
              {fmtT(selected.band.wealthT)}
            </p>
            <p className="text-sm text-slate-400">
              {selected.band.wealthShare}% of all money
            </p>
          </div>

          <p className="mt-2.5 text-[13px] leading-relaxed text-slate-200">
            {selected.meta.insight}
          </p>

          {selected.band.label === '> $1M' && (
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              {TOP_COUNTRIES.slice(0, 4).map((c) => (
                <div
                  key={c.name}
                  className="rounded-xl border border-white/10 bg-black/25 px-3 py-2"
                >
                  <p className="truncate text-[11px] font-medium text-slate-300">
                    {c.name}
                  </p>
                  <p
                    className="text-sm font-semibold tabular-nums"
                    style={{ color: selected.meta.glow }}
                  >
                    {fmtT(c.wealth)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Desktop selected deep-dive — hidden in immersive mode (sidebar covers it) */}
      {selected && !immersive && (
        <div className="relative mt-6 hidden overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent-deep/30 to-surface p-4 sm:p-6 md:block">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-lg font-semibold">
              {selected.band.label} — {fmtT(selected.band.wealthT)}
            </h3>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="text-sm text-muted hover:text-foreground"
            >
              Close ✕
            </button>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {selected.meta.insight}
          </p>
          {selected.band.label === '> $1M' && (
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {TOP_COUNTRIES.map((c) => (
                <div
                  key={c.name}
                  className="rounded-lg border border-line/60 bg-background/40 px-3 py-2.5"
                >
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-lg font-semibold tabular-nums text-accent">
                    {fmtT(c.wealth)}
                  </p>
                  <p className="text-xs text-muted">
                    {((c.wealth / GLOBAL_TOTAL_T) * 100).toFixed(1)}% of world
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!immersive && (
        <>
      {/* Scale ladder — compact horizontal scroll */}
      <div className="relative mt-6 border-t border-line pt-5 sm:mt-10 sm:pt-8">
        <p className="text-center text-[10px] font-medium uppercase tracking-[0.15em] text-muted sm:text-xs">
          Same scale · world to $1M
        </p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mt-5 sm:gap-3 [&::-webkit-scrollbar]:hidden">
          {ladder.map((item) => {
            const h = Math.max(
              scaleHeight(item.amountT, LADDER_H),
              item.id === 'million' ? 2 : 4
            );
            const base = Math.max(h * (W / H), item.id === 'million' ? 10 : 14);
            const isPick = ladderPick === item.id;
            const isMillion = item.id === 'million';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setLadderPick((p) => (p === item.id ? null : item.id))
                }
                className={`flex min-w-[60px] shrink-0 snap-start flex-col items-center justify-end rounded-lg border px-1.5 pb-1.5 pt-2 transition-all touch-manipulation sm:min-w-[72px] sm:rounded-xl sm:px-2 sm:pb-2 sm:pt-3 ${
                  isPick
                    ? 'border-flow/60 bg-flow/10'
                    : 'border-line/50 bg-surface/40'
                } ${isMillion ? 'ring-1 ring-flow/30' : ''}`}
                style={{ height: LADDER_H + 48 }}
              >
                <svg
                  width={base}
                  height={h}
                  viewBox={`0 0 ${base} ${h}`}
                  className={isPick ? 'scale-110' : ''}
                  aria-hidden
                >
                  <defs>
                    <linearGradient id={`${uid}-lad-${item.id}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={isMillion ? '#fac775' : '#5dcaa5'} />
                      <stop offset="100%" stopColor={isMillion ? '#ef9f27' : '#1d9e75'} />
                    </linearGradient>
                  </defs>
                  <polygon
                    points={`${base / 2},0 0,${h} ${base},${h}`}
                    fill={`url(#${uid}-lad-${item.id})`}
                    opacity={grown ? 1 : 0}
                  />
                </svg>
                <p className="mt-1.5 w-full truncate text-center text-[9px] leading-tight text-muted sm:text-[10px]">
                  {item.label}
                  <br />
                  <span className="font-medium text-foreground/90">{item.sub}</span>
                </p>
              </button>
            );
          })}
        </div>
        {ladderPick && (
          <p className="mx-auto mt-2 max-w-xl pyramid-fade-in text-center text-xs text-muted sm:mt-3 sm:text-sm">
            {ladder.find((l) => l.id === ladderPick)?.note}
          </p>
        )}
      </div>

      {/* $1M at true scale — stacks on mobile */}
      <div className="relative mt-6 border-t border-line pt-5 sm:mt-8 sm:pt-8">
        <p className="text-center text-[10px] font-medium uppercase tracking-[0.15em] text-muted sm:text-xs">
          $1,000,000 at true scale
        </p>

        <div className="mx-auto mt-4 flex max-w-sm flex-col items-center gap-4 sm:mt-6 sm:max-w-md sm:flex-row sm:items-end sm:justify-center sm:gap-10">
          <div className="flex flex-col items-center">
            <svg viewBox={`0 0 ${W} ${H}`} className="h-28 w-auto sm:h-40" aria-hidden>
              <polygon
                points={`${CX},0 0,${H} ${W},${H}`}
                fill="url(#world-ref-grad)"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="1"
              />
              <defs>
                <linearGradient id="world-ref-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5dcaa5" />
                  <stop offset="100%" stopColor="#1d9e75" />
                </linearGradient>
              </defs>
            </svg>
            <p className="mt-1.5 text-center text-[10px] text-muted sm:text-xs">
              The world ·{' '}
              <span className="font-medium text-foreground">{fmtT(GLOBAL_TOTAL_T)}</span>
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative flex h-28 w-20 items-end justify-center rounded-lg border border-dashed border-flow/40 bg-background/30 sm:h-40 sm:w-24">
              {millionH >= 1 ? (
                <svg width={millionBase} height={millionH} viewBox={`0 0 ${millionBase} ${millionH}`}>
                  <polygon
                    points={`${millionBase / 2},0 0,${millionH} ${millionBase},${millionH}`}
                    fill="#ef9f27"
                  />
                </svg>
              ) : (
                <span className="mb-0 block h-px w-px rounded-full bg-flow shadow-[0_0_6px_#ef9f27]" />
              )}
            </div>
            <p className="mt-1.5 text-center text-[10px] text-muted sm:text-xs">
              $1,000,000 ·{' '}
              <span className="font-medium text-flow">too small to see</span>
            </p>
          </div>
        </div>

        <p className="mx-auto mt-4 max-w-xl text-center text-[11px] leading-relaxed text-muted sm:text-sm">
          At true scale, $1M is{' '}
          <span className="text-foreground">{millionH.toFixed(3)} px tall</span>.
          If the world pyramid were Mount Everest, $1M would stand{' '}
          <span className="font-semibold text-flow">{millionVsEverestCm} cm</span>.
        </p>
      </div>
        </>
      )}
    </div>
  );
}
