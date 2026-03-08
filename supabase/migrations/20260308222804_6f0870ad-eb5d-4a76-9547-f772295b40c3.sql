
-- Fix infinite recursion on org_members by creating a security definer helper
CREATE OR REPLACE FUNCTION public.is_org_member(_user_id uuid, _org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.org_members
    WHERE user_id = _user_id AND org_id = _org_id
  )
$$;

CREATE OR REPLACE FUNCTION public.is_org_admin(_user_id uuid, _org_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.org_members
    WHERE user_id = _user_id AND org_id = _org_id AND role = 'admin'
  )
$$;

-- Drop existing recursive policies on org_members
DROP POLICY IF EXISTS "Org members see members" ON public.org_members;
DROP POLICY IF EXISTS "Org admins manage members" ON public.org_members;
DROP POLICY IF EXISTS "Org admins update members" ON public.org_members;
DROP POLICY IF EXISTS "Org admins delete members" ON public.org_members;

-- Recreate with security definer functions
CREATE POLICY "Org members see members" ON public.org_members
  FOR SELECT TO authenticated
  USING (public.is_org_member(auth.uid(), org_id));

CREATE POLICY "Org admins manage members" ON public.org_members
  FOR INSERT TO authenticated
  WITH CHECK (public.is_org_admin(auth.uid(), org_id));

CREATE POLICY "Org admins update members" ON public.org_members
  FOR UPDATE TO authenticated
  USING (public.is_org_admin(auth.uid(), org_id));

CREATE POLICY "Org admins delete members" ON public.org_members
  FOR DELETE TO authenticated
  USING (public.is_org_admin(auth.uid(), org_id));

-- Also fix org_invites policies that reference org_members
DROP POLICY IF EXISTS "Org admins see invites" ON public.org_invites;
DROP POLICY IF EXISTS "Org admins manage invites" ON public.org_invites;
DROP POLICY IF EXISTS "Org admins delete invites" ON public.org_invites;

CREATE POLICY "Org admins see invites" ON public.org_invites
  FOR SELECT TO authenticated
  USING (public.is_org_admin(auth.uid(), org_id));

CREATE POLICY "Org admins manage invites" ON public.org_invites
  FOR INSERT TO authenticated
  WITH CHECK (public.is_org_admin(auth.uid(), org_id));

CREATE POLICY "Org admins delete invites" ON public.org_invites
  FOR DELETE TO authenticated
  USING (public.is_org_admin(auth.uid(), org_id));

-- Fix organizations policies that reference org_members
DROP POLICY IF EXISTS "Org members see their org" ON public.organizations;
DROP POLICY IF EXISTS "Org admins update org" ON public.organizations;

CREATE POLICY "Org members see their org" ON public.organizations
  FOR SELECT TO authenticated
  USING (public.is_org_member(auth.uid(), id));

CREATE POLICY "Org admins update org" ON public.organizations
  FOR UPDATE TO authenticated
  USING (public.is_org_admin(auth.uid(), id));

-- Fix usage_logs org admin policy
DROP POLICY IF EXISTS "Org admins see org usage" ON public.usage_logs;

CREATE POLICY "Org admins see org usage" ON public.usage_logs
  FOR SELECT TO authenticated
  USING (public.is_org_admin(auth.uid(), org_id));
