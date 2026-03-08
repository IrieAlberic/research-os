import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Trash2, Edit2, UserPlus } from "lucide-react";

export default function OrganizationPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [org, setOrg] = useState<any>(null);
  const [members, setMembers] = useState<any[]>([]);
  const [invites, setInvites] = useState<any[]>([]);
  const [inviteEmail, setInviteEmail] = useState("");
  const [editingMember, setEditingMember] = useState<string | null>(null);
  const [editQuotaValue, setEditQuotaValue] = useState("");
  const [dailyUsage, setDailyUsage] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orgSettings, setOrgSettings] = useState({ name: "", per_user_daily_quota: 0, daily_token_quota: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;

    // Get user's org membership
    supabase
      .from("org_members")
      .select("org_id, role, organizations(*)")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        const orgData = data.organizations as any;
        setOrg(orgData);
        setIsAdmin(data.role === "admin");
        setOrgSettings({
          name: orgData.name,
          per_user_daily_quota: orgData.per_user_daily_quota,
          daily_token_quota: orgData.daily_token_quota,
        });

        // Load members
        supabase
          .from("org_members")
          .select("*")
          .eq("org_id", orgData.id)
          .then(({ data: m }) => setMembers(m || []));

        // Load invites
        supabase
          .from("org_invites")
          .select("*")
          .eq("org_id", orgData.id)
          .is("accepted_at", null)
          .then(({ data: inv }) => setInvites(inv || []));

        // Load daily usage for all org members
        const today = new Date().toISOString().split("T")[0];
        supabase
          .from("daily_usage")
          .select("*")
          .eq("org_id", orgData.id)
          .eq("date", today)
          .then(({ data: du }) => setDailyUsage(du || []));
      });
  }, [user]);

  const sendInvite = async () => {
    if (!inviteEmail.trim() || !org) return;
    const { error } = await supabase.from("org_invites").insert({
      org_id: org.id,
      invited_by: user!.id,
      email: inviteEmail.trim(),
    });
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Invite sent", description: `Invitation sent to ${inviteEmail}` });
      setInviteEmail("");
      // Reload invites
      const { data } = await supabase.from("org_invites").select("*").eq("org_id", org.id).is("accepted_at", null);
      setInvites(data || []);
    }
  };

  const removeMember = async (memberId: string) => {
    await supabase.from("org_members").delete().eq("id", memberId);
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    toast({ title: "Member removed" });
  };

  const saveQuota = async (memberId: string) => {
    const val = editQuotaValue.trim() ? parseInt(editQuotaValue) : null;
    await supabase.from("org_members").update({ custom_daily_quota: val }).eq("id", memberId);
    setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, custom_daily_quota: val } : m)));
    setEditingMember(null);
    toast({ title: "Quota updated" });
  };

  const toggleRole = async (memberId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "member" : "admin";
    await supabase.from("org_members").update({ role: newRole }).eq("id", memberId);
    setMembers((prev) => prev.map((m) => (m.id === memberId ? { ...m, role: newRole } : m)));
  };

  const saveOrgSettings = async () => {
    if (!org) return;
    setSaving(true);
    await supabase.from("organizations").update({
      name: orgSettings.name,
      per_user_daily_quota: orgSettings.per_user_daily_quota,
      daily_token_quota: orgSettings.daily_token_quota,
    }).eq("id", org.id);
    setSaving(false);
    toast({ title: "Organization settings saved" });
  };

  const regenerateCode = async () => {
    if (!org) return;
    const newSlug = Math.random().toString(36).substring(2, 10).toUpperCase();
    await supabase.from("organizations").update({ slug: newSlug }).eq("id", org.id);
    setOrg((prev: any) => ({ ...prev, slug: newSlug }));
    toast({ title: "Organization code regenerated", description: newSlug });
  };

  const getMemberUsage = (userId: string) => {
    const entry = dailyUsage.find((d) => d.user_id === userId);
    return { tokens: Number(entry?.total_tokens || 0), calls: Number(entry?.agent_calls || 0) };
  };

  const formatTokens = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}K` : String(n));

  const inputClass = "w-full h-10 px-3 bg-bg-surface border border-border-default rounded-md text-body-sm text-text-primary focus:border-accent focus:outline-none transition-base";
  const labelClass = "text-micro uppercase tracking-label text-text-muted block mb-2";

  if (!org) {
    return (
      <AppShell>
        <div className="p-6 lg:p-10 max-w-4xl">
          <h1 className="text-h3 font-medium text-text-primary mb-4">Organization</h1>
          <p className="text-body-sm text-text-muted">You're not part of any organization yet.</p>
        </div>
      </AppShell>
    );
  }

  const orgTotalTokens = dailyUsage.reduce((s, d) => s + Number(d.total_tokens || 0), 0);

  return (
    <AppShell>
      <div className="p-6 lg:p-10 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-h3 font-medium text-text-primary">{org.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-micro uppercase tracking-label bg-accent/10 text-accent px-2 py-0.5 rounded capitalize">{org.plan} plan</span>
              <span className="text-body-sm text-text-muted">{members.length} / {org.max_members} members</span>
            </div>
          </div>
        </div>

        {/* Org usage overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <p className="text-micro uppercase tracking-label text-text-muted mb-2">Org tokens today</p>
            <p className="text-h3 font-medium text-text-primary">{formatTokens(orgTotalTokens)}</p>
            <div className="w-full h-1 bg-bg-overlay rounded-full mt-2 overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all"
                style={{ width: `${Math.min(100, (orgTotalTokens / org.daily_token_quota) * 100)}%` }}
              />
            </div>
            <p className="text-micro text-text-muted mt-1">/ {formatTokens(org.daily_token_quota)} org limit</p>
          </div>
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <p className="text-micro uppercase tracking-label text-text-muted mb-2">Per-user daily quota</p>
            <p className="text-h3 font-medium text-text-primary">{formatTokens(org.per_user_daily_quota)}</p>
          </div>
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <p className="text-micro uppercase tracking-label text-text-muted mb-2">Org code</p>
            <div className="flex items-center gap-2">
              <p className="text-body font-mono text-text-primary">{org.slug}</p>
              {isAdmin && (
                <button onClick={regenerateCode} className="text-text-muted hover:text-text-primary transition-base">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Members table */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg mb-8">
          <div className="p-5 border-b border-border-subtle">
            <p className="text-body font-medium text-text-primary">Members</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-body-sm">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="text-left px-5 py-3 font-medium">User</th>
                  <th className="text-left px-5 py-3 font-medium">Role</th>
                  <th className="text-left px-5 py-3 font-medium">Daily Quota</th>
                  <th className="text-left px-5 py-3 font-medium">Used Today</th>
                  <th className="text-left px-5 py-3 font-medium">% Used</th>
                  {isAdmin && <th className="text-left px-5 py-3 font-medium">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {members.map((m) => {
                  const usage = getMemberUsage(m.user_id);
                  const quota = m.custom_daily_quota || org.per_user_daily_quota;
                  const pct = Math.min(100, Math.round((usage.tokens / quota) * 100));
                  return (
                    <tr key={m.id} className="border-b border-border-subtle hover:bg-bg-overlay transition-base">
                      <td className="px-5 py-3 text-text-primary font-mono text-micro">{m.user_id.slice(0, 8)}...</td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => isAdmin && toggleRole(m.id, m.role)}
                          className={`text-micro px-2 py-0.5 rounded capitalize ${
                            m.role === "admin" ? "bg-accent/10 text-accent" : "bg-bg-overlay text-text-secondary"
                          } ${isAdmin ? "cursor-pointer hover:opacity-80" : "cursor-default"}`}
                        >
                          {m.role}
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        {editingMember === m.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              value={editQuotaValue}
                              onChange={(e) => setEditQuotaValue(e.target.value)}
                              placeholder={String(org.per_user_daily_quota)}
                              className="w-24 h-7 px-2 bg-bg-surface border border-border-default rounded text-micro"
                            />
                            <button onClick={() => saveQuota(m.id)} className="text-micro text-accent">Save</button>
                            <button onClick={() => setEditingMember(null)} className="text-micro text-text-muted">Cancel</button>
                          </div>
                        ) : (
                          <span className="text-text-secondary">
                            {m.custom_daily_quota ? formatTokens(m.custom_daily_quota) : (
                              <span className="text-text-muted">Default ({formatTokens(org.per_user_daily_quota)})</span>
                            )}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-text-primary font-mono">{formatTokens(usage.tokens)}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-bg-overlay rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pct >= 90 ? "bg-danger" : pct >= 70 ? "bg-warning" : "bg-accent"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-micro text-text-muted">{pct}%</span>
                        </div>
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => { setEditingMember(m.id); setEditQuotaValue(m.custom_daily_quota?.toString() || ""); }}
                              className="text-text-muted hover:text-text-primary transition-base"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {m.user_id !== user?.id && (
                              <button onClick={() => removeMember(m.id)} className="text-text-muted hover:text-danger transition-base">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invite members */}
        {isAdmin && (
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5 mb-8">
            <p className="text-body font-medium text-text-primary mb-4">Invite members</p>
            <div className="flex gap-3">
              <input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="colleague@university.edu"
                className={`flex-1 ${inputClass}`}
              />
              <button
                onClick={sendInvite}
                disabled={!inviteEmail.trim()}
                className="h-10 px-5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50 flex items-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                Send Invite
              </button>
            </div>

            {invites.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-micro text-text-muted">Pending invites</p>
                {invites.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between py-2 border-b border-border-subtle">
                    <span className="text-body-sm text-text-secondary">{inv.email}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-micro text-text-muted">{new Date(inv.created_at).toLocaleDateString()}</span>
                      <button
                        onClick={async () => {
                          await supabase.from("org_invites").delete().eq("id", inv.id);
                          setInvites((prev) => prev.filter((i) => i.id !== inv.id));
                        }}
                        className="text-micro text-text-muted hover:text-danger transition-base"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Org Settings */}
        {isAdmin && (
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-5">
            <p className="text-body font-medium text-text-primary mb-4">Organization settings</p>
            <div className="space-y-4 max-w-md">
              <div>
                <label className={labelClass}>Organization name</label>
                <input value={orgSettings.name} onChange={(e) => setOrgSettings((s) => ({ ...s, name: e.target.value }))} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Default per-user daily quota</label>
                <input
                  type="number"
                  value={orgSettings.per_user_daily_quota}
                  onChange={(e) => setOrgSettings((s) => ({ ...s, per_user_daily_quota: parseInt(e.target.value) || 0 }))}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Organization total daily quota</label>
                <input
                  type="number"
                  value={orgSettings.daily_token_quota}
                  onChange={(e) => setOrgSettings((s) => ({ ...s, daily_token_quota: parseInt(e.target.value) || 0 }))}
                  className={inputClass}
                />
              </div>
              <button
                onClick={saveOrgSettings}
                disabled={saving}
                className="px-6 py-2.5 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-base disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save settings"}
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
