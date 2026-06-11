import type { Metadata } from 'next';
import LegalPageLayout, { LegalSection } from '@/components/LegalPageLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How Track Global Wealth collects, uses, and protects your information.',
};

const LAST_UPDATED = 'June 10, 2025';

export default function PrivacyPolicyPage() {
  return (
    <LegalPageLayout title="Privacy Policy" lastUpdated={LAST_UPDATED}>
      <LegalSection title="Overview">
        <p>
          Track Global Wealth (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or
          &ldquo;our&rdquo;) operates worldwealthview.com and related services
          (the &ldquo;Site&rdquo;). This Privacy Policy explains what
          information we collect, how we use it, and the choices you have.
        </p>
        <p>
          By using the Site or subscribing to our briefing, you agree to this
          Privacy Policy. If you do not agree, please do not use the Site.
        </p>
      </LegalSection>

      <LegalSection title="Information we collect">
        <p>We may collect the following types of information:</p>
        <ul>
          <li>
            <strong className="text-foreground">Email address</strong> — when
            you sign up for our capital-flows briefing or other communications.
          </li>
          <li>
            <strong className="text-foreground">Usage data</strong> — such as
            pages visited, interactions with visualizations, browser type,
            device type, referring URL, and general location derived from IP
            address.
          </li>
          <li>
            <strong className="text-foreground">Cookies and similar
            technologies</strong> — small files or identifiers used to remember
            preferences, measure traffic, and improve the Site. See our cookie
            practices below.
          </li>
        </ul>
        <p>
          We do not intentionally collect sensitive personal information, financial
          account details, or government ID numbers through the Site.
        </p>
      </LegalSection>

      <LegalSection title="How we use your information">
        <p>We use collected information to:</p>
        <ul>
          <li>Deliver newsletters and briefing emails you request.</li>
          <li>Operate, maintain, and improve the Site and its visualizations.</li>
          <li>Understand aggregate usage patterns and fix errors.</li>
          <li>Comply with legal obligations and enforce our terms.</li>
          <li>
            Send administrative messages (for example, changes to this policy or
            our services).
          </li>
        </ul>
        <p>
          We do not sell your personal information. We do not use your email to
          provide personalized investment recommendations.
        </p>
      </LegalSection>

      <LegalSection title="Legal bases (where applicable)">
        <p>
          If you are in the European Economic Area, United Kingdom, or similar
          jurisdictions, we process personal data based on one or more of the
          following: your consent (for example, email signup), our legitimate
          interests in operating and improving the Site, and compliance with
          legal obligations.
        </p>
      </LegalSection>

      <LegalSection title="Sharing and service providers">
        <p>
          We may share information with trusted service providers who help us
          operate the Site — for example, email delivery platforms, hosting
          providers, and analytics tools. These providers may only use your
          information to perform services on our behalf and must protect it
          appropriately.
        </p>
        <p>
          We may also disclose information if required by law, to protect our
          rights, or in connection with a merger, acquisition, or sale of assets.
        </p>
      </LegalSection>

      <LegalSection title="Data retention">
        <p>
          We retain your email address for as long as you remain subscribed or
          as needed to provide the Site. You may unsubscribe at any time. Usage
          logs and analytics data are retained for a limited period consistent
          with our operational needs, then deleted or aggregated.
        </p>
      </LegalSection>

      <LegalSection title="Your choices and rights">
        <p>Depending on where you live, you may have the right to:</p>
        <ul>
          <li>Access, correct, or delete personal information we hold about you.</li>
          <li>Withdraw consent where processing is consent-based.</li>
          <li>Opt out of marketing emails via the unsubscribe link in any message.</li>
          <li>Object to or restrict certain processing.</li>
          <li>Lodge a complaint with a data protection authority.</li>
        </ul>
        <p>
          To exercise these rights, contact us using the details in the Contact
          section below. We may need to verify your identity before responding.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and analytics">
        <p>
          The Site may use cookies, local storage, or similar technologies for
          essential functionality and to understand how visitors use our
          content. You can control cookies through your browser settings.
          Disabling cookies may affect Site functionality.
        </p>
        <p>
          If we enable third-party analytics (for example, privacy-focused or
          standard web analytics), those providers may collect device and usage
          data subject to their own policies. We will update this page when
          such tools are in use.
        </p>
      </LegalSection>

      <LegalSection title="Children">
        <p>
          The Site is not directed to children under 16, and we do not knowingly
          collect personal information from children. If you believe a child has
          provided us information, please contact us and we will delete it.
        </p>
      </LegalSection>

      <LegalSection title="International transfers">
        <p>
          If you access the Site from outside the United States, your
          information may be processed in the U.S. or other countries where our
          service providers operate. Those countries may have different data
          protection laws than your jurisdiction.
        </p>
      </LegalSection>

      <LegalSection title="Security">
        <p>
          We use reasonable administrative, technical, and organizational
          measures to protect information. No method of transmission or storage
          is completely secure; we cannot guarantee absolute security.
        </p>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <p>
          We may update this Privacy Policy from time to time. The &ldquo;Last
          updated&rdquo; date at the top reflects the most recent revision.
          Material changes will be posted on this page. Continued use of the Site
          after changes constitutes acceptance of the updated policy.
        </p>
      </LegalSection>

      <LegalSection title="Contact">
        <p>
          For privacy-related questions or requests, contact us at{' '}
          <a href="mailto:privacy@worldwealthview.com">
            privacy@worldwealthview.com
          </a>
          . For information about the illustrative nature of our data and
          financial disclaimers, see our{' '}
          <a href="/disclaimer">Disclaimer</a>.
        </p>
      </LegalSection>
    </LegalPageLayout>
  );
}
