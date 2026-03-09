import { Link } from "react-router-dom";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-body font-medium text-text-primary tracking-[-0.02em]">
            ResearchOS
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/terms" className="text-body-sm text-text-muted hover:text-text-primary transition-base">
              Terms of Service
            </Link>
            <Link to="/login" className="text-body-sm text-accent hover:text-accent/80 transition-base">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Content */}
      <main className="py-16 px-6">
        <article className="max-w-3xl mx-auto">
          <header className="mb-12">
            <h1 className="text-display font-medium text-text-primary mb-4">Privacy Policy</h1>
            <p className="text-body text-text-muted">Last updated: March 9, 2026</p>
          </header>

          <div className="prose prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">1. Introduction</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                ResearchOS ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our research platform and services.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">2. Information We Collect</h2>
              <h3 className="text-body font-medium text-text-primary mt-6 mb-2">2.1 Account Information</h3>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                When you create an account, we collect your name, email address, institutional affiliation, and research interests. This information is necessary to provide our services and personalize your experience.
              </p>
              
              <h3 className="text-body font-medium text-text-primary mt-6 mb-2">2.2 Research Data</h3>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                We process the research content you upload or create, including papers, notes, drafts, and metadata. This data is processed solely to provide our AI-assisted research services.
              </p>
              
              <h3 className="text-body font-medium text-text-primary mt-6 mb-2">2.3 Usage Information</h3>
              <p className="text-body text-text-secondary leading-relaxed">
                We automatically collect information about how you interact with our platform, including agent usage, feature interactions, and performance metrics. This helps us improve our services.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">3. How We Use Your Information</h2>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li>To provide, maintain, and improve our research services</li>
                <li>To process your requests and deliver agent-generated outputs</li>
                <li>To personalize your experience and agent behavior</li>
                <li>To communicate with you about updates, security alerts, and support</li>
                <li>To analyze usage patterns and improve our AI models</li>
                <li>To detect, prevent, and address technical issues and security threats</li>
              </ul>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">4. Data Sharing and Disclosure</h2>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                We do not sell your personal information. We may share your information in the following circumstances:
              </p>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li><strong className="text-text-primary">Service Providers:</strong> With third-party vendors who assist in providing our services</li>
                <li><strong className="text-text-primary">Collaborators:</strong> With other users you explicitly choose to share projects with</li>
                <li><strong className="text-text-primary">Legal Requirements:</strong> When required by law or to protect our rights</li>
                <li><strong className="text-text-primary">Business Transfers:</strong> In connection with mergers, acquisitions, or asset sales</li>
              </ul>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">5. Data Security</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                We implement industry-standard security measures to protect your data, including encryption at rest and in transit, access controls, regular security audits, and SOC 2 Type II compliance. However, no method of transmission over the Internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">6. Data Retention</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                We retain your data for as long as your account is active or as needed to provide services. You may request deletion of your data at any time by contacting us or using the account deletion feature in settings.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">7. Your Rights</h2>
              <p className="text-body text-text-secondary leading-relaxed mb-4">Depending on your location, you may have the following rights:</p>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li>Access and receive a copy of your personal data</li>
                <li>Rectify inaccurate personal data</li>
                <li>Request deletion of your personal data</li>
                <li>Object to or restrict processing of your data</li>
                <li>Data portability</li>
                <li>Withdraw consent at any time</li>
              </ul>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">8. International Transfers</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                Your data may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place, including Standard Contractual Clauses and adequacy decisions.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">9. Children's Privacy</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                Our services are not directed to individuals under 16. We do not knowingly collect personal information from children. If we become aware of such collection, we will delete the information promptly.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">10. Changes to This Policy</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any material changes by posting the new policy on this page and updating the "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">11. Contact Us</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                If you have questions about this Privacy Policy or our data practices, please contact us at:
              </p>
              <div className="mt-4 p-4 bg-bg-surface border border-border-subtle rounded-lg">
                <p className="text-body text-text-primary">ResearchOS Inc.</p>
                <p className="text-body-sm text-text-secondary">privacy@researchos.ai</p>
                <p className="text-body-sm text-text-secondary">548 Market Street, Suite 35000</p>
                <p className="text-body-sm text-text-secondary">San Francisco, CA 94104</p>
              </div>
            </section>
          </div>
        </article>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-micro text-text-muted">
          <span>© 2026 ResearchOS. All rights reserved.</span>
          <Link to="/" className="hover:text-text-primary transition-base">← Back to Home</Link>
        </div>
      </footer>
    </div>
  );
}
