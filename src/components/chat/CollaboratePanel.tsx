import { useState } from "react";
import { X, UserPlus, Crown, Eye, Users, Trash2 } from "lucide-react";
import { useCollaborators } from "@/hooks/useCollaborators";
import type { PresenceUser } from "@/hooks/usePresence";

interface CollaboratePanelProps {
  projectId: string;
  isOpen: boolean;
  onClose: () => void;
  onlineUsers: PresenceUser[];
}

const ROLE_ICONS: Record<string, any> = {
  owner: Crown,
  collaborator: Users,
  viewer: Eye,
};

const ROLE_COLORS: Record<string, string> = {
  owner: "text-warning bg-warning/10",
  collaborator: "text-accent bg-accent-muted",
  viewer: "text-text-muted bg-bg-overlay",
};

function getInitials(name?: string, userId?: string) {
  if (name) return name.slice(0, 2).toUpperCase();
  return (userId || "U").slice(0, 2).toUpperCase();
}

function hashColor(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 50%, 40%)`;
}

export function CollaboratePanel({ projectId, isOpen, onClose, onlineUsers }: CollaboratePanelProps) {
  const { collaborators, isOwner, removeCollaborator } = useCollaborators(projectId);
  const [inviteEmail, setInviteEmail] = useState("");

  if (!isOpen) return null;

  const onlineSet = new Set(onlineUsers.map((u) => u.user_id));

  return (
    <div className="fixed right-0 top-0 bottom-0 w-[380px] max-w-full bg-bg-surface border-l border-border-default z-50 flex flex-col">
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-4 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-text-muted" />
          <span className="text-body-sm font-medium text-text-primary">Collaborators</span>
        </div>
        <button onClick={onClose} className="text-text-muted hover:text-text-primary transition-fast">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Invite */}
        {isOwner && (
          <div>
            <label className="text-micro uppercase tracking-label text-text-muted block mb-2">Invite collaborator</label>
            <div className="flex gap-2">
              <input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="Email address"
                className="flex-1 h-9 px-3 bg-bg-elevated border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-muted focus:border-accent focus:outline-none transition-fast"
              />
              <button
                disabled={!inviteEmail.trim()}
                className="h-9 px-3 bg-accent text-text-inverse rounded-md text-body-sm font-medium hover:bg-accent-hover transition-fast disabled:opacity-50"
              >
                Invite
              </button>
            </div>
            <p className="text-micro text-text-muted mt-1.5">Invite will be sent via email</p>
          </div>
        )}

        {/* Members */}
        <div>
          <label className="text-micro uppercase tracking-label text-text-muted block mb-3">
            Members ({collaborators.length})
          </label>
          <div className="space-y-1">
            {collaborators.map((c) => {
              const isOnline = onlineSet.has(c.user_id);
              const RoleIcon = ROLE_ICONS[c.role] || Users;
              return (
                <div key={c.id} className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-bg-overlay transition-fast">
                  <div className="relative">
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-micro font-medium text-text-primary"
                      style={{ backgroundColor: hashColor(c.user_id) }}
                    >
                      {getInitials(c.display_name, c.user_id)}
                    </div>
                    {isOnline && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-success border-2 border-bg-surface" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-body-sm text-text-primary truncate">
                      {c.display_name || c.user_id.slice(0, 8)}
                    </p>
                    <span className={`inline-flex items-center gap-1 text-micro px-1.5 py-0.5 rounded ${ROLE_COLORS[c.role] || ROLE_COLORS.viewer}`}>
                      <RoleIcon className="w-2.5 h-2.5" />
                      {c.role}
                    </span>
                  </div>
                  {isOwner && c.role !== "owner" && (
                    <button
                      onClick={() => removeCollaborator(c.id)}
                      className="text-text-muted hover:text-danger transition-fast"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
