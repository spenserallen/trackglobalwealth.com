import type { Metadata } from 'next';
import LegalPageLayout, { LegalSection } from '@/components/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms governing your use of Track Global Wealth.',
};

const LAST_UPDATED = 'June 10, 2025';

export default function TermsOfServicePage() {
  return (
    <LegalPageLayout title="Terms of Service" lastUpdated={LAST_UPDATED}>
      <LegalSection title="Agreement">
        <p>
          These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and
          use of Track Global Wealth, including worldwealthview.com and any
          related content, visualizations, and email briefings (collectively,
          the &ldquo;Services&rdquo;). By accessing or using the Services, you
          agree to these Terms and our{' '}
          <a href="/privacy">Privacy Policy</a>.
        </p>
        <p>
          If you do not agree, do not use the Services. We may update these
          Terms at any time; the &ldquo;Last updated&rdquo; date indicates the
          current version. Your continued use after changes constitutes
          acceptance.
        </p>
      </LegalSection>

      <LegalSection title="Eligibility">
        <p>
          You must be at least 16 years old and able to form a binding contract
          to use the Services. The Services are intended for general
          informational purposes and are not directed to residents of
          jurisdictions where such content would be prohibited.
        </p>
      </LegalSection>

      <LegalSection title="Informational purpose only — not advice">
        <p>
          Track Global Wealth provides educational and illustrative content about
          global household wealth, capital flows, and related topics.{' '}
          <strong className="text-foreground">
            Nothing on the Services constitutes investment, financial, tax,
            legal, or other professional advice.
          </strong>{' '}
          We are not a registered investment adviser, broker-dealer, or
          financial planner.
        </p>
        <p>
          All figures, maps, charts, and commentary are approximate and for
          illustration only. You should not rely on the Services when making
          financial decisions. Consult qualified professionals before acting on
          any information. See our full{' '}
          <a href="/disclaimer">Disclaimer</a> for data sources and
          limitations.
        </p>
      </LegalSection>

      <LegalSection title="Email subscriptions">
        <p>
          If you subscribe to our briefing, you agree to receive emails at the
          address you provide. You may unsubscribe at any time using the link in
          any message. We may suspend or cancel subscriptions that violate these
          Terms or applicable law.
        </p>
        <p>
          You represent that the email address you provide is yours and that you
          have authority to receive messages at that address.
        </p>
      </LegalSection>

      <LegalSection title="Acceptable use">
        <p>You agree not to:</p>
        <ul>
          <li>
            Use the Services for any unlawful purpose or in violation of
            applicable regulations.
          </li>
          <li>
            Scrape, crawl, or systematically extract data from the Services
            without our prior written consent.
          </li>
          <li>
            Attempt to interfere with the security, integrity, or availability
            of the Services.
          </li>
          <li>
            Misrepresent affiliation with Track Global Wealth or use our branding
            without permission.
          </li>
          <li>
            Redistribute, republish, or create derivative works from our content
            except as permitted by law or with our consent.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Intellectual property">
        <p>
          The Services, including text, graphics, visualizations, logos, and
          software, are owned by Track Global Wealth or our licensors and are
          protected by copyright, trademark, and other laws. We grant you a
          limited, non-exclusive, non-transferable license to access and use
          the Services for personal, non-commercial purposes.
        </p>
        <p>
          Third-party data sources cited on the Site remain subject to their
          respective terms. Our presentation of aggregated public data does not
          imply endorsement by those sources.
        </p>
      </LegalSection>

      <LegalSection title="Third-party links and data">
        <p>
          The Services may reference or link to third-party websites, reports,
          or datasets. We do not control and are not responsible for third-party
          content, accuracy, or practices. Your use of third-party resources is
          at your own risk.
        </p>
      </LegalSection>

      <LegalSection title="Disclaimers">
        <p>
          THE SERVICES ARE PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS
          AVAILABLE&rdquo; WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS OR
          IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
          PARTICULAR PURPOSE, ACCURACY, OR NON-INFRINGEMENT. WE DO NOT WARRANT
          THAT THE SERVICES WILL BE UNINTERRUPTED, ERROR-FREE, OR FREE OF
          HARMFUL COMPONENTS.
        </p>
      </LegalSection>

      <LegalSection title="Limitation of liability">
        <p>
          TO THE MAXIMUM EXTENT PERMITTED BY LAW, WORLD WEALTH VIEW AND ITS
          OPERATORS, AFFILIATES, AND SUPPLIERS WILL NOT BE LIABLE FOR ANY
          INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR
          ANY LOSS OF PROFITS, DATA, GOODWILL, OR OTHER INTANGIBLE LOSSES,
          ARISING FROM YOUR USE OF OR INABILITY TO USE THE SERVICES — EVEN IF WE
          HAVE BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
        </p>
        <p>
          OUR TOTAL LIABILITY FOR ANY CLAIM ARISING OUT OF THESE TERMS OR THE
          SERVICES SHALL NOT EXCEED THE GREATER OF (A) ONE HUNDRED U.S. DOLLARS
          (US $100) OR (B) THE AMOUNT YOU PAID US, IF ANY, IN THE TWELVE MONTHS
          BEFORE THE CLAIM.
        </p>
        <p>
          Some jurisdictions do not allow certain limitations; in those cases,
          our liability is limited to the fullest extent permitted by law.
        </p>
      </LegalSection>

      <LegalSection title="Indemnification">
        <p>
          You agree to indemnify and hold harmless Track Global Wealth and its
          operators from any claims, damages, losses, or expenses (including
          reasonable attorneys&apos; fees) arising from your use of the
          Services, your violation of these Terms, or your violation of any
          rights of a third party.
        </p>
      </LegalSection>

      <LegalSection title="Termination">
        <p>
          We may suspend or terminate your access to the Services at any time,
          with or without notice, for conduct we believe violates these Terms or
          is harmful to other users, us, or third parties. Provisions that by
          their nature should survive termination (including disclaimers,
          limitations of liability, and indemnification) will survive.
        </p>
      </LegalSection>

      <LegalSection title="Governing law">
        <p>
          These Terms are governed by the laws of the State of Delaware, United
          States, without regard to conflict-of-law principles. Any dispute
          arising under these Terms shall be resolved in the state or federal
          courts located in Delaware, and you consent to their jurisdiction.
        </p>
        <p>
          If you are a consumer in the European Union or another jurisdiction
          with mandatory local consumer protections, nothing in these Terms
          limits rights you cannot waive by contract.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          Questions about these Terms? Contact us at{' '}
          <a href="mailto:legal@worldwealthview.com">
            legal@worldwealthview.com
          </a>
          .
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
