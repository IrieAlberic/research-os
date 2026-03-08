
-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT,
  institution TEXT,
  default_domain TEXT DEFAULT 'Computer Science',
  preferred_language TEXT DEFAULT 'English',
  default_journal_style TEXT DEFAULT 'IEEE',
  default_citation_format TEXT DEFAULT 'APA',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users access own profile" ON public.profiles FOR ALL USING (auth.uid() = user_id);

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Projects table
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  research_question TEXT,
  domain TEXT,
  status TEXT DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users access own projects" ON public.projects FOR ALL USING (auth.uid() = user_id);

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Papers table
CREATE TABLE public.papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  authors TEXT[],
  year INT,
  venue TEXT,
  abstract TEXT,
  relevance_score INT,
  tags TEXT[],
  url TEXT,
  citations INT,
  relevance_reason TEXT,
  key_contributions TEXT[],
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users access own papers" ON public.papers FOR ALL USING (auth.uid() = user_id);

-- Agent results table
CREATE TABLE public.agent_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  agent_type TEXT NOT NULL,
  input_params JSONB,
  output_data JSONB,
  duration_seconds INT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.agent_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users access own results" ON public.agent_results FOR ALL USING (auth.uid() = user_id);

-- Submissions table
CREATE TABLE public.submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  journal_name TEXT,
  submitted_at DATE,
  deadline DATE,
  status TEXT DEFAULT 'in_preparation',
  notes TEXT,
  impact_factor NUMERIC,
  reviewer_comments TEXT,
  paper_context TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users access own submissions" ON public.submissions FOR ALL USING (auth.uid() = user_id);
