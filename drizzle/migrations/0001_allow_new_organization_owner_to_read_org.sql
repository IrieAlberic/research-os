DROP POLICY IF EXISTS "Org members see their org" ON public.organizations;
CREATE POLICY "Org members and owners see their org"
  ON public.organizations
  FOR SELECT
  TO authenticated
  USING (
    public.is_org_member((select auth.uid()), id)
    OR owner_user_id = (select auth.uid())
  );