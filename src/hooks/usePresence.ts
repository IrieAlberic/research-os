import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface PresenceUser {
  user_id: string;
  name: string;
  current_tab: string;
  online_at: string;
}

export function usePresence(projectId: string | undefined, currentTab: string) {
  const { user } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([]);
  const channelRef = useRef<any>(null);

  useEffect(() => {
    if (!projectId || !user) return;

    const channel = supabase.channel(`presence:${projectId}`, {
      config: { presence: { key: user.id } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const users: PresenceUser[] = [];
        for (const key of Object.keys(state)) {
          const presences = state[key] as any[];
          if (presences.length > 0) {
            users.push(presences[0] as PresenceUser);
          }
        }
        setOnlineUsers(users.filter((u) => u.user_id !== user.id));
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          await channel.track({
            user_id: user.id,
            name: user.email?.split("@")[0] || "User",
            current_tab: currentTab,
            online_at: new Date().toISOString(),
          });
        }
      });

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, user]);

  // Update tab when it changes
  useEffect(() => {
    if (!channelRef.current || !user) return;
    channelRef.current.track({
      user_id: user.id,
      name: user.email?.split("@")[0] || "User",
      current_tab: currentTab,
      online_at: new Date().toISOString(),
    });
  }, [currentTab, user]);

  return { onlineUsers };
}
