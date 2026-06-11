// ─────────────────────────────────────────────────────────────
// Global wealth data — update this file, the globe redraws.
//
// WEALTH POOLS — household (personal) net wealth, USD trillions,
// end-2024, derived from the UBS Global Wealth Report 2025:
//   • Sample total ≈ $470.5T across 56 markets (≈92% of world wealth)
//   • Country shares stated by UBS (US ~35%, China ~20%, Japan 4.5%,
//     UK/Germany 3.8%, India 3.4%, France 3.3%, Canada 2.5%,
//     Taiwan 1.3%, Switzerland 1.0%, Hong Kong 0.8%, Singapore 0.5%)
//   • Remaining markets estimated from UBS average-wealth-per-adult
//     figures × adult population. All values are approximations.
//
// CAPITAL FLOWS — magnitudes are approximate USD billions per year
// for remittance lanes (World Bank / KNOMAD, 2024) and relative
// proxies for institutional corridors (FDI stocks, Treasury
// holdings, offshore AUM — IMF / BIS / national data). They drive
// particle count + speed, not a literal ledger.
//
// Refresh annually: UBS publishes each June, World Bank each spring.
// ─────────────────────────────────────────────────────────────

export interface WealthPool {
  name: string;
  /** Household wealth in USD trillions */
  wealth: number;
  lat: number;
  lon: number;
  /** Optional note shown in the detail panel */
  note?: string;
}

