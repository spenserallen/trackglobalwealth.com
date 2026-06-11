# Global Wealth Globe — integration guide

An interactive 3D globe showing the world's household wealth pools and major
capital-flow corridors. Built for Next.js (App Router) + TypeScript + Tailwind.

## What's in here

```
components/GlobalWealthGlobe/
├── GlobalWealthGlobe.tsx   # The component — all 3D rendering and interaction
└── wealthData.ts           # The data — edit this to update numbers, add flows
```

## 1. Install dependencies

```bash
npm install three topojson-client
npm install -D @types/three @types/topojson-client
```

## 2. Drop the files in

Copy the `GlobalWealthGlobe` folder into your `components/` directory.

## 3. Use it on a page

three.js needs `window`, so import with SSR disabled:

```tsx
// app/wealth-map/page.tsx
'use client';

import dynamic from 'next/dynamic';

const GlobalWealthGlobe = dynamic(
  () => import('@/components/GlobalWealthGlobe/GlobalWealthGlobe'),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] animate-pulse rounded-2xl bg-slate-900" />
    ),
  }
);

export default function WealthMapPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-medium">Where the world's money lives</h1>
      <p className="mt-2 text-slate-500">
        ≈ $470 trillion in household wealth. Drag to explore. Click a bar for
        details.
      </p>
      <GlobalWealthGlobe
        className="mt-8"
        height={520}
        onCountrySelect={(pool) => {
          // Optional: wire into analytics
          // posthog.capture('globe_country_selected', { country: pool.name });
        }}
      />
    </main>
  );
}
```

## 4. Update the data (no 3D knowledge required)

Everything visual derives from `wealthData.ts`:

- **Add/update a wealth pool** — add an entry with `name`, `wealth` (in $T),
  `lat`, `lon`, and an optional `note` for the click-detail panel.
- **Add a capital flow** — add a hub to `HUBS` (city + coordinates), then a
  flow referencing the hub ids with a `magnitude` (drives particle count and
  speed) and a `label`.
- **Annual refresh** — UBS publishes its Global Wealth Report each summer;
  update the `wealth` values and `GLOBAL_TOTAL_T` once a year.

Down the road you can replace the static file with a fetch from your CMS or
an API route — the component only cares about the array shapes.

## Props

| Prop              | Type                          | Default | Notes                              |
| ----------------- | ----------------------------- | ------- | ---------------------------------- |
| `height`          | `number`                      | `520`   | Canvas height in px                |
| `autoRotate`      | `boolean`                     | `true`  | Initial rotation state             |
| `onCountrySelect` | `(pool: WealthPool) => void`  | —       | Fires on bar click (analytics)     |
| `className`       | `string`                      | `''`    | Applied to the outer wrapper       |

## Built-in production behaviors

- **SSR-safe** — all three.js code runs in `useEffect`; import with `ssr: false`.
- **Full cleanup** — geometries, materials, listeners, and observers are
  disposed on unmount (no memory leaks during client-side navigation).
- **Pauses off-screen** — an IntersectionObserver halts the render loop when
  the globe scrolls out of view, so it doesn't burn battery below the fold.
- **Mobile-ready** — pointer events handle touch drag; `touch-action: none`
  prevents page-scroll fighting.
- **Reduced motion** — respects `prefers-reduced-motion` by disabling
  auto-rotation.
- **WebGL fallback** — renders a static text summary if WebGL is unavailable
  (old browsers, some corporate machines), so SEO and accessibility don't
  break.
- **Capped pixel ratio** — devicePixelRatio capped at 2 to keep retina
  phones smooth.

## Where the map data comes from

Country borders load at runtime from the `world-atlas` TopoJSON dataset on
jsDelivr (~100KB, heavily cached CDN). If you'd rather not depend on a
third-party CDN in production, download the file once and serve it from
`/public`:

```bash
curl -o public/countries-110m.json \
  https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json
```

Then change `WORLD_ATLAS_URL` in the component to `/countries-110m.json`.
Recommended for production — it removes an external dependency and lets your
own CDN cache it.

## Performance notes

- three.js adds ~150KB gzipped to the bundle for this page only (dynamic
  import keeps it off your other routes).
- The scene is light: one sphere, ~10K border line segments, ~46 bar meshes,
  ~30 particles. Runs comfortably at 60fps on a mid-range phone.
- If you embed it on a content-heavy page, keep the dynamic import's
  `loading` placeholder the same height to avoid layout shift (CLS).

## Content/legal note

Wealth figures are estimates (UBS Global Wealth Report-style). If this lives
on an investor-facing site, add a visible disclaimer line near the globe,
e.g. "Approximate household wealth estimates for illustration — not
investment advice." Worth running past whoever handles your compliance
review given the audience.
