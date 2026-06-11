import type { Metadata } from 'next';
import { GLOBAL_TOTAL_T } from '@/components/GlobalWealthGlobe/wealthData';
import GlobeExperience from '@/components/GlobeExperience';

const DESCRIPTION = `≈ $${GLOBAL_TOTAL_T} trillion in household wealth, mapped on an interactive 3D globe. See which countries hold the world's money and watch the capital corridors that move it.`;

export const metadata: Metadata = {
  title: "Where the World's Money Lives",
  description: DESCRIPTION,
  openGraph: {
    title: "Where the World's Money Lives — Track Global Wealth",
    description: DESCRIPTION,
    type: 'website',
    siteName: 'Track Global Wealth',
  },
  twitter: {
    card: 'summary_large_image',
    title: "Where the World's Money Lives — Track Global Wealth",
    description: DESCRIPTION,
  },
};

export default function HomePage() {
  return (
    <main className="min-w-0">
      {/* Screen-reader-only heading — the globe itself is the visual hero */}
      <h1 className="sr-only">Where the world&apos;s money lives</h1>
      <GlobeExperience />
    </main>
  );
}
