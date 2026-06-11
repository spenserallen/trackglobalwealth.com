// ─────────────────────────────────────────────────────────────
// Global wealth data — update this file, the globe redraws.
// Wealth figures: approximate household net wealth, USD trillions
// (UBS Global Wealth Report-style estimates). Update annually.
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
}

export const GLOBAL_TOTAL_T = 470;

export const WEALTH_POOLS: WealthPool[] = [
  { name: 'United States', wealth: 150, lat: 39, lon: -98, note: 'Largest pool on Earth — roughly a third of all private wealth.' },
  { name: 'China', wealth: 84, lat: 35, lon: 104, note: 'Fastest-growing major pool of the last two decades.' },
  { name: 'Japan', wealth: 23, lat: 36, lon: 138 },
  { name: 'Germany', wealth: 17.5, lat: 51, lon: 10 },
  { name: 'United Kingdom', wealth: 16, lat: 54, lon: -2 },
  { name: 'India', wealth: 16, lat: 22, lon: 79, note: 'Largest remittance recipient in the world.' },
  { name: 'France', wealth: 15, lat: 47, lon: 2 },
  { name: 'Canada', wealth: 11.5, lat: 53, lon: -100 },
  { name: 'Italy', wealth: 11, lat: 42.8, lon: 12.8 },
  { name: 'Australia', wealth: 11, lat: -25, lon: 134 },
  { name: 'South Korea', wealth: 10, lat: 36.5, lon: 127.8 },
  { name: 'Spain', wealth: 8.5, lat: 40, lon: -4 },
  { name: 'Switzerland', wealth: 5.6, lat: 46.8, lon: 8.2, note: 'Highest wealth per adult of any major economy.' },
  { name: 'Taiwan', wealth: 5.4, lat: 23.7, lon: 121 },
  { name: 'Netherlands', wealth: 5, lat: 52.2, lon: 5.3 },
  { name: 'Russia', wealth: 4.2, lat: 56, lon: 50 },
  { name: 'Brazil', wealth: 4, lat: -10, lon: -52 },
  { name: 'Hong Kong', wealth: 3.9, lat: 22.3, lon: 114.2 },
  { name: 'Mexico', wealth: 3.5, lat: 23.6, lon: -102.5 },
  { name: 'Sweden', wealth: 2.6, lat: 62, lon: 15 },
  { name: 'Saudi Arabia', wealth: 2, lat: 24, lon: 45 },
  { name: 'Singapore', wealth: 2, lat: 1.35, lon: 103.8 },
  { name: 'UAE', wealth: 1.5, lat: 24, lon: 54 },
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
  { id: 'mum', name: 'Mumbai', lat: 19.1, lon: 72.9 },
  { id: 'mex', name: 'Mexico City', lat: 19.4, lon: -99.1 },
  { id: 'fra', name: 'Frankfurt', lat: 50.1, lon: 8.7 },
];

export const FLOWS: CapitalFlow[] = [
  { from: 'nyc', to: 'lon', magnitude: 1200, label: 'New York ↔ London — the busiest financial corridor on Earth' },
  { from: 'nyc', to: 'tok', magnitude: 600, label: 'US ↔ Japan capital markets' },
  { from: 'lon', to: 'hkg', magnitude: 500, label: 'London ↔ Hong Kong' },
  { from: 'nyc', to: 'sha', magnitude: 450, label: 'US ↔ China investment flows' },
  { from: 'sha', to: 'hkg', magnitude: 400, label: 'Mainland China ↔ Hong Kong gateway' },
  { from: 'lon', to: 'sgp', magnitude: 400, label: 'London ↔ Singapore' },
  { from: 'nyc', to: 'zrh', magnitude: 350, label: 'US ↔ Swiss private banking' },
  { from: 'lon', to: 'fra', magnitude: 300, label: 'London ↔ Frankfurt (EU clearing)' },
  { from: 'lon', to: 'dxb', magnitude: 260, label: 'London ↔ Gulf capital' },
  { from: 'dxb', to: 'mum', magnitude: 180, label: 'Gulf → India remittance lane' },
  { from: 'nyc', to: 'mum', magnitude: 120, label: 'US → India remittances (~$120B/yr)' },
  { from: 'nyc', to: 'mex', magnitude: 65, label: 'US → Mexico remittances (~$65B/yr)' },
];
