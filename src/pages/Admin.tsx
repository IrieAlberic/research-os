import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { AppShell } from "@/components/AppShell";
import { TrendingUp, Users, DollarSign, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";

export default function Admin() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [stats, setStats] = useState({
    mau: 0,
    totalTokens: 0,
    mrr: 0,
    conversionRate: 0,
  });
  const [dailyUsers, setDailyUsers] = useState<any[]>([]);
  const [agentUsage, setAgentUsage] = useState<any[]>([]);
  const [topOrgs, setTopOrgs] = useState<any[]>([]);
  const [errors, setErrors] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    // Check if user is admin
    supabase
      .from("platform_admins")
      .select("*")
      .eq("user_id", user.id)
      .single()
      .then(({ data }) => {
        if (data) {
          setIsAdmin(true);
          loadAdminData();
        }
      });
  }, [user]);

  const loadAdminData = async () => {
    // Simulate admin data
    setStats({
      mau: 1247,
      totalTokens: 45200000,
      mrr: 18450,
      conversionRate: 12.4,
    });

    setDailyUsers([
      { date: "Mar 1", users: 890 },
      { date: "Mar 2", users: 920 },
      { date: "Mar 3", users: 1050 },
      { date: "Mar 4", users: 1100 },
      { date: "Mar 5", users: 1150 },
      { date: "Mar 6", users: 1200 },
      { date: "Mar 7", users: 1247 },
    ]);

    setAgentUsage([
      { name: "Alberic", count: 3450 },
      { name: "Irie", count: 2890 },
      { name: "Foster", count: 2340 },
      { name: "Bi", count: 3120 },
      { name: "Tra", count: 1890 },
      { name: "Nova", count: 1450 },
    ]);

    const { data: orgs } = await supabase
      .from("organizations")
      .select("name, daily_token_quota, max_members, plan")
      .limit(10);
    if (orgs) setTopOrgs(orgs);

    const { data: errData } = await supabase
      .from("agent_results")
      .select("agent_type, error_type, created_at")
      .eq("status", "error")
      .order("created_at", { ascending: false })
      .limit(20);
    if (errData) {
      const grouped = errData.reduce((acc: any, err) => {
        const key = `${err.error_type || "Unknown"}`;
        if (!acc[key]) acc[key] = { error_type: key, count: 0, first_seen: err.created_at, last_seen: err.created_at };
        acc[key].count++;
        if (new Date(err.created_at) > new Date(acc[key].last_seen)) acc[key].last_seen = err.created_at;
        return acc;
      }, {});
      setErrors(Object.values(grouped));
    }
  };

  if (!isAdmin) {
    return (
      <AppShell>
        <div className="p-10 text-center">
          <p className="text-body text-text-muted">Admin access required.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="p-6 lg:p-10 max-w-7xl">
        <h1 className="text-h2 font-medium text-text-primary mb-8">Platform Admin</h1>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-micro uppercase tracking-label text-text-muted">MAU</p>
              <Users className="w-4 h-4 text-text-muted" />
            </div>
            <p className="text-h3 font-medium text-text-primary">{stats.mau.toLocaleString()}</p>
            <p className="text-micro text-success mt-1">+8.2% vs last month</p>
          </div>

          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-micro uppercase tracking-label text-text-muted">Tokens (Month)</p>
              <TrendingUp className="w-4 h-4 text-text-muted" />
            </div>
            <p className="text-h3 font-medium text-text-primary">{(stats.totalTokens / 1000000).toFixed(1)}M</p>
            <p className="text-micro text-success mt-1">+12% vs last month</p>
          </div>

          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-micro uppercase tracking-label text-text-muted">MRR</p>
              <DollarSign className="w-4 h-4 text-text-muted" />
            </div>
            <p className="text-h3 font-medium text-text-primary">${stats.mrr.toLocaleString()}</p>
            <p className="text-micro text-success mt-1">+15.3% vs last month</p>
          </div>

          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-micro uppercase tracking-label text-text-muted">Free → Paid</p>
              <TrendingUp className="w-4 h-4 text-text-muted" />
            </div>
            <p className="text-h3 font-medium text-text-primary">{stats.conversionRate}%</p>
            <p className="text-micro text-text-muted mt-1">Conversion rate</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6">
            <h3 className="text-body font-medium text-text-primary mb-4">Daily Active Users (7 days)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={dailyUsers}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="hsl(var(--text-muted))" style={{ fontSize: "11px" }} />
                <YAxis stroke="hsl(var(--text-muted))" style={{ fontSize: "11px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--bg-elevated))",
                    border: "1px solid hsl(var(--border-subtle))",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="users" stroke="hsl(var(--accent))" fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-bg-elevated border border-border-subtle rounded-lg p-6">
            <h3 className="text-body font-medium text-text-primary mb-4">Agent Usage (This Month)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={agentUsage}>
                <XAxis dataKey="name" stroke="hsl(var(--text-muted))" style={{ fontSize: "11px" }} />
                <YAxis stroke="hsl(var(--text-muted))" style={{ fontSize: "11px" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--bg-elevated))",
                    border: "1px solid hsl(var(--border-subtle))",
                    borderRadius: "6px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="count" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Organizations */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg mb-8">
          <div className="p-6 border-b border-border-subtle">
            <h3 className="text-body font-medium text-text-primary">Top Organizations</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Name</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Members</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Quota</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Plan</th>
                </tr>
              </thead>
              <tbody>
                {topOrgs.map((org, i) => (
                  <tr key={i} className="border-b border-border-subtle last:border-0">
                    <td className="p-4 text-body-sm text-text-primary">{org.name}</td>
                    <td className="p-4 text-body-sm text-text-secondary">{org.max_members}</td>
                    <td className="p-4 text-body-sm text-text-secondary">{(org.daily_token_quota / 1000).toFixed(0)}K</td>
                    <td className="p-4">
                      <span className="text-micro px-2 py-0.5 rounded bg-accent/10 text-accent capitalize">{org.plan}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Error Monitoring */}
        <div className="bg-bg-elevated border border-border-subtle rounded-lg">
          <div className="p-6 border-b border-border-subtle flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning" />
            <h3 className="text-body font-medium text-text-primary">Error Monitoring</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Error Type</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Count</th>
                  <th className="text-left text-micro uppercase tracking-label text-text-muted font-medium p-4">Last Seen</th>
                </tr>
              </thead>
              <tbody>
                {errors.map((err, i) => (
                  <tr key={i} className="border-b border-border-subtle last:border-0">
                    <td className="p-4 text-body-sm text-text-primary font-mono">{err.error_type}</td>
                    <td className="p-4 text-body-sm text-danger">{err.count}</td>
                    <td className="p-4 text-body-sm text-text-muted">
                      {new Date(err.last_seen).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
