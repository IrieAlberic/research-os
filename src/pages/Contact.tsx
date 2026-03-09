import { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Mail, MessageSquare, MapPin, Phone, Send, CheckCircle, Twitter, Linkedin } from "lucide-react";
import { toast } from "sonner";

const contactMethods = [
  {
    icon: Mail,
    title: "Email",
    description: "For general inquiries and support",
    contact: "hello@researchos.app",
    href: "mailto:hello@researchos.app",
  },
  {
    icon: MessageSquare,
    title: "Sales",
    description: "For enterprise and institutional plans",
    contact: "sales@researchos.app",
    href: "mailto:sales@researchos.app",
  },
  {
    icon: Phone,
    title: "Support",
    description: "For technical support and billing",
    contact: "support@researchos.app",
    href: "mailto:support@researchos.app",
  },
];

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSending(false);
    setSent(true);
    toast.success("Message sent! We'll get back to you within 24 hours.");
    setFormData({ name: "", email: "", subject: "", message: "" });
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="min-h-screen bg-bg-base">
      <Helmet>
        <title>Contact — ResearchOS</title>
        <meta name="description" content="Get in touch with the ResearchOS team based in Casablanca, Morocco. Questions, partnerships, and enterprise inquiries." />
      </Helmet>

      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-[15px] font-medium text-text-primary tracking-[-0.02em]">
            Research<span className="text-accent">OS</span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/docs" className="text-[13px] text-text-muted hover:text-text-primary transition-colors">
              Documentation
            </Link>
            <Link to="/login" className="text-[13px] text-accent hover:text-accent/80 transition-colors">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="py-16 px-6 border-b border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-[32px] font-medium text-text-primary mb-4">Get in Touch</h1>
          <p className="text-[16px] text-text-secondary max-w-2xl mx-auto">
            Have a question, feedback, or want to explore enterprise options? We'd love to hear from you.
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {contactMethods.map((method) => (
              <a
                key={method.title}
                href={method.href}
                className="bg-bg-surface border border-border-subtle rounded-xl p-6 hover:border-accent/50 transition-colors group"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                  <method.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-[15px] font-medium text-text-primary mb-1">{method.title}</h3>
                <p className="text-[13px] text-text-muted mb-3">{method.description}</p>
                <span className="text-[13px] text-accent">{method.contact}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Office */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-5 gap-12">
            {/* Form */}
            <div className="lg:col-span-3">
              <h2 className="text-[20px] font-medium text-text-primary mb-6">Send us a message</h2>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-[13px] text-text-secondary mb-2">Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 bg-bg-surface border border-border-default rounded-lg text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] text-text-secondary mb-2">Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 bg-bg-surface border border-border-default rounded-lg text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[13px] text-text-secondary mb-2">Subject</label>
                  <select
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full px-4 py-3 bg-bg-surface border border-border-default rounded-lg text-[14px] text-text-primary focus:outline-none focus:border-accent transition-colors"
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="support">Technical Support</option>
                    <option value="sales">Sales & Enterprise</option>
                    <option value="partnership">Partnership</option>
                    <option value="feedback">Product Feedback</option>
                    <option value="press">Press & Media</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] text-text-secondary mb-2">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    className="w-full px-4 py-3 bg-bg-surface border border-border-default rounded-lg text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors resize-none"
                    placeholder="How can we help you?"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending || sent}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-bg-base rounded-lg text-[14px] font-medium hover:bg-accent/90 transition-colors disabled:opacity-50"
                >
                  {sending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-bg-base/30 border-t-bg-base rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : sent ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      Sent!
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Send Message
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-2 space-y-8">
              {/* Office */}
              <div>
                <h2 className="text-[20px] font-medium text-text-primary mb-6">Our Office</h2>
                <div className="bg-bg-surface border border-border-subtle rounded-xl p-5">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-accent mt-0.5" />
                    <div>
                      <h3 className="text-[15px] font-medium text-text-primary">Casablanca</h3>
                      <p className="text-[13px] text-text-secondary">Boulevard Moulay Youssef</p>
                      <p className="text-[13px] text-text-secondary">Casablanca, 20250</p>
                      <p className="text-[13px] text-text-muted">Morocco</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social */}
              <div>
                <h2 className="text-[20px] font-medium text-text-primary mb-4">Follow Us</h2>
                <div className="flex items-center gap-3">
                  <a href="https://twitter.com/researchos" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-bg-surface border border-border-subtle flex items-center justify-center text-text-muted hover:text-accent hover:border-accent/50 transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                  <a href="https://linkedin.com/company/researchos" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-lg bg-bg-surface border border-border-subtle flex items-center justify-center text-text-muted hover:text-accent hover:border-accent/50 transition-colors">
                    <Linkedin className="w-5 h-5" />
                  </a>
                </div>
              </div>

              {/* Response Time */}
              <div className="bg-accent/5 border border-accent/20 rounded-xl p-5">
                <h3 className="text-[14px] font-medium text-accent mb-2">Response Time</h3>
                <p className="text-[13px] text-text-secondary">
                  We typically respond within 24 hours during business days. For urgent issues, please email support directly.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ CTA */}
      <section className="py-12 px-6 border-t border-border-subtle bg-bg-surface/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-[20px] font-medium text-text-primary mb-3">Looking for answers?</h2>
          <p className="text-[15px] text-text-secondary mb-6">
            Check our documentation and guides for quick answers to common questions.
          </p>
          <Link to="/docs" className="inline-flex items-center gap-2 px-5 py-2.5 border border-border-default text-text-primary rounded-lg text-[14px] font-medium hover:bg-bg-overlay transition-colors">
            Browse Documentation
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border-subtle py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between text-[12px] text-text-muted">
          <span>© {new Date().getFullYear()} ResearchOS. All rights reserved.</span>
          <Link to="/" className="hover:text-text-primary transition-colors">← Back to Home</Link>
        </div>
      </footer>
    </div>
  );
}
