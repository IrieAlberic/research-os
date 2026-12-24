import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { User, Building2 } from "lucide-react";

type Step = "choice" | "join-org" | "create-org";

export default function OnboardingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("choice");
  const [orgCode, setOrgCode] = useState("");
  const [orgName, setOrgName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const chooseIndependent = async () => {
    if (!user) return;
    setLoading(true);
    // user_plans should already be created by trigger, but ensure it exists
    await supabase.from("user_plans").upsert({
      user_id: user.id,
      plan: "free",
      daily_token_quota: 20000,
    }, { onConflict: "user_id" });
    localStorage.setItem("onboarding-complete", "true");
    navigate("/dashboard", { replace: true });
  };

  const joinOrg = async () => {
    if (!user || !orgCode.trim()) return;
    setLoading(true);
    setError(null);

    // Find org by slug
    const { data: org } = await supabase
      .from("organizations")
      .select("id, name")
      .eq("slug", orgCode.trim().toUpperCase())
      .maybeSingle();

    if (!org) {
      setError("Organization not found. Check the code and try again.");
      setLoading(false);
      return;
    }

    // Join as member
    const { error: joinErr } = await supabase.from("org_members").insert({
      org_id: org.id,
      user_id: user.id,
      role: "member",
    });

    if (joinErr) {
      setError(joinErr.message.includes("duplicate") ? "You're already a member of this organization." : joinErr.message);
      setLoading(false);
      return;
    }

    toast({ title: `Joined ${org.name}`, description: "Welcome to your organization!" });
    localStorage.setItem("onboarding-complete", "true");
    navigate("/dashboard", { replace: true });
  };

  const createOrg = async () => {
    if (!user || !orgName.trim()) return;
    setLoading(true);
    setError(null);

    const slug = Math.random().toString(36).substring(2, 10).toUpperCase();

    const { data: org, error: createErr } = await supabase
      .from("organizations")
      .insert({
        name: orgName.trim(),
        slug,
        owner_user_id: user.id,
      })
      .select()
      .single();

    if (createErr) {
      setError(createErr.message);
      setLoading(false);
      return;
    }

    // Add self as admin
    await supabase.from("org_members").insert({
      org_id: org.id,
      user_id: user.id,
      role: "admin",
    });

    toast({ title: "Organization created", description: `Code: ${slug}. Share it with your team.` });
    localStorage.setItem("onboarding-complete", "true");
    navigate("/dashboard", { replace: true });
  };

  const inputClass = "w-full h-11 px-4 bg-bg-surface border border-border-default rounded-md text-body text-text-primary focus:border-accent focus:outline-none transition-base";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <h1 className="text-h2 font-medium text-text-primary mb-2">Welcome to ResearchOS</h1>
          <p className="text-body text-text-secondary">Let's set up your workspace</p>
        </div>

        {step === "choice" && (
          <div className="space-y-4">
            <p className="text-body-sm text-text-secondary text-center mb-6">How will you use ResearchOS?</p>
            <button
              onClick={chooseIndependent}
              disabled={loading}
              className="w-full flex items-center gap-4 p-5 bg-bg-elevated border border-border-subtle rounded-lg hover:border-accent transition-base text-left group"
            >
              <div className="w-12 h-12 rounded-lg bg-bg-overlay flex items-center justify-center group-hover:bg-accent/10 transition-base">
                <User className="w-6 h-6 text-text-secondary group-hover:text-accent transition-base" />
              </div>
              <div>
                <p className="text-body font-medium text-text-primary">I'm an independent researcher</p>
                <p className="text-body-sm text-text-muted">Free plan, 20,000 tokens/day</p>
              </div>
            </button>
            <button
              onClick={() => setStep("join-org")}
              className="w-full flex items-center gap-4 p-5 bg-bg-elevated border border-border-subtle rounded-lg hover:border-accent transition-base text-left group"
            >
              <div className="w-12 h-12 rounded-lg bg-bg-overlay flex items-center justify-center group-hover:bg-accent/10 transition-base">
                <Building2 className="w-6 h-6 text-text-secondary group-hover:text-accent transition-base" />
              </div>
              <div>
                <p className="text-body font-medium text-text-primary">I'm part of an institution</p>
                <p className="text-body-sm text-text-muted">Join or create your organization</p>
              </div>
            </button>
          </div>
        )}

        {step === "join-org" && (
          <div className="space-y-6">
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Enter your organization code</label>
              <input
                value={orgCode}
                onChange={(e) => setOrgCode(e.target.value)}
                placeholder="e.g. AB12CD34"
                className={inputClass}
              />
            </div>
            {error && <p className="text-body-sm text-danger">{error}</p>}
            <button
              onClick={joinOrg}
              disabled={loading || !orgCode.trim()}
              className="w-full h-11 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
            >
              {loading ? "Joining..." : "Join Organization"}
            </button>

            <div className="relative flex items-center justify-center py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border-subtle" /></div>
              <span className="relative bg-background px-4 text-micro text-text-muted">or</span>
            </div>

            <button
              onClick={() => { setStep("create-org"); setError(null); }}
              className="w-full h-11 border border-border-default text-text-secondary rounded-md text-body-sm font-medium hover:bg-bg-overlay transition-base"
            >
              Create a new organization
            </button>

            <button onClick={() => setStep("choice")} className="text-body-sm text-text-muted hover:text-text-primary transition-base w-full text-center">
              ← Back
            </button>
          </div>
        )}

        {step === "create-org" && (
          <div className="space-y-6">
            <div>
              <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Organization name</label>
              <input
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="e.g. École Centrale Casablanca"
                className={inputClass}
              />
            </div>
            {error && <p className="text-body-sm text-danger">{error}</p>}
            <button
              onClick={createOrg}
              disabled={loading || !orgName.trim()}
              className="w-full h-11 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
            >
              {loading ? "Creating..." : "Create Organization"}
            </button>
            <button onClick={() => { setStep("join-org"); setError(null); }} className="text-body-sm text-text-muted hover:text-text-primary transition-base w-full text-center">
              ← Back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
