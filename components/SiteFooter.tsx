import Link from 'next/link';

export default function SiteFooter() {
  return (
    <footer className="border-t border-line supports-[padding:env(safe-area-inset-bottom)]:pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-6xl px-3 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center sm:gap-6">
          <div>
            <p className="text-sm font-semibold">Track Global Wealth</p>
            <p className="mt-1 text-sm text-muted">
              Understand where capital lives — and where it&apos;s going.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted sm:gap-x-6">
            <Link href="/" className="transition-colors hover:text-foreground">
              The Map
            </Link>
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
            >
              Terms
            </Link>
            <Link
              href="/disclaimer"
              className="transition-colors hover:text-foreground"
            >
              Disclaimer
            </Link>
          </nav>
        </div>
        <p className="mt-8 max-w-3xl text-xs leading-relaxed text-muted/80">
          © {new Date().getFullYear()} Track Global Wealth. All figures are
          approximate estimates for illustration only. See our{' '}
          <Link href="/disclaimer" className="underline underline-offset-2 hover:text-foreground">
            Disclaimer
          </Link>{' '}
          and{' '}
          <Link href="/terms" className="underline underline-offset-2 hover:text-foreground">
            Terms of Service
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
