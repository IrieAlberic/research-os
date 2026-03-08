import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface Collaborator {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  email?: string;
  display_name?: string;
}

export function useCollaborators(projectId: string | undefined) {
  const { user } = useAuth();
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!projectId || !user) return;
    loadCollaborators();
  }, [projectId, user]);

  const loadCollaborators = async () => {
    if (!projectId) return;
    const { data } = await supabase
      .from("project_collaborators")
      .select("*")
      .eq("project_id", projectId);

    if (data) {
      // Fetch profiles for display names
      const userIds = data.map((c) => c.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", userIds);

      const profileMap = new Map(profiles?.map((p) => [p.user_id, p.display_name]) || []);

      const enriched = data.map((c) => ({
        ...c,
        display_name: profileMap.get(c.user_id) || undefined,
      }));

      setCollaborators(enriched);
      setIsOwner(data.some((c) => c.user_id === user?.id && c.role === "owner"));
    }
  };

  const inviteByEmail = useCallback(async (email: string, role: string = "collaborator") => {
    if (!projectId || !user) return { error: "Not ready" };

    // For now, we'll create a simple invite. In production, this would send an email.
    // We'll check if a user with that email exists and add them directly.
    // This is a simplified flow.
    return { error: null, message: "Invite functionality requires email integration" };
  }, [projectId, user]);

  const removeCollaborator = useCallback(async (collaboratorId: string) => {
    if (!projectId) return;
    await supabase
      .from("project_collaborators")
      .delete()
      .eq("id", collaboratorId);
    await loadCollaborators();
  }, [projectId]);

  const updateRole = useCallback(async (collaboratorId: string, newRole: string) => {
    await supabase
      .from("project_collaborators")
      .update({ role: newRole })
      .eq("id", collaboratorId);
    await loadCollaborators();
  }, []);

  return {
    collaborators,
    isOwner,
    inviteByEmail,
    removeCollaborator,
    updateRole,
    reload: loadCollaborators,
  };
}
