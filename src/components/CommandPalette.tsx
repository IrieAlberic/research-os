import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  FolderOpen, BookOpen, Bot, Settings, Plus, Upload, Search as SearchIcon,
  LayoutDashboard
} from "lucide-react";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ProjectItem {
  id: string;
  name: string;
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (open && user) {
      supabase
        .from("projects")
        .select("id, name")
        .order("updated_at", { ascending: false })
        .limit(5)
        .then(({ data }) => {
          if (data) setProjects(data);
        });
    }
    if (open) {
      setQuery("");
      setSelectedIndex(0);
    }
  }, [open, user]);

  const actions = [
    { label: "Dashboard", icon: LayoutDashboard, action: () => navigate("/dashboard") },
    { label: "New project", icon: Plus, action: () => navigate("/dashboard?new=1") },
    { label: "Library", icon: BookOpen, action: () => navigate("/library") },
    { label: "Agents", icon: Bot, action: () => navigate("/agents") },
    { label: "Settings", icon: Settings, action: () => navigate("/settings") },
  ];

  const projectActions = projects.map((p) => ({
    label: p.name,
    icon: FolderOpen,
    action: () => navigate(`/project/${p.id}`),
  }));

  const allItems = [...projectActions, ...actions].filter((item) =>
    item.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, allItems.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && allItems[selectedIndex]) {
      allItems[selectedIndex].action();
      onOpenChange(false);
    } else if (e.key === "Escape") {
      onOpenChange(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]" onClick={() => onOpenChange(false)}>
      <div className="fixed inset-0 bg-bg-base/80" />
      <div
        className="relative w-full max-w-[560px] bg-bg-elevated border border-border-strong rounded-lg shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 border-b border-border-subtle">
          <SearchIcon className="w-4 h-4 text-text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search projects, actions..."
            className="flex-1 h-12 bg-transparent text-body text-text-primary placeholder:text-text-muted outline-none"
          />
          <kbd className="text-micro text-text-muted bg-bg-overlay px-2 py-0.5 rounded border border-border-subtle">
            esc
          </kbd>
        </div>

        <div className="max-h-[320px] overflow-y-auto p-2">
          {projects.length > 0 && !query && (
            <div className="mb-1">
              <p className="text-micro uppercase tracking-label text-text-muted px-2 py-1.5">Recent projects</p>
            </div>
          )}
          {allItems.map((item, i) => (
            <button
              key={item.label + i}
              onClick={() => {
                item.action();
                onOpenChange(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded text-body-sm transition-fast ${
                i === selectedIndex
                  ? "bg-bg-overlay text-text-primary"
                  : "text-text-secondary hover:bg-bg-overlay hover:text-text-primary"
              }`}
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          ))}
          {allItems.length === 0 && (
            <p className="text-body-sm text-text-muted text-center py-8">No results found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
