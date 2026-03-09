import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/hooks/use-toast";
import { useUsageTracking } from "@/hooks/useUsageTracking";
import type { QuotaInfo } from "@/hooks/useUsageTracking";
import { STRIPE_PLANS, type PlanKey } from "@/lib/stripePlans";
import { CreditCard, ExternalLink, Key, Copy, Check, RefreshCw, Trash2, Plus, Link2, Unlink, Download, Upload } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

interface ApiKeyInfo {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
}

interface IntegrationInfo {
  id: string;
  name: string;
  desc: string;
  connected: boolean;
  syncing: boolean;
}

export default function SettingsPage() {
  const { user, signOut, subscription, checkSubscription } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { checkQuota } = useUsageTracking();
  const [profile, setProfile] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);

  // API Keys state
  const [apiKeys, setApiKeys] = useState<ApiKeyInfo[]>([]);
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [creatingKey, setCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  // Integrations state
  const [integrations, setIntegrations] = useState<IntegrationInfo[]>([
    { id: "zotero", name: "Zotero", desc: "Import your Zotero library", connected: false, syncing: false },
    { id: "overleaf", name: "Overleaf", desc: "Export directly to Overleaf", connected: false, syncing: false },
    { id: "mendeley", name: "Mendeley", desc: "Import your Mendeley library", connected: false, syncing: false },
    { id: "google_scholar", name: "Google Scholar", desc: "Coming soon", connected: false, syncing: false },
  ]);

  // Pipeline defaults (stored in localStorage for now)
  const [pipelineDefaults, setPipelineDefaults] = useState(() => {
    const saved = localStorage.getItem("pipeline-defaults");
    return saved
      ? JSON.parse(saved)
      : {
          autoStartNext: true,
          pauseOnError: true,
          followActiveTab: false,
          reviewWindow: 2,
          defaultSynthesisMode: "Gap Analysis",
          defaultWriterSection: "Introduction",
        };
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setProfile(data);
    });
    checkQuota().then(setQuota);
  }, [user, checkQuota]);

  // Handle subscription success/cancel from redirect
  useEffect(() => {
    const status = searchParams.get("subscription");
    if (status === "canceled") {
      toast({ title: "Checkout canceled", description: "You can subscribe anytime." });
    }
  }, [searchParams, toast]);

  const handleCheckout = async (planKey: PlanKey) => {
    const plan = STRIPE_PLANS[planKey];
    if (!plan.priceId) return;

    setCheckingOut(planKey);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { priceId: plan.priceId },
      });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (e: any) {
      toast({ title: "Checkout error", description: e.message, variant: "destructive" });
    } finally {
      setCheckingOut(null);
    }
  };

  const handleManageSubscription = async () => {
    setOpeningPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal");
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch (e: any) {
      toast({ title: "Portal error", description: e.message, variant: "destructive" });
    } finally {
      setOpeningPortal(false);
    }
  };

  // ─── API Keys ───
  const loadApiKeys = async () => {
    setLoadingKeys(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-api-keys", {
        body: { action: "list" },
      });
      if (error) throw error;
      setApiKeys(data?.keys || []);
    } catch (e: any) {
      console.error("Failed to load API keys:", e);
    } finally {
      setLoadingKeys(false);
    }
  };

  useEffect(() => {
    if (user) loadApiKeys();
  }, [user]);

  const createApiKey = async () => {
    setCreatingKey(true);
    try {
      const { data, error } = await supabase.functions.invoke("manage-api-keys", {
        body: { action: "create", name: newKeyName || "Default API Key" },
      });
      if (error) throw error;
      setRevealedKey(data.fullKey);
      setNewKeyName("");
      toast({ title: "API key created", description: "Copy it now — it won't be shown again." });
      loadApiKeys();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setCreatingKey(false);
    }
  };

  const deleteApiKey = async (keyId: string) => {
    try {
      const { error } = await supabase.functions.invoke("manage-api-keys", {
        body: { action: "delete", keyId },
      });
      if (error) throw error;
      toast({ title: "API key revoked" });
      loadApiKeys();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const regenerateApiKey = async (keyId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("manage-api-keys", {
        body: { action: "regenerate", keyId },
      });
      if (error) throw error;
      setRevealedKey(data.fullKey);
      toast({ title: "API key regenerated", description: "Copy the new key — it won't be shown again." });
      loadApiKeys();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(true);
    toast({ title: "Copied to clipboard" });
    setTimeout(() => setCopiedKey(false), 2000);
  };

  // ─── Integrations ───
  const handleConnect = async (integrationId: string) => {
    if (integrationId === "google_scholar") return;
    try {
      const { data, error } = await supabase.functions.invoke("integrations", {
        body: { action: "connect", integration: integrationId },
      });
      if (error) throw error;
      setIntegrations(prev => prev.map(i => 
        i.id === integrationId ? { ...i, connected: true } : i
      ));
      toast({ title: `${data.message}`, description: data.instructions });
    } catch (e: any) {
      toast({ title: "Connection error", description: e.message, variant: "destructive" });
    }
  };

  const handleDisconnect = async (integrationId: string) => {
    try {
      const { error } = await supabase.functions.invoke("integrations", {
        body: { action: "disconnect", integration: integrationId },
      });
      if (error) throw error;
      setIntegrations(prev => prev.map(i => 
        i.id === integrationId ? { ...i, connected: false } : i
      ));
      toast({ title: "Integration disconnected" });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    }
  };

  const handleSync = async (integrationId: string) => {
    setIntegrations(prev => prev.map(i => 
      i.id === integrationId ? { ...i, syncing: true } : i
    ));
    try {
      const { data, error } = await supabase.functions.invoke("integrations", {
        body: { action: "sync", integration: integrationId },
      });
      if (error) throw error;
      toast({ title: "Sync complete", description: data.message });
    } catch (e: any) {
      toast({ title: "Sync error", description: e.message, variant: "destructive" });
    } finally {
      setIntegrations(prev => prev.map(i => 
        i.id === integrationId ? { ...i, syncing: false } : i
      ));
    }
  };

  const save = async () => {
    if (!profile || !user) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({
      display_name: profile.display_name,
      institution: profile.institution,
      default_domain: profile.default_domain,
      preferred_language: profile.preferred_language,
      default_journal_style: profile.default_journal_style,
      default_citation_format: profile.default_citation_format,
    }).eq("user_id", user.id);

    localStorage.setItem("pipeline-defaults", JSON.stringify(pipelineDefaults));

    setSaving(false);
    if (!error) {
      toast({ title: "Settings saved", description: "Your preferences have been updated." });
    }
  };

  const update = (field: string, value: string) => {
    setProfile((prev: any) => prev ? { ...prev, [field]: value } : prev);
  };

  const updatePipeline = (field: string, value: any) => {
    setPipelineDefaults((prev: any) => ({ ...prev, [field]: value }));
  };

  if (!profile) return <AppShell><div className="p-10" /></AppShell>;

  const inputClass = "w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base";
  const labelClass = "text-micro uppercase tracking-label text-text-muted block mb-2";
  const selectClass = "w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base";

  return (
    <AppShell>
      <SEOHead title="Settings — ResearchOS" noindex />
      <div className="p-6 lg:p-10 max-w-2xl">
        <h1 className="text-h3 font-medium text-text-primary mb-8">Settings</h1>

        {/* Account */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-4">Account</h2>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Email</label>
              <input value={user?.email || ""} disabled className={`${inputClass} opacity-50 cursor-not-allowed`} />
            </div>
            <div>
              <label className={labelClass}>Display name</label>
              <input
                value={profile.display_name || ""}
                onChange={(e) => update("display_name", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <hr className="border-border-subtle mb-10" />

        {/* Research preferences */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-1">Research preferences</h2>
          <p className="text-micro text-text-muted mb-6">These preferences are automatically applied to all agent calls.</p>
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Default research domain</label>
              <select value={profile.default_domain || ""} onChange={(e) => update("default_domain", e.target.value)} className={selectClass}>
                {["Computer Science", "Biomedical", "Engineering", "Physics", "Social Sciences", "Economics", "Mathematics", "Other"].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Institution name</label>
              <input
                value={profile.institution || ""}
                onChange={(e) => update("institution", e.target.value)}
                placeholder="e.g. Ecole Centrale Casablanca"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Preferred writing language</label>
              <div className="flex gap-2">
                {["English", "Français", "العربية"].map(lang => (
                  <button
                    key={lang}
                    onClick={() => update("preferred_language", lang)}
                    className={`px-4 py-2 rounded-md text-body-sm transition-base ${
                      profile.preferred_language === lang
                        ? "bg-accent text-text-inverse"
                        : "bg-bg-surface border border-border-default text-text-secondary hover:bg-bg-overlay"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Default target journal style</label>
              <select value={profile.default_journal_style || ""} onChange={(e) => update("default_journal_style", e.target.value)} className={selectClass}>
                {["IEEE", "ACM", "Nature", "Elsevier", "Springer", "NeurIPS", "ICML", "Other"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Default citation format</label>
              <select value={profile.default_citation_format || ""} onChange={(e) => update("default_citation_format", e.target.value)} className={selectClass}>
                {["APA", "IEEE", "Vancouver", "Chicago", "MLA"].map(f => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <hr className="border-border-subtle mb-10" />

        {/* Language */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-4">Interface language</h2>
          <div className="flex gap-2">
            {[
              { code: "en", label: "English" },
              { code: "fr", label: "Français" },
              { code: "ar", label: "العربية" },
            ].map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  const i18n = (window as any).__i18n;
                  if (i18n) i18n.changeLanguage(lang.code);
                  else import("@/i18n").then((m) => m.default.changeLanguage(lang.code));
                }}
                className="px-4 py-2 rounded-md text-body-sm transition-base bg-bg-surface border border-border-default text-text-secondary hover:bg-bg-overlay"
              >
                {lang.label}
              </button>
            ))}
          </div>
        </section>

        <hr className="border-border-subtle mb-10" />

        {/* Integrations */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-1">Integrations</h2>
          <p className="text-micro text-text-muted mb-6">Connect third-party tools to enhance your research workflow.</p>
          <div className="space-y-3">
            {integrations.map((integration) => (
              <div
                key={integration.id}
                className={`flex items-center justify-between rounded-lg p-4 transition-base ${
                  integration.connected
                    ? "bg-accent/5 border border-accent/20"
                    : "bg-bg-elevated border border-border-subtle"
                }`}
              >
                <div className="flex items-center gap-3">
                  {integration.connected ? (
                    <Link2 className="w-4 h-4 text-accent" />
                  ) : (
                    <Unlink className="w-4 h-4 text-text-muted" />
                  )}
                  <div>
                    <p className="text-body-sm font-medium text-text-primary">{integration.name}</p>
                    <p className="text-micro text-text-muted">{integration.desc}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  {integration.connected && integration.id !== "overleaf" && (
                    <button
                      onClick={() => handleSync(integration.id)}
                      disabled={integration.syncing}
                      className="px-3 py-1.5 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Download className={`w-3.5 h-3.5 ${integration.syncing ? "animate-spin" : ""}`} />
                      {integration.syncing ? "Syncing..." : "Sync"}
                    </button>
                  )}
                  {integration.connected && integration.id === "overleaf" && (
                    <button
                      className="px-3 py-1.5 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base flex items-center gap-1.5"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Export
                    </button>
                  )}
                  <button
                    disabled={integration.id === "google_scholar"}
                    onClick={() => integration.connected ? handleDisconnect(integration.id) : handleConnect(integration.id)}
                    className={`px-4 py-2 rounded-md text-body-sm transition-base disabled:opacity-50 disabled:cursor-not-allowed ${
                      integration.connected
                        ? "border border-danger/30 text-danger hover:bg-danger/10"
                        : "border border-border-default text-text-secondary hover:bg-bg-overlay"
                    }`}
                  >
                    {integration.id === "google_scholar"
                      ? "Coming soon"
                      : integration.connected
                      ? "Disconnect"
                      : "Connect"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <hr className="border-border-subtle mb-10" />

        {/* API Access */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-1">API Access</h2>
          <p className="text-micro text-text-muted mb-6">
            Programmatic access to ResearchOS. Base URL:{" "}
            <code className="text-accent text-micro">
              {`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/api-gateway`}
            </code>
          </p>

          {/* Revealed key banner */}
          {revealedKey && (
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-4 mb-6">
              <p className="text-body-sm font-medium text-text-primary mb-2">⚠️ Copy your API key now — it won't be shown again</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-micro font-mono bg-bg-surface px-3 py-2 rounded border border-border-subtle text-text-primary break-all">
                  {revealedKey}
                </code>
                <button
                  onClick={() => copyToClipboard(revealedKey)}
                  className="px-3 py-2 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base flex items-center gap-1.5"
                >
                  {copiedKey ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copiedKey ? "Copied" : "Copy"}
                </button>
                <button
                  onClick={() => setRevealedKey(null)}
                  className="px-3 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* API key list */}
          <div className="space-y-3 mb-4">
            {loadingKeys && <p className="text-micro text-text-muted">Loading API keys...</p>}
            {!loadingKeys && apiKeys.length === 0 && (
              <p className="text-micro text-text-muted">No API keys yet. Create one to get started.</p>
            )}
            {apiKeys.map((key) => (
              <div key={key.id} className="bg-bg-elevated border border-border-subtle rounded-lg p-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-text-muted" />
                    <p className="text-body-sm font-medium text-text-primary">{key.name}</p>
                  </div>
                  <p className="text-micro font-mono text-text-muted mt-1">{key.key_prefix}</p>
                  <p className="text-micro text-text-muted mt-1">
                    Created: {new Date(key.created_at).toLocaleDateString()}
                    {key.last_used_at && ` · Last used: ${new Date(key.last_used_at).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => regenerateApiKey(key.id)}
                    className="px-3 py-1.5 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>
                  <button
                    onClick={() => deleteApiKey(key.id)}
                    className="px-3 py-1.5 border border-border-default text-danger rounded-md text-body-sm hover:bg-danger/10 transition-base flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Create new key */}
          <div className="flex gap-2 mb-4">
            <input
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder="Key name (e.g., Production, CI/CD)"
              className={inputClass + " max-w-xs"}
            />
            <button
              onClick={createApiKey}
              disabled={creatingKey}
              className="px-4 py-2 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base flex items-center gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {creatingKey ? "Creating..." : "Create API Key"}
            </button>
          </div>

          <a href="/api/docs" className="inline-flex items-center gap-2 text-body-sm text-accent hover:text-accent-hover transition-colors">
            View API documentation →
          </a>
        </section>

        <hr className="border-border-subtle mb-10" />

        {/* Pipeline defaults */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-1">Pipeline defaults</h2>
          <p className="text-micro text-text-muted mb-6">Control how the automated pipeline behaves across all projects.</p>
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-text-primary">Auto-start next agent</p>
                <p className="text-micro text-text-muted">Automatically run the next agent when the current one finishes.</p>
              </div>
              <button
                onClick={() => updatePipeline("autoStartNext", !pipelineDefaults.autoStartNext)}
                className={`w-10 h-5 rounded-full transition-base relative ${pipelineDefaults.autoStartNext ? "bg-accent" : "bg-bg-overlay border border-border-default"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-text-primary absolute top-0.5 transition-base ${pipelineDefaults.autoStartNext ? "left-5" : "left-0.5"}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-text-primary">Pause on error</p>
                <p className="text-micro text-text-muted">Pause the pipeline when an agent encounters an error.</p>
              </div>
              <button
                onClick={() => updatePipeline("pauseOnError", !pipelineDefaults.pauseOnError)}
                className={`w-10 h-5 rounded-full transition-base relative ${pipelineDefaults.pauseOnError ? "bg-accent" : "bg-bg-overlay border border-border-default"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-text-primary absolute top-0.5 transition-base ${pipelineDefaults.pauseOnError ? "left-5" : "left-0.5"}`} />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-text-primary">Follow active agent tab</p>
                <p className="text-micro text-text-muted">Automatically switch to the active agent's tab during pipeline runs.</p>
              </div>
              <button
                onClick={() => updatePipeline("followActiveTab", !pipelineDefaults.followActiveTab)}
                className={`w-10 h-5 rounded-full transition-base relative ${pipelineDefaults.followActiveTab ? "bg-accent" : "bg-bg-overlay border border-border-default"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-text-primary absolute top-0.5 transition-base ${pipelineDefaults.followActiveTab ? "left-5" : "left-0.5"}`} />
              </button>
            </div>

            <div>
              <label className={labelClass}>Human review window duration</label>
              <select value={pipelineDefaults.reviewWindow} onChange={(e) => updatePipeline("reviewWindow", parseInt(e.target.value))} className={selectClass}>
                {[{ v: 0, l: "None" }, { v: 2, l: "2 seconds" }, { v: 5, l: "5 seconds" }, { v: 10, l: "10 seconds" }].map(o => (
                  <option key={o.v} value={o.v}>{o.l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Default synthesis mode</label>
              <select value={pipelineDefaults.defaultSynthesisMode} onChange={(e) => updatePipeline("defaultSynthesisMode", e.target.value)} className={selectClass}>
                {["Gap Analysis", "Literature Review", "Methodology Comparison", "Chronological"].map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Default writer section</label>
              <select value={pipelineDefaults.defaultWriterSection} onChange={(e) => updatePipeline("defaultWriterSection", e.target.value)} className={selectClass}>
                {["Introduction", "Abstract", "Related Work", "Methodology", "Results & Discussion", "Conclusion"].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-body-sm text-text-primary">Run Nova automatically after Tra</p>
                <p className="text-micro text-text-muted">Automatically assemble the publication package when Tra completes.</p>
              </div>
              <button
                onClick={() => updatePipeline("autoRunNova", pipelineDefaults.autoRunNova !== false ? false : true)}
                className={`w-10 h-5 rounded-full transition-base relative ${pipelineDefaults.autoRunNova !== false ? "bg-accent" : "bg-bg-overlay border border-border-default"}`}
              >
                <div className={`w-4 h-4 rounded-full bg-text-primary absolute top-0.5 transition-base ${pipelineDefaults.autoRunNova !== false ? "left-5" : "left-0.5"}`} />
              </button>
            </div>
          </div>
        </section>

        <hr className="border-border-subtle mb-10" />

        {/* Usage & Billing */}
        <section className="mb-10">
          <h2 className="text-body-lg font-medium text-text-primary mb-1">Usage & Billing</h2>
          <p className="text-micro text-text-muted mb-6">Monitor your token consumption and manage your plan.</p>
          
          {/* Current Plan Card */}
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5 max-w-md mb-6">
            <div className="flex items-center gap-3 mb-3">
              <CreditCard className="w-5 h-5 text-accent" />
              <p className="text-micro uppercase tracking-label text-text-muted">Current plan</p>
            </div>
            <p className="text-h4 font-medium text-text-primary capitalize mb-1">
              {STRIPE_PLANS[subscription.plan]?.name || "Free"}
            </p>
            <p className="text-body-sm text-text-secondary">
              {STRIPE_PLANS[subscription.plan]?.dailyTokens 
                ? `${(STRIPE_PLANS[subscription.plan].dailyTokens! / 1000).toFixed(0)}K tokens / day`
                : "Custom token limit"}
            </p>
            {subscription.subscriptionEnd && (
              <p className="text-micro text-text-muted mt-2">
                Renews: {new Date(subscription.subscriptionEnd).toLocaleDateString()}
              </p>
            )}
            {quota?.orgName && (
              <p className="text-micro text-accent mt-1">Via {quota.orgName}</p>
            )}
          </div>

          {/* Subscription Actions */}
          <div className="flex flex-wrap gap-3 mb-8">
            <button onClick={() => navigate("/usage")} className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base">
              View usage details
            </button>
            {subscription.subscribed && (
              <button 
                onClick={handleManageSubscription} 
                disabled={openingPortal}
                className="px-4 py-2 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay transition-base flex items-center gap-2 disabled:opacity-50"
              >
                {openingPortal ? "Opening..." : <>Manage subscription <ExternalLink className="w-3.5 h-3.5" /></>}
              </button>
            )}
          </div>

          {/* Available Plans */}
          {!quota?.orgId && (
            <>
              <h3 className="text-body font-medium text-text-primary mb-4">
                {subscription.subscribed ? "Change plan" : "Upgrade your plan"}
              </h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(["starter", "pro", "academic", "professional"] as PlanKey[]).map((planKey) => {
                  const plan = STRIPE_PLANS[planKey];
                  const isCurrent = subscription.plan === planKey;
                  return (
                    <div
                      key={planKey}
                      className={`rounded-lg border p-4 transition-base ${
                        isCurrent 
                          ? "border-accent bg-accent/5" 
                          : "border-border-subtle bg-bg-elevated hover:border-border-default"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-body font-medium text-text-primary">{plan.name}</p>
                        {isCurrent && (
                          <span className="text-micro bg-accent text-text-inverse px-2 py-0.5 rounded">Current</span>
                        )}
                      </div>
                      <p className="text-h4 font-medium text-text-primary mb-1">
                        ${plan.price}<span className="text-body-sm text-text-muted font-normal">/mo</span>
                      </p>
                      <p className="text-micro text-text-muted mb-3">
                        {plan.dailyTokens ? `${(plan.dailyTokens / 1000).toFixed(0)}K tokens/day` : "Custom"}
                      </p>
                      <ul className="text-micro text-text-secondary space-y-1 mb-4">
                        {plan.features.slice(0, 3).map((f, i) => (
                          <li key={i}>• {f}</li>
                        ))}
                      </ul>
                      {!isCurrent && (
                        <button
                          onClick={() => handleCheckout(planKey)}
                          disabled={checkingOut === planKey}
                          className="w-full py-2 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
                        >
                          {checkingOut === planKey ? "Loading..." : "Subscribe"}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </section>

        <div className="flex gap-3">
          <button onClick={save} disabled={saving} className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50">
            {saving ? "Saving..." : "Save preferences"}
          </button>
          <button onClick={signOut} className="px-6 py-2.5 border border-border-default text-text-secondary rounded-md text-body-sm hover:bg-bg-overlay hover:text-text-primary transition-base">
            Log out
          </button>
        </div>
      </div>
    </AppShell>
  );
}
