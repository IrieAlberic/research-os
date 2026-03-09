import { Link } from "react-router-dom";
import { CheckCircle, AlertTriangle, XCircle, Clock, Activity, Server, Database, Zap, Globe } from "lucide-react";

type ServiceStatus = "operational" | "degraded" | "outage";

interface Service {
  name: string;
  status: ServiceStatus;
  latency?: string;
  icon: React.ElementType;
}

const services: Service[] = [
  { name: "API Gateway", status: "operational", latency: "45ms", icon: Server },
  { name: "Agent Pipeline", status: "operational", latency: "120ms", icon: Zap },
  { name: "Database", status: "operational", latency: "12ms", icon: Database },
  { name: "Authentication", status: "operational", latency: "38ms", icon: Globe },
  { name: "File Storage", status: "operational", latency: "67ms", icon: Server },
  { name: "Webhooks", status: "operational", latency: "52ms", icon: Activity },
];

const incidents = [
  {
    date: "March 7, 2026",
    title: "Scheduled Maintenance Completed",
    status: "resolved",
    description: "Database optimization and infrastructure upgrades completed successfully. All services operating normally.",
  },
  {
    date: "March 3, 2026",
    title: "Elevated API Latency",
    status: "resolved",
    description: "Some users experienced higher than normal API response times. Root cause identified and mitigated.",
  },
  {
    date: "February 28, 2026",
    title: "Agent Pipeline Degradation",
    status: "resolved",
    description: "Intermittent failures in agent execution resolved. No data loss occurred.",
  },
];

const uptime = [
  { period: "Today", value: "100%" },
  { period: "Last 7 days", value: "99.98%" },
  { period: "Last 30 days", value: "99.95%" },
  { period: "Last 90 days", value: "99.92%" },
];

function StatusBadge({ status }: { status: ServiceStatus }) {
  const config = {
    operational: { icon: CheckCircle, text: "Operational", color: "text-green-500 bg-green-500/10" },
    degraded: { icon: AlertTriangle, text: "Degraded", color: "text-yellow-500 bg-yellow-500/10" },
    outage: { icon: XCircle, text: "Outage", color: "text-red-500 bg-red-500/10" },
  };
  
  const { icon: Icon, text, color } = config[status];
  
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-micro font-medium ${color}`}>
      <Icon className="w-3.5 h-3.5" />
      {text}
    </span>
  );
}

export default function Status() {
  const allOperational = services.every(s => s.status === "operational");
  
  return (
    <div className="min-h-screen bg-bg-base">
      {/* Header */}
      <header className="border-b border-border-subtle bg-bg-surface/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link to="/" className="text-body font-medium text-text-primary tracking-[-0.02em]">
            ResearchOS
          </Link>
          <nav className="flex items-center gap-6">
            <Link to="/docs" className="text-body-sm text-text-muted hover:text-text-primary transition-base">
              Documentation
            </Link>
            <Link to="/login" className="text-body-sm text-accent hover:text-accent/80 transition-base">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Overall Status */}
      <section className="py-16 px-6 border-b border-border-subtle">
        <div className="max-w-4xl mx-auto text-center">
          <div className={`inline-flex items-center gap-3 px-6 py-4 rounded-2xl mb-6 ${allOperational ? "bg-green-500/10" : "bg-yellow-500/10"}`}>
            {allOperational ? (
              <CheckCircle className="w-8 h-8 text-green-500" />
            ) : (
              <AlertTriangle className="w-8 h-8 text-yellow-500" />
            )}
            <span className={`text-heading font-medium ${allOperational ? "text-green-500" : "text-yellow-500"}`}>
              {allOperational ? "All Systems Operational" : "Some Systems Degraded"}
            </span>
          </div>
          <p className="text-body text-text-secondary">
            Last updated: {new Date().toLocaleString()}
          </p>
        </div>
      </section>

      {/* Uptime Stats */}
      <section className="py-12 px-6 border-b border-border-subtle">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {uptime.map((item) => (
              <div key={item.period} className="bg-bg-surface border border-border-subtle rounded-xl p-4 text-center">
                <p className="text-display font-medium text-text-primary">{item.value}</p>
                <p className="text-micro text-text-muted mt-1">{item.period}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-6">Services</h2>
          <div className="bg-bg-surface border border-border-subtle rounded-xl overflow-hidden divide-y divide-border-subtle">
            {services.map((service) => (
              <div key={service.name} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <service.icon className="w-5 h-5 text-text-muted" />
                  <span className="text-body text-text-primary">{service.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  {service.latency && (
                    <span className="text-micro text-text-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {service.latency}
                    </span>
                  )}
                  <StatusBadge status={service.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Incidents */}
      <section className="py-12 px-6 border-t border-border-subtle">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-heading font-medium text-text-primary mb-6">Recent Incidents</h2>
          <div className="space-y-4">
            {incidents.map((incident, idx) => (
              <div key={idx} className="bg-bg-surface border border-border-subtle rounded-xl p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-body font-medium text-text-primary">{incident.title}</h3>
                    <p className="text-micro text-text-muted">{incident.date}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-micro font-medium text-green-500 bg-green-500/10">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Resolved
                  </span>
                </div>
                <p className="text-body-sm text-text-secondary">{incident.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subscribe */}
      <section className="py-12 px-6 border-t border-border-subtle bg-bg-surface/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-heading font-medium text-text-primary mb-3">Stay Updated</h2>
          <p className="text-body text-text-secondary mb-6">
            Subscribe to receive status updates via email.
          </p>
          <div className="flex items-center justify-center gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="your@email.com"
              className="flex-1 px-4 py-2.5 bg-bg-base border border-border-default rounded-lg text-body text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-base"
            />
            <button className="px-5 py-2.5 bg-accent text-bg-base rounded-lg text-body-sm font-medium hover:bg-accent/90 transition-base">
              Subscribe
            </button>
          </div>
        </div>
      </section>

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
