import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { LayoutDashboard, BookOpen, Bot, Settings, LogOut, Menu, X, BarChart2, Building2, MessageSquare } from "lucide-react";
import { CommandPalette } from "@/components/CommandPalette";
import { SidebarUsageWidget } from "@/components/SidebarUsageWidget";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [isOrgMember, setIsOrgMember] = useState(false);
  const [isOrgAdmin, setIsOrgAdmin] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("org_members")
      .select("role")
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setIsOrgMember(true);
          setIsOrgAdmin(data.role === "admin");
        }
      });
  }, [user]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const navItems = [
    { label: t("nav.dashboard"), path: "/dashboard", icon: LayoutDashboard },
    { label: t("nav.chat"), path: "/chat", icon: MessageSquare },
    { label: t("nav.library"), path: "/library", icon: BookOpen },
    { label: t("nav.agents"), path: "/agents", icon: Bot },
    { label: t("nav.usage"), path: "/usage", icon: BarChart2 },
    ...(isOrgMember ? [{ label: t("nav.organization"), path: "/org", icon: Building2 }] : []),
    { label: t("nav.settings"), path: "/settings", icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === "/dashboard") return location.pathname === "/dashboard";
    if (path === "/chat") return location.pathname === "/chat" || location.pathname.includes("/chat");
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const initials = user?.email?.slice(0, 2).toUpperCase() || "U";
  const currentLang = i18n.language?.startsWith("ar") ? "ar" : i18n.language?.startsWith("fr") ? "fr" : "en";

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - desktop */}
      <aside className="hidden lg:flex flex-col w-[220px] border-r border-border-subtle bg-bg-surface fixed inset-y-0 left-0 z-30">
        <div className="h-12 flex items-center px-5">
          <Link to="/dashboard" className="text-body font-medium text-text-primary tracking-[-0.02em]">
            ResearchOS
          </Link>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-0.5">
          {navItems.map((item) => (
            <Link
              key={item.path + item.label}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-md text-body-sm transition-base ${
                isActive(item.path)
                  ? "text-text-primary bg-bg-overlay border-l-2 border-accent -ml-px"
                  : "text-text-muted hover:text-text-primary hover:bg-bg-overlay"
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Usage widget */}
        <div className="px-3 pb-1">
          <SidebarUsageWidget />
        </div>

        {/* Language switcher */}
        <div className="px-3 pb-2">
          <div className="flex bg-bg-overlay rounded-md p-0.5 gap-0.5">
            <button
              onClick={() => i18n.changeLanguage("en")}
              className={`flex-1 text-center py-1 rounded text-[11px] font-medium transition-fast ${currentLang === "en" ? "bg-bg-surface text-text-primary border border-border-subtle" : "text-text-muted hover:text-text-primary"}`}
            >
              EN
            </button>
            <button
              onClick={() => i18n.changeLanguage("fr")}
              className={`flex-1 text-center py-1 rounded text-[11px] font-medium transition-fast ${currentLang === "fr" ? "bg-bg-surface text-text-primary border border-border-subtle" : "text-text-muted hover:text-text-primary"}`}
            >
              FR
            </button>
            <button
              onClick={() => i18n.changeLanguage("ar")}
              className={`flex-1 text-center py-1 rounded text-[11px] font-medium transition-fast ${currentLang === "ar" ? "bg-bg-surface text-text-primary border border-border-subtle" : "text-text-muted hover:text-text-primary"}`}
            >
              AR
            </button>
          </div>
        </div>

        <div className="p-3 border-t border-border-subtle">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-7 h-7 rounded bg-bg-overlay border border-border-default flex items-center justify-center text-micro text-text-secondary font-medium">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-body-sm text-text-primary truncate">{user?.email}</p>
            </div>
            <button onClick={signOut} className="text-text-muted hover:text-text-primary transition-base">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 h-12 bg-bg-surface border-b border-border-subtle flex items-center justify-between px-4">
        <Link to="/dashboard" className="text-body font-medium text-text-primary">ResearchOS</Link>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-text-secondary">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-20 bg-bg-base/95 pt-12">
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path + item.label}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-md text-body ${
                  isActive(item.path) ? "text-text-primary bg-bg-overlay" : "text-text-muted"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            ))}
            <button onClick={signOut} className="flex items-center gap-3 px-4 py-3 text-body text-text-muted w-full">
              <LogOut className="w-5 h-5" />
              <span>Log out</span>
            </button>
          </nav>
        </div>
      )}

      {/* Main content */}
      <main className="flex-1 lg:ml-[220px] pt-12 lg:pt-0">
        {children}
      </main>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  );
}