export interface FinancialHub {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface CapitalFlow {
  /** Hub ids — direction is from → to (particles travel this way) */
  from: string;
  to: string;
  /** Relative magnitude — drives particle count and speed */
  magnitude: number;
  label: string;
  /** Why the money moves: institutional investment vs. workers sending money home */
  kind: 'investment' | 'remittance';
}

/** UBS GWR 2025 sample total (56 markets ≈ 92% of world wealth), end-2024 */
export const GLOBAL_TOTAL_T = 470.5;

export interface WealthBand {
  /** Wealth range label, e.g. "> $1M" */
  label: string;
  /** Total wealth held by the band, USD trillions */
  wealthT: number;
  /** Share of sample wealth, percent */
  wealthShare: number;
  /** Adults in the band, millions */
  adultsM: number;
  /** Share of sample adults, percent */
  adultShare: number;
}

/**
 * The global wealth pyramid, end-2024 (UBS Global Wealth Report 2025).
 * Ordered top band first. ≈3.81B adults, ≈$470.5T total.
 */
export const WEALTH_PYRAMID: WealthBand[] = [
  { label: '> $1M', wealthT: 226.47, wealthShare: 48.1, adultsM: 60, adultShare: 1.6 },
  { label: '$100k – $1M', wealthT: 184.51, wealthShare: 39.2, adultsM: 628, adultShare: 16.4 },
  { label: '$10k – $100k', wealthT: 56.82, wealthShare: 12.1, adultsM: 1550, adultShare: 40.7 },
  { label: '< $10k', wealthT: 2.71, wealthShare: 0.6, adultsM: 1570, adultShare: 41.3 },
];

export const WEALTH_POOLS: WealthPool[] = [
  { name: 'United States', wealth: 164.7, lat: 39, lon: -98, note: 'Holds ≈35% of all measured personal wealth and ≈40% of the world\u2019s 60M millionaires — the largest pool on Earth (UBS GWR 2025).' },
  { name: 'China', wealth: 94, lat: 35, lon: 104, note: '≈20% of global personal wealth. The fastest-growing major pool of the last two decades; also the world\u2019s biggest middle wealth band (100k–1m).' },
  { name: 'Japan', wealth: 21.2, lat: 36, lon: 138, note: '4.5% of global wealth — and the largest foreign holder of US Treasuries (≈$1.1T), making Tokyo→New York one of the great capital lanes.' },
  { name: 'United Kingdom', wealth: 17.9, lat: 54, lon: -2, note: '3.8% of global wealth. London anchors the busiest financial corridor on Earth — the New York–London artery.' },
  { name: 'Germany', wealth: 17.9, lat: 51, lon: 10, note: '3.8% of global wealth; Frankfurt took on EU clearing flows after Brexit.' },
  { name: 'India', wealth: 16, lat: 22, lon: 79, note: '3.4% of global wealth and the world\u2019s largest remittance recipient — ≈$129B flowed in during 2024 (World Bank).' },
  { name: 'France', wealth: 15.5, lat: 47, lon: 2, note: '3.3% of global wealth; third-most millionaires of any country (≈2.9M).' },
  { name: 'Canada', wealth: 11.8, lat: 53, lon: -100 },
  { name: 'South Korea', wealth: 11.1, lat: 36.5, lon: 127.8, note: 'Average wealth per adult grew ≈44% in real terms over five years — the fastest in the UBS sample.' },
  { name: 'Australia', wealth: 10.6, lat: -25, lon: 134, note: '#2 in the world for median wealth per adult (≈$268,000) — wealth here is unusually evenly spread.' },
  { name: 'Italy', wealth: 10.5, lat: 42.8, lon: 12.8 },
  { name: 'Spain', wealth: 9, lat: 40, lon: -4 },
  { name: 'Taiwan', wealth: 6.1, lat: 23.7, lon: 121, note: '1.3% of global wealth — more than Switzerland, from an island of 23M.' },
  { name: 'Netherlands', wealth: 5.2, lat: 52.2, lon: 5.3 },
  { name: 'Switzerland', wealth: 4.7, lat: 46.8, lon: 8.2, note: 'Highest average wealth per adult on Earth (≈$687,000) and the world\u2019s largest offshore wealth-booking center (≈$2.6T managed for foreigners).' },
  { name: 'Brazil', wealth: 4.4, lat: -10, lon: -52, note: 'Expected to pass ≈$9T between generations over the next 20–25 years — second only to the US (UBS GWR 2025).' },
  { name: 'Russia', wealth: 4.1, lat: 56, lon: 50 },
  { name: 'Hong Kong', wealth: 3.8, lat: 22.3, lon: 114.2, note: '0.8% of global wealth from a city of 7.5M people. #3 worldwide in wealth per adult (≈$601,000) — the gateway for mainland China\u2019s capital.' },
  { name: 'Mexico', wealth: 3.2, lat: 23.6, lon: -102.5, note: 'Receives ≈$65B/yr in remittances from the US — the largest single remittance corridor in the world.' },
  { name: 'Belgium', wealth: 3.1, lat: 50.5, lon: 4.5 },
  { name: 'Sweden', wealth: 2.8, lat: 62, lon: 15, note: 'Over 80% of gross personal wealth is financial assets — the most financialized households in the UBS sample.' },
  { name: 'Singapore', wealth: 2.35, lat: 1.35, lon: 103.8, note: '0.5% of global wealth from 6M people; ≈$1.5T booked offshore makes it Asia\u2019s fastest-growing private-banking hub.' },
  { name: 'Denmark', wealth: 2.3, lat: 56, lon: 10 },
  { name: 'Saudi Arabia', wealth: 2, lat: 24, lon: 45 },
  { name: 'Israel', wealth: 1.9, lat: 31.4, lon: 35 },
  { name: 'Austria', wealth: 1.8, lat: 47.5, lon: 14.5 },
  { name: 'Norway', wealth: 1.6, lat: 61, lon: 9 },
  { name: 'New Zealand', wealth: 1.5, lat: -42, lon: 173, note: 'Top-10 in both average and median wealth per adult.' },
  { name: 'UAE', wealth: 1.3, lat: 24, lon: 54, note: 'Fastest millionaire growth on Earth in 2024 (+5.8%, ≈13,000 new millionaires) — a magnet for migrating wealth.' },
  { name: 'Ireland', wealth: 1, lat: 53.2, lon: -8 },
];

export const HUBS: FinancialHub[] = [
  { id: 'nyc', name: 'New York', lat: 40.7, lon: -74 },
  { id: 'lon', name: 'London', lat: 51.5, lon: -0.1 },
  { id: 'tok', name: 'Tokyo', lat: 35.7, lon: 139.7 },
  { id: 'hkg', name: 'Hong Kong', lat: 22.3, lon: 114.2 },
  { id: 'sgp', name: 'Singapore', lat: 1.35, lon: 103.8 },
  { id: 'sha', name: 'Shanghai', lat: 31.2, lon: 121.5 },
  { id: 'zrh', name: 'Zurich', lat: 47.4, lon: 8.5 },
  { id: 'dxb', name: 'Dubai', lat: 25.2, lon: 55.3 },
  { id: 'ruh', name: 'Riyadh', lat: 24.7, lon: 46.7 },
  { id: 'mum', name: 'Mumbai', lat: 19.1, lon: 72.9 },
  { id: 'mex', name: 'Mexico City', lat: 19.4, lon: -99.1 },
  { id: 'fra', name: 'Frankfurt', lat: 50.1, lon: 8.7 },
  { id: 'lux', name: 'Luxembourg', lat: 49.6, lon: 6.1 },
  { id: 'cay', name: 'George Town (Cayman)', lat: 19.3, lon: -81.4 },
  { id: 'mnl', name: 'Manila', lat: 14.6, lon: 121 },
  { id: 'khi', name: 'Karachi', lat: 24.9, lon: 67 },
  { id: 'dac', name: 'Dhaka', lat: 23.8, lon: 90.4 },
  { id: 'cai', name: 'Cairo', lat: 30, lon: 31.2 },
];

export const FLOWS: CapitalFlow[] = [
  // ── Institutional corridors (proxies: FDI stock, Treasury holdings, offshore AUM)
  { from: 'nyc', to: 'lon', magnitude: 1250, kind: 'investment', label: 'New York ↔ London — the busiest capital corridor on Earth; over $1.5T in mutual investment stock' },
  { from: 'tok', to: 'nyc', magnitude: 1060, kind: 'investment', label: 'Tokyo → New York — Japan is the largest foreign holder of US Treasuries (≈$1.1T)' },
  { from: 'sha', to: 'hkg', magnitude: 700, kind: 'investment', label: 'Mainland China ↔ Hong Kong — the gateway for roughly two-thirds of China\u2019s cross-border investment' },
  { from: 'nyc', to: 'zrh', magnitude: 650, kind: 'investment', label: 'Global wealth → Zurich — Swiss banks book ≈$2.6T in offshore assets, the most anywhere' },
  { from: 'nyc', to: 'cay', magnitude: 550, kind: 'investment', label: 'New York → Cayman Islands — over $4T in hedge-fund and banking assets domiciled offshore' },
  { from: 'nyc', to: 'lux', magnitude: 500, kind: 'investment', label: 'Global funds → Luxembourg — ≈$5.5T in investment funds, Europe\u2019s fund-domicile capital' },
  { from: 'lon', to: 'hkg', magnitude: 500, kind: 'investment', label: 'London ↔ Hong Kong — the historic East–West banking lane' },
  { from: 'lon', to: 'sgp', magnitude: 450, kind: 'investment', label: 'London ↔ Singapore — ≈$1.5T booked offshore in Asia\u2019s fastest-growing hub' },
  { from: 'lon', to: 'fra', magnitude: 400, kind: 'investment', label: 'London ↔ Frankfurt — EU clearing and settlement moved here after Brexit' },
  { from: 'lon', to: 'dxb', magnitude: 300, kind: 'investment', label: 'London ↔ Dubai — Gulf sovereign and private capital' },
  // ── Remittance lanes (World Bank / KNOMAD, ≈2024, USD billions/yr)
  { from: 'nyc', to: 'mex', magnitude: 65, kind: 'remittance', label: 'US → Mexico remittances ≈$65B/yr — the largest single remittance corridor in the world' },
  { from: 'nyc', to: 'mum', magnitude: 32, kind: 'remittance', label: 'US → India remittances ≈$32B/yr — part of India\u2019s ≈$129B/yr, the world\u2019s largest inflow' },
  { from: 'dxb', to: 'mum', magnitude: 21, kind: 'remittance', label: 'UAE → India remittances ≈$21B/yr — the Gulf\u2019s biggest worker corridor' },
  { from: 'nyc', to: 'mnl', magnitude: 14, kind: 'remittance', label: 'US → Philippines remittances ≈$14B/yr — of ≈$40B/yr total inflows' },
  { from: 'ruh', to: 'mum', magnitude: 13, kind: 'remittance', label: 'Saudi Arabia → India remittances ≈$13B/yr' },
  { from: 'dxb', to: 'khi', magnitude: 12, kind: 'remittance', label: 'Gulf → Pakistan remittances ≈$12B/yr — of ≈$30B/yr total inflows' },
  { from: 'ruh', to: 'dac', magnitude: 10, kind: 'remittance', label: 'Gulf → Bangladesh remittances ≈$10B/yr — of ≈$27B/yr total inflows' },
  { from: 'ruh', to: 'cai', magnitude: 9, kind: 'remittance', label: 'Gulf → Egypt remittances ≈$9B/yr — of ≈$22B/yr total inflows' },
];
