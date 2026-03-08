
-- Chat conversations
CREATE TABLE public.conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects ON DELETE CASCADE,
  user_id uuid NOT NULL,
  title text,
  is_global boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Chat messages
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES public.conversations ON DELETE CASCADE NOT NULL,
  user_id uuid,
  role text NOT NULL,
  agent_type text,
  content text NOT NULL,
  metadata jsonb,
  mentioned_agents text[],
  parent_message_id uuid REFERENCES public.messages,
  created_at timestamptz DEFAULT now()
);

-- Project collaborators
CREATE TABLE public.project_collaborators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text DEFAULT 'collaborator',
  invited_by uuid,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- Online presence
CREATE TABLE public.presence (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES public.projects ON DELETE CASCADE,
  user_id uuid NOT NULL,
  current_tab text,
  last_seen timestamptz DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- Enable RLS
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_collaborators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.presence ENABLE ROW LEVEL SECURITY;

-- Conversations: owner or collaborator can access
CREATE POLICY "Users access own conversations" ON public.conversations FOR ALL USING (
  user_id = auth.uid()
  OR (project_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.project_collaborators WHERE project_id = conversations.project_id AND user_id = auth.uid()
  ))
);

-- Messages: accessible if user can access the conversation
CREATE POLICY "Users access conversation messages" ON public.messages FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.conversations c
    WHERE c.id = messages.conversation_id
    AND (c.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.project_collaborators pc WHERE pc.project_id = c.project_id AND pc.user_id = auth.uid()
    ))
  )
);

CREATE POLICY "Users insert messages" ON public.messages FOR INSERT WITH CHECK (
  auth.uid() IS NOT NULL
);

-- Project collaborators
CREATE POLICY "Project owner manages collaborators" ON public.project_collaborators FOR ALL USING (
  EXISTS (SELECT 1 FROM public.projects WHERE id = project_collaborators.project_id AND user_id = auth.uid())
  OR user_id = auth.uid()
);

CREATE POLICY "Collaborators see each other" ON public.project_collaborators FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.project_collaborators pc WHERE pc.project_id = project_collaborators.project_id AND pc.user_id = auth.uid())
);

-- Presence
CREATE POLICY "Users manage own presence" ON public.presence FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Collaborators see presence" ON public.presence FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.project_collaborators WHERE project_id = presence.project_id AND user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.projects WHERE id = presence.project_id AND user_id = auth.uid())
);

-- Enable realtime for messages and presence
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.presence;
ALTER PUBLICATION supabase_realtime ADD TABLE public.agent_results;

-- Auto-add project owner as collaborator trigger
CREATE OR REPLACE FUNCTION public.auto_add_project_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.project_collaborators (project_id, user_id, role)
  VALUES (NEW.id, NEW.user_id, 'owner')
  ON CONFLICT (project_id, user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_project_created
  AFTER INSERT ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_add_project_owner();
