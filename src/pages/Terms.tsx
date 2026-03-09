import { Link } from "react-router-dom";

export default function Terms() {
  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-body font-medium text-text-primary tracking-[-0.02em]">
            ResearchOS
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/privacy" className="text-body-sm text-text-muted hover:text-text-primary transition-base">
              Privacy Policy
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
            <h1 className="text-display font-medium text-text-primary mb-4">Terms of Service</h1>
            <p className="text-body text-text-muted">Last updated: March 9, 2026</p>
          </header>

          <div className="prose prose-invert max-w-none space-y-8">
            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">1. Agreement to Terms</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                By accessing or using ResearchOS ("Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access the Service. These Terms apply to all visitors, users, and others who access or use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">2. Description of Service</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                ResearchOS is an AI-powered research platform that provides tools for literature discovery, synthesis, methodology design, academic writing, and submission tracking. The Service includes web applications, APIs, and related features.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">3. Account Registration</h2>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                To use certain features of the Service, you must register for an account. You agree to:
              </p>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li>Provide accurate, current, and complete information</li>
                <li>Maintain and promptly update your account information</li>
                <li>Maintain the security of your password and account</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized access</li>
              </ul>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">4. Acceptable Use</h2>
              <p className="text-body text-text-secondary leading-relaxed mb-4">You agree not to use the Service to:</p>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li>Violate any applicable laws or regulations</li>
                <li>Infringe upon the intellectual property rights of others</li>
                <li>Submit false, misleading, or plagiarized content</li>
                <li>Interfere with or disrupt the Service or servers</li>
                <li>Attempt to gain unauthorized access to any systems</li>
                <li>Use the Service for any fraudulent or illegal purpose</li>
                <li>Reverse engineer or attempt to extract source code</li>
                <li>Use automated systems to access the Service without permission</li>
              </ul>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">5. Intellectual Property</h2>
              <h3 className="text-body font-medium text-text-primary mt-6 mb-2">5.1 Your Content</h3>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                You retain ownership of all content you submit to the Service ("User Content"). By submitting User Content, you grant us a worldwide, non-exclusive license to use, process, and display your content solely for the purpose of providing the Service.
              </p>
              
              <h3 className="text-body font-medium text-text-primary mt-6 mb-2">5.2 Generated Content</h3>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                Content generated by our AI agents based on your inputs ("Generated Content") is provided for your use. You may use, modify, and publish Generated Content, subject to your responsibility for verifying accuracy and proper attribution.
              </p>
              
              <h3 className="text-body font-medium text-text-primary mt-6 mb-2">5.3 Our Content</h3>
              <p className="text-body text-text-secondary leading-relaxed">
                The Service, including its original content, features, and functionality, is owned by ResearchOS and protected by copyright, trademark, and other intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">6. Payment Terms</h2>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                Certain features require a paid subscription. By subscribing, you agree to:
              </p>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li>Pay all applicable fees as described at time of purchase</li>
                <li>Provide accurate billing and payment information</li>
                <li>Automatic renewal of subscriptions unless cancelled</li>
                <li>Our right to modify pricing with 30 days notice</li>
              </ul>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">7. Disclaimers</h2>
              <p className="text-body text-text-secondary leading-relaxed mb-4">
                THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT:
              </p>
              <ul className="list-disc list-inside text-body text-text-secondary space-y-2">
                <li>The Service will be uninterrupted or error-free</li>
                <li>Generated Content will be accurate or suitable for any purpose</li>
                <li>The Service will meet your specific requirements</li>
                <li>Any errors in the Service will be corrected</li>
              </ul>
              <p className="text-body text-text-secondary leading-relaxed mt-4">
                You are solely responsible for verifying the accuracy, completeness, and appropriateness of all Generated Content before use in academic or professional contexts.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">8. Limitation of Liability</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, RESEARCHOS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR GOODWILL, ARISING OUT OF OR RELATED TO YOUR USE OF THE SERVICE.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">9. Indemnification</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                You agree to indemnify and hold harmless ResearchOS and its officers, directors, employees, and agents from any claims, damages, losses, or expenses arising out of your use of the Service, your User Content, or your violation of these Terms.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">10. Termination</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                We may terminate or suspend your account and access to the Service immediately, without prior notice, for any reason, including breach of these Terms. Upon termination, your right to use the Service ceases immediately. You may request export of your data within 30 days of termination.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">11. Governing Law</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                These Terms shall be governed by the laws of the State of California, without regard to its conflict of law provisions. Any disputes shall be resolved in the courts of San Francisco County, California.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">12. Changes to Terms</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                We reserve the right to modify these Terms at any time. We will provide notice of material changes by posting the updated Terms and updating the "Last updated" date. Your continued use of the Service after changes constitutes acceptance of the new Terms.
              </p>
            </section>

            <section>
              <h2 className="text-heading font-medium text-text-primary mb-4">13. Contact Us</h2>
              <p className="text-body text-text-secondary leading-relaxed">
                If you have questions about these Terms, please contact us at:
              </p>
              <div className="mt-4 p-4 bg-bg-surface border border-border-subtle rounded-lg">
                <p className="text-body text-text-primary">ResearchOS Inc.</p>
                <p className="text-body-sm text-text-secondary">legal@researchos.ai</p>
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
