import type { Metadata } from 'next';
import LegalPageLayout, { LegalSection } from '@/components/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Disclaimer',
  description:
    'Important disclaimers about data, sources, and the informational nature of Track Global Wealth.',
};

const LAST_UPDATED = 'June 10, 2025';

export default function DisclaimerPage() {
  return (
    <LegalPageLayout title="Disclaimer" lastUpdated={LAST_UPDATED}>
      <LegalSection title="General">
        <p>
          Track Global Wealth publishes interactive visualizations and commentary
          about global household wealth and capital flows. All content is
          provided for <strong className="text-foreground">general
          information and educational purposes only</strong>. It is not tailored
          to your individual circumstances.
        </p>
      </LegalSection>

      <LegalSection title="Not investment or financial advice">
        <p>
          Nothing on this site constitutes investment advice, financial advice,
          trading advice, tax advice, legal advice, or a recommendation or
          solicitation to buy, sell, or hold any security, asset, or financial
          product. Track Global Wealth is not a registered investment adviser,
          broker-dealer, financial planner, or tax professional.
        </p>
        <p>
          You should not make investment or financial decisions based solely on
          information presented here. Always conduct your own research and
          consult qualified professionals before acting.
        </p>
      </LegalSection>

      <LegalSection title="Approximate figures — illustration only">
        <p>
          All wealth totals, country allocations, pyramid bands, flow magnitudes,
          and related statistics shown on the Site are{' '}
          <strong className="text-foreground">approximate estimates</strong>{' '}
          derived from publicly available sources and simplified for
          visualization. They may be rounded, aggregated, lagged, or adjusted
          for clarity and should not be treated as precise or real-time data.
        </p>
        <p>
          Visual proportions (bar heights, slice areas, flow arc thickness,
          etc.) are designed to communicate relative scale, not exact balances
          or transactions.
        </p>
      </LegalSection>

      <LegalSection title="Data sources">
        <p>
          Primary sources and methodologies referenced on the Site include, but
          are not limited to:
        </p>
        <ul>
          <li>
            <strong className="text-foreground">UBS Global Wealth Report
            2025</strong> — household wealth estimates, end-2024, covering 56
            markets representing approximately 92% of the world total.
          </li>
          <li>
            <strong className="text-foreground">World Bank / KNOMAD</strong> —
            remittance corridor data (2024).
          </li>
          <li>
            <strong className="text-foreground">IMF / BIS and national
            data</strong> — investment-corridor proxies including FDI stocks,
            Treasury holdings, and offshore AUM where applicable.
          </li>
        </ul>
        <p>
          Source reports may be revised after publication. We do not guarantee
          that our presentations reflect the latest revisions from underlying
          publishers.
        </p>
      </LegalSection>

      <LegalSection title="No guarantee of accuracy or completeness">
        <p>
          While we aim to present data responsibly, we make no representation
          or warranty, express or implied, regarding the accuracy, completeness,
          timeliness, or reliability of any information on the Site. Errors,
          omissions, and outdated figures may occur. Use the Site at your own
          risk.
        </p>
      </LegalSection>

      <LegalSection title="Forward-looking and interpretive content">
        <p>
          Commentary about where capital &ldquo;may&rdquo; move or how to
          &ldquo;position&rdquo; for trends is interpretive and speculative.
          Past patterns do not guarantee future results. Economic, political,
          and market conditions change rapidly.
        </p>
      </LegalSection>

      <LegalSection title="Third-party content">
        <p>
          References to third-party institutions, reports, or datasets do not
          imply endorsement, partnership, or verification by those parties.
          Third-party trademarks and names belong to their respective owners.
        </p>
      </LegalSection>

      <LegalSection title="No client relationship">
        <p>
          Your use of the Site or subscription to our briefing does not create
          a client, advisory, fiduciary, or professional relationship between
          you and Track Global Wealth.
        </p>
      </LegalSection>

      <LegalSection title="Limitation of liability">
        <p>
          To the fullest extent permitted by applicable law, Track Global Wealth
          and its operators disclaim liability for any loss or damage arising
          from reliance on Site content, including investment losses or missed
          opportunities. See our{' '}
          <a href="/terms">Terms of Service</a> for additional limitations.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about this Disclaimer? Contact{' '}
          <a href="mailto:legal@worldwealthview.com">
            legal@worldwealthview.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
