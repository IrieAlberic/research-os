
-- Fix the overly permissive INSERT policy on organizations
DROP POLICY "Anyone can insert org" ON public.organizations;
CREATE POLICY "Authenticated users can insert org" ON public.organizations FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Fix the overly permissive SELECT on org_invites
DROP POLICY "Anyone can read invite by token" ON public.org_invites;
CREATE POLICY "Users can read invites by token" ON public.org_invites FOR SELECT USING (auth.uid() IS NOT NULL);
