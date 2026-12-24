ALTER TABLE public.organizations
  ADD COLUMN IF NOT EXISTS owner_user_id uuid;

CREATE INDEX IF NOT EXISTS organizations_owner_user_id_idx
  ON public.organizations (owner_user_id);

DROP POLICY IF EXISTS "Authenticated users can insert org" ON public.organizations;
CREATE POLICY "Users can create organizations they own"
  ON public.organizations
  FOR INSERT
  TO authenticated
  WITH CHECK (owner_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can read invites by token" ON public.org_invites;
DROP POLICY IF EXISTS "Org admins see invites" ON public.org_invites;
CREATE POLICY "Admins and invitees can read relevant invites"
  ON public.org_invites
  FOR SELECT
  TO authenticated
  USING (
    public.is_org_admin((select auth.uid()), org_id)
    OR lower(email) = lower(coalesce((select auth.jwt() ->> 'email'), ''))
  );