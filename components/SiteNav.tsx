import Link from 'next/link';

export default function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-background/80 backdrop-blur supports-[padding:env(safe-area-inset-top)]:pt-[env(safe-area-inset-top)]">
      <nav className="mx-auto flex h-14 min-w-0 max-w-6xl items-center px-3 sm:h-16 sm:px-6">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 sm:gap-3"
          aria-label="Track Global Wealth — home"
        >
          {/* Mark: a globe with a wealth trend-line breaking out of orbit,
              capped by a live tracking dot. */}
          <svg
            viewBox="0 0 36 36"
            className="h-8 w-8 shrink-0 transition-transform duration-500 ease-out group-hover:rotate-6 group-hover:scale-110 sm:h-9 sm:w-9"
            aria-hidden
          >
            <defs>
              <linearGradient id="tgw-grad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stopColor="#1d9e75" />
                <stop offset="55%" stopColor="#5dcaa5" />
                <stop offset="100%" stopColor="#ffd166" />
              </linearGradient>
            </defs>

            {/* Globe */}
            <circle
              cx="17"
              cy="19"
              r="12.5"
              fill="rgba(29,158,117,0.10)"
              stroke="url(#tgw-grad)"
              strokeWidth="1.8"
            />
            <ellipse
              cx="17"
              cy="19"
              rx="12.5"
              ry="4.8"
              fill="none"
              stroke="url(#tgw-grad)"
              strokeWidth="0.9"
              opacity="0.45"
            />
            <ellipse
              cx="17"
              cy="19"
              rx="4.8"
              ry="12.5"
              fill="none"
              stroke="url(#tgw-grad)"
              strokeWidth="0.9"
              opacity="0.45"
            />

            {/* Wealth trend-line escaping the globe */}
            <path
              d="M7 25.5 12.5 21l4 2.5L23 16l8-8.5"
              fill="none"
              stroke="url(#tgw-grad)"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Live tracking dot */}
            <circle
              cx="31"
              cy="7.5"
              r="4"
              fill="#ffd166"
              opacity="0.35"
              className="tgw-ping"
            />
            <circle cx="31" cy="7.5" r="2.1" fill="#ffd166" />
          </svg>

          {/* Wordmark */}
          <span className="flex min-w-0 flex-col leading-none">
            <span className="text-[8px] font-bold uppercase tracking-[0.34em] text-accent sm:text-[9px]">
              Track
            </span>
            <span className="mt-0.5 truncate text-[15px] font-bold tracking-tight text-foreground sm:text-[17px]">
              Global{' '}
              <span className="bg-gradient-to-r from-accent to-[#ffd166] bg-clip-text text-transparent">
                Wealth
              </span>
            </span>
          </span>
        </Link>
      </nav>
    </header>
  );
}
