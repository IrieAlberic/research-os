import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("user_id", user.id).single().then(({ data }) => {
      if (data) setProfile(data);
    });
  }, [user]);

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
    setSaving(false);
    if (!error) {
      toast({ title: "Settings saved", description: "Your preferences have been updated." });
    }
  };

  const update = (field: string, value: string) => {
    setProfile((prev: any) => prev ? { ...prev, [field]: value } : prev);
  };

  if (!profile) return <AppShell><div className="p-10" /></AppShell>;

  const inputClass = "w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base";
  const labelClass = "text-micro uppercase tracking-label text-text-muted block mb-2";
  const selectClass = "w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base";

  return (
    <AppShell>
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
