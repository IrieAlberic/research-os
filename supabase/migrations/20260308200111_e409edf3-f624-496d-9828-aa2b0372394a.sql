
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS pipeline_status text DEFAULT 'idle';
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS pipeline_current_agent text;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS pipeline_started_at timestamptz;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS pipeline_completed_at timestamptz;
ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS pipeline_error jsonb;

ALTER TABLE public.agent_results ADD COLUMN IF NOT EXISTS status text DEFAULT 'success';
ALTER TABLE public.agent_results ADD COLUMN IF NOT EXISTS error_type text;
ALTER TABLE public.agent_results ADD COLUMN IF NOT EXISTS error_message text;
ALTER TABLE public.agent_results ADD COLUMN IF NOT EXISTS retry_count int DEFAULT 0;
