-- Fix infinite recursion in RLS by removing self-referential policy on project_collaborators

-- Helper: check collaborator membership (bypasses RLS)
CREATE OR REPLACE FUNCTION public.is_project_collaborator(_user_id uuid, _project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.project_collaborators
    WHERE user_id = _user_id
      AND project_id = _project_id
  );
$$;

-- Helper: check if a user can access a conversation (bypasses RLS)
CREATE OR REPLACE FUNCTION public.can_access_conversation(_user_id uuid, _conversation_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.conversations c
    WHERE c.id = _conversation_id
      AND (
        c.user_id = _user_id
        OR (c.project_id IS NOT NULL AND public.is_project_collaborator(_user_id, c.project_id))
        OR (c.project_id IS NOT NULL AND EXISTS (
          SELECT 1 FROM public.projects p
          WHERE p.id = c.project_id AND p.user_id = _user_id
        ))
      )
  );
$$;

-- Replace problematic policies
DROP POLICY IF EXISTS "Collaborators see each other" ON public.project_collaborators;
DROP POLICY IF EXISTS "Project owner manages collaborators" ON public.project_collaborators;

DROP POLICY IF EXISTS "Users access own conversations" ON public.conversations;

DROP POLICY IF EXISTS "Users access conversation messages" ON public.messages;
DROP POLICY IF EXISTS "Users insert messages" ON public.messages;

-- project_collaborators policies (no self-reference)
CREATE POLICY "Collaborators can view project collaborators"
ON public.project_collaborators
FOR SELECT
TO authenticated
USING (
  public.is_project_collaborator(auth.uid(), project_id)
  OR EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_collaborators.project_id
      AND p.user_id = auth.uid()
  )
);

CREATE POLICY "Owners can add collaborators"
ON public.project_collaborators
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_collaborators.project_id
      AND p.user_id = auth.uid()
  )
);

CREATE POLICY "Owners can update collaborators"
ON public.project_collaborators
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_collaborators.project_id
      AND p.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_collaborators.project_id
      AND p.user_id = auth.uid()
  )
);

CREATE POLICY "Owners or self can remove collaborator"
ON public.project_collaborators
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_collaborators.project_id
      AND p.user_id = auth.uid()
  )
  OR user_id = auth.uid()
);

-- conversations policies
CREATE POLICY "Users can view accessible conversations"
ON public.conversations
FOR SELECT
TO authenticated
USING (
  user_id = auth.uid()
  OR (project_id IS NOT NULL AND public.is_project_collaborator(auth.uid(), project_id))
);

CREATE POLICY "Users can create their own conversations"
ON public.conversations
FOR INSERT
TO authenticated
WITH CHECK (
  user_id = auth.uid()
  AND (
    project_id IS NULL
    OR public.is_project_collaborator(auth.uid(), project_id)
    OR EXISTS (SELECT 1 FROM public.projects p WHERE p.id = conversations.project_id AND p.user_id = auth.uid())
  )
);

CREATE POLICY "Users can update their conversations"
ON public.conversations
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their conversations"
ON public.conversations
FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- messages policies
CREATE POLICY "Users can view messages in accessible conversations"
ON public.messages
FOR SELECT
TO authenticated
USING (public.can_access_conversation(auth.uid(), conversation_id));

CREATE POLICY "Users can insert messages in accessible conversations"
ON public.messages
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() IS NOT NULL
  AND public.can_access_conversation(auth.uid(), conversation_id)
);
