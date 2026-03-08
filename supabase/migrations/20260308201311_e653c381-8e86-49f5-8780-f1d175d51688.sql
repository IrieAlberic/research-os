
-- Organizations
CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  plan text DEFAULT 'academic',
  daily_token_quota bigint DEFAULT 500000,
  per_user_daily_quota bigint DEFAULT 50000,
  max_members int DEFAULT 50,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz DEFAULT now()
);

-- Organization memberships
CREATE TABLE public.org_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid REFERENCES public.organizations ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  role text DEFAULT 'member',
  custom_daily_quota bigint,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(org_id, user_id)
);

-- Individual user plans
CREATE TABLE public.user_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  plan text DEFAULT 'free',
  daily_token_quota bigint DEFAULT 20000,
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz DEFAULT now()
);

-- Usage logs
CREATE TABLE public.usage_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  org_id uuid REFERENCES public.organizations,
  project_id uuid REFERENCES public.projects,
  agent_type text NOT NULL,
  input_tokens int NOT NULL DEFAULT 0,
  output_tokens int NOT NULL DEFAULT 0,
  total_tokens int NOT NULL DEFAULT 0,
  estimated_cost_usd numeric(10,6) DEFAULT 0,
  duration_seconds numeric(5,2),
  status text DEFAULT 'success',
  error_type text,
  created_at timestamptz DEFAULT now()
);

-- Daily usage aggregates
CREATE TABLE public.daily_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  org_id uuid REFERENCES public.organizations,
  date date NOT NULL DEFAULT current_date,
  total_tokens bigint DEFAULT 0,
  total_cost_usd numeric(10,4) DEFAULT 0,
  agent_calls int DEFAULT 0,
  UNIQUE(user_id, date)
);

-- Org invites
CREATE TABLE public.org_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid REFERENCES public.organizations ON DELETE CASCADE NOT NULL,
  invited_by uuid NOT NULL,
  email text NOT NULL,
  token text UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(16), 'hex'),
  accepted_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_invites ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users see own usage" ON public.usage_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own usage" ON public.usage_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users see own daily usage" ON public.daily_usage FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users see own plan" ON public.user_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users update own plan" ON public.user_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users insert own plan" ON public.user_plans FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Org members see their org" ON public.organizations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.org_members WHERE org_id = organizations.id AND user_id = auth.uid())
);
CREATE POLICY "Org admins update org" ON public.organizations FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.org_members WHERE org_id = organizations.id AND user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Anyone can insert org" ON public.organizations FOR INSERT WITH CHECK (true);

CREATE POLICY "Org members see members" ON public.org_members FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.org_members m WHERE m.org_id = org_members.org_id AND m.user_id = auth.uid())
);
CREATE POLICY "Org admins manage members" ON public.org_members FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.org_members m WHERE m.org_id = org_members.org_id AND m.user_id = auth.uid() AND m.role = 'admin')
);
CREATE POLICY "Self insert member" ON public.org_members FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Org admins delete members" ON public.org_members FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.org_members m WHERE m.org_id = org_members.org_id AND m.user_id = auth.uid() AND m.role = 'admin')
);
CREATE POLICY "Org admins update members" ON public.org_members FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.org_members m WHERE m.org_id = org_members.org_id AND m.user_id = auth.uid() AND m.role = 'admin')
);

CREATE POLICY "Org admins see invites" ON public.org_invites FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.org_members WHERE org_id = org_invites.org_id AND user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Org admins manage invites" ON public.org_invites FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.org_members WHERE org_id = org_invites.org_id AND user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Org admins delete invites" ON public.org_invites FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.org_members WHERE org_id = org_invites.org_id AND user_id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Anyone can read invite by token" ON public.org_invites FOR SELECT USING (true);

-- Org admins see org usage
CREATE POLICY "Org admins see org usage" ON public.usage_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.org_members WHERE org_id = usage_logs.org_id AND user_id = auth.uid() AND role = 'admin')
);

-- Upsert daily usage function (security definer)
CREATE OR REPLACE FUNCTION public.upsert_daily_usage(
  p_user_id uuid, p_org_id uuid, p_tokens bigint, p_cost numeric
) RETURNS void AS $$
BEGIN
  INSERT INTO public.daily_usage (user_id, org_id, date, total_tokens, total_cost_usd, agent_calls)
  VALUES (p_user_id, p_org_id, current_date, p_tokens, p_cost, 1)
  ON CONFLICT (user_id, date) DO UPDATE
  SET total_tokens = daily_usage.total_tokens + p_tokens,
      total_cost_usd = daily_usage.total_cost_usd + p_cost,
      agent_calls = daily_usage.agent_calls + 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to get user quota
CREATE OR REPLACE FUNCTION public.get_user_quota(p_user_id uuid)
RETURNS TABLE(daily_quota bigint, used_today bigint, org_id uuid, org_name text, plan_name text) AS $$
BEGIN
  RETURN QUERY
  WITH membership AS (
    SELECT om.org_id, om.custom_daily_quota, o.per_user_daily_quota, o.name AS org_name, o.plan AS plan_name
    FROM public.org_members om
    JOIN public.organizations o ON o.id = om.org_id
    WHERE om.user_id = p_user_id
    LIMIT 1
  ),
  today_usage AS (
    SELECT COALESCE(du.total_tokens, 0) AS used
    FROM public.daily_usage du
    WHERE du.user_id = p_user_id AND du.date = current_date
  )
  SELECT
    COALESCE(m.custom_daily_quota, m.per_user_daily_quota, up.daily_token_quota, 20000)::bigint AS daily_quota,
    COALESCE(tu.used, 0)::bigint AS used_today,
    m.org_id,
    m.org_name,
    COALESCE(m.plan_name, up.plan, 'free') AS plan_name
  FROM (SELECT 1) AS dummy
  LEFT JOIN membership m ON true
  LEFT JOIN public.user_plans up ON up.user_id = p_user_id
  LEFT JOIN today_usage tu ON true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Auto-create user_plan on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_plan()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_plans (user_id, plan, daily_token_quota)
  VALUES (NEW.id, 'free', 20000)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_plan
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_plan();
