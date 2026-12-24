export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      agent_results: {
        Row: {
          agent_type: string
          created_at: string | null
          duration_seconds: number | null
          error_message: string | null
          error_type: string | null
          id: string
          input_params: Json | null
          output_data: Json | null
          project_id: string | null
          retry_count: number | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_type: string
          created_at?: string | null
          duration_seconds?: number | null
          error_message?: string | null
          error_type?: string | null
          id?: string
          input_params?: Json | null
          output_data?: Json | null
          project_id?: string | null
          retry_count?: number | null
          status?: string | null
          user_id: string
        }
        Update: {
          agent_type?: string
          created_at?: string | null
          duration_seconds?: number | null
          error_message?: string | null
          error_type?: string | null
          id?: string
          input_params?: Json | null
          output_data?: Json | null
          project_id?: string | null
          retry_count?: number | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_results_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      api_keys: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          org_id: string | null
          permissions: string[] | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          org_id?: string | null
          permissions?: string[] | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          org_id?: string | null
          permissions?: string[] | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "api_keys_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          created_at: string | null
          id: string
          is_global: boolean | null
          project_id: string | null
          title: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_global?: boolean | null
          project_id?: string | null
          title?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_global?: boolean | null
          project_id?: string | null
          title?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_usage: {
        Row: {
          agent_calls: number | null
          date: string
          id: string
          org_id: string | null
          total_cost_usd: number | null
          total_tokens: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_calls?: number | null
          date?: string
          id?: string
          org_id?: string | null
          total_cost_usd?: number | null
          total_tokens?: number | null
          user_id: string
        }
        Update: {
          agent_calls?: number | null
          date?: string
          id?: string
          org_id?: string | null
          total_cost_usd?: number | null
          total_tokens?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_usage_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      exports: {
        Row: {
          created_at: string | null
          filename: string
          format: string
          id: string
          project_id: string | null
          sections_included: string[] | null
          target_journal: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          filename: string
          format: string
          id?: string
          project_id?: string | null
          sections_included?: string[] | null
          target_journal?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          filename?: string
          format?: string
          id?: string
          project_id?: string | null
          sections_included?: string[] | null
          target_journal?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exports_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          agent_type: string | null
          content: string
          conversation_id: string
          created_at: string | null
          id: string
          mentioned_agents: string[] | null
          metadata: Json | null
          parent_message_id: string | null
          role: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          agent_type?: string | null
          content: string
          conversation_id: string
          created_at?: string | null
          id?: string
          mentioned_agents?: string[] | null
          metadata?: Json | null
          parent_message_id?: string | null
          role: string
          user_id?: string | null
        }
        Update: {
          agent_type?: string | null
          content?: string
          conversation_id?: string
          created_at?: string | null
          id?: string
          mentioned_agents?: string[] | null
          metadata?: Json | null
          parent_message_id?: string | null
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_parent_message_id_fkey"
            columns: ["parent_message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      org_agent_configs: {
        Row: {
          agent_type: string
          created_at: string | null
          default_citation_format: string | null
          default_journal: string | null
          default_language: string | null
          id: string
          org_id: string | null
          system_prompt_addition: string | null
        }
        ComputedFields: never
        Insert: {
          agent_type: string
          created_at?: string | null
          default_citation_format?: string | null
          default_journal?: string | null
          default_language?: string | null
          id?: string
          org_id?: string | null
          system_prompt_addition?: string | null
        }
        Update: {
          agent_type?: string
          created_at?: string | null
          default_citation_format?: string | null
          default_journal?: string | null
          default_language?: string | null
          id?: string
          org_id?: string | null
          system_prompt_addition?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_agent_configs_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_invites: {
        Row: {
          accepted_at: string | null
          created_at: string | null
          email: string
          id: string
          invited_by: string
          org_id: string
          token: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          created_at?: string | null
          email: string
          id?: string
          invited_by: string
          org_id: string
          token?: string
        }
        Update: {
          accepted_at?: string | null
          created_at?: string | null
          email?: string
          id?: string
          invited_by?: string
          org_id?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_invites_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_members: {
        Row: {
          custom_daily_quota: number | null
          id: string
          joined_at: string | null
          org_id: string
          role: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          custom_daily_quota?: number | null
          id?: string
          joined_at?: string | null
          org_id: string
          role?: string | null
          user_id: string
        }
        Update: {
          custom_daily_quota?: number | null
          id?: string
          joined_at?: string | null
          org_id?: string
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_members_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string | null
          daily_token_quota: number | null
          id: string
          max_members: number | null
          name: string
          owner_user_id: string | null
          per_user_daily_quota: number | null
          plan: string | null
          slug: string
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          daily_token_quota?: number | null
          id?: string
          max_members?: number | null
          name: string
          owner_user_id?: string | null
          per_user_daily_quota?: number | null
          plan?: string | null
          slug: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
        }
        Update: {
          created_at?: string | null
          daily_token_quota?: number | null
          id?: string
          max_members?: number | null
          name?: string
          owner_user_id?: string | null
          per_user_daily_quota?: number | null
          plan?: string | null
          slug?: string
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
        }
        Relationships: []
      }
      papers: {
        Row: {
          abstract: string | null
          authors: string[] | null
          citations: number | null
          created_at: string | null
          id: string
          key_contributions: string[] | null
          project_id: string | null
          relevance_reason: string | null
          relevance_score: number | null
          tags: string[] | null
          title: string
          url: string | null
          user_id: string
          venue: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          abstract?: string | null
          authors?: string[] | null
          citations?: number | null
          created_at?: string | null
          id?: string
          key_contributions?: string[] | null
          project_id?: string | null
          relevance_reason?: string | null
          relevance_score?: number | null
          tags?: string[] | null
          title: string
          url?: string | null
          user_id: string
          venue?: string | null
          year?: number | null
        }
        Update: {
          abstract?: string | null
          authors?: string[] | null
          citations?: number | null
          created_at?: string | null
          id?: string
          key_contributions?: string[] | null
          project_id?: string | null
          relevance_reason?: string | null
          relevance_score?: number | null
          tags?: string[] | null
          title?: string
          url?: string | null
          user_id?: string
          venue?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "papers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      presence: {
        Row: {
          current_tab: string | null
          id: string
          last_seen: string | null
          project_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          current_tab?: string | null
          id?: string
          last_seen?: string | null
          project_id?: string | null
          user_id: string
        }
        Update: {
          current_tab?: string | null
          id?: string
          last_seen?: string | null
          project_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "presence_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          default_citation_format: string | null
          default_domain: string | null
          default_journal_style: string | null
          display_name: string | null
          id: string
          institution: string | null
          preferred_language: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          default_citation_format?: string | null
          default_domain?: string | null
          default_journal_style?: string | null
          display_name?: string | null
          id?: string
          institution?: string | null
          preferred_language?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          default_citation_format?: string | null
          default_domain?: string | null
          default_journal_style?: string | null
          display_name?: string | null
          id?: string
          institution?: string | null
          preferred_language?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      project_collaborators: {
        Row: {
          id: string
          invited_by: string | null
          joined_at: string | null
          project_id: string | null
          role: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          invited_by?: string | null
          joined_at?: string | null
          project_id?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          id?: string
          invited_by?: string | null
          joined_at?: string | null
          project_id?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_collaborators_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          created_at: string | null
          description: string | null
          domain: string | null
          id: string
          name: string
          notes: string | null
          pipeline_completed_at: string | null
          pipeline_current_agent: string | null
          pipeline_error: Json | null
          pipeline_started_at: string | null
          pipeline_status: string | null
          research_question: string | null
          status: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          domain?: string | null
          id?: string
          name: string
          notes?: string | null
          pipeline_completed_at?: string | null
          pipeline_current_agent?: string | null
          pipeline_error?: Json | null
          pipeline_started_at?: string | null
          pipeline_status?: string | null
          research_question?: string | null
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          domain?: string | null
          id?: string
          name?: string
          notes?: string | null
          pipeline_completed_at?: string | null
          pipeline_current_agent?: string | null
          pipeline_error?: Json | null
          pipeline_started_at?: string | null
          pipeline_status?: string | null
          research_question?: string | null
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      section_versions: {
        Row: {
          content: string
          created_at: string | null
          id: string
          is_current: boolean | null
          project_id: string | null
          section_type: string
          target_journal: string | null
          user_id: string
          version_number: number
          word_count: number | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          is_current?: boolean | null
          project_id?: string | null
          section_type: string
          target_journal?: string | null
          user_id: string
          version_number: number
          word_count?: number | null
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          is_current?: boolean | null
          project_id?: string | null
          section_type?: string
          target_journal?: string | null
          user_id?: string
          version_number?: number
          word_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "section_versions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      submissions: {
        Row: {
          created_at: string | null
          deadline: string | null
          id: string
          impact_factor: number | null
          journal_name: string | null
          notes: string | null
          paper_context: string | null
          project_id: string | null
          reviewer_comments: string | null
          status: string | null
          submitted_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          deadline?: string | null
          id?: string
          impact_factor?: number | null
          journal_name?: string | null
          notes?: string | null
          paper_context?: string | null
          project_id?: string | null
          reviewer_comments?: string | null
          status?: string | null
          submitted_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          deadline?: string | null
          id?: string
          impact_factor?: number | null
          journal_name?: string | null
          notes?: string | null
          paper_context?: string | null
          project_id?: string | null
          reviewer_comments?: string | null
          status?: string | null
          submitted_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "submissions_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      trend_data: {
        Row: {
          domain: string | null
          gap_mentions: number | null
          id: string
          paper_count: number | null
          search_count: number | null
          topic: string
          updated_at: string | null
          week: string
        }
        ComputedFields: never
        Insert: {
          domain?: string | null
          gap_mentions?: number | null
          id?: string
          paper_count?: number | null
          search_count?: number | null
          topic: string
          updated_at?: string | null
          week: string
        }
        Update: {
          domain?: string | null
          gap_mentions?: number | null
          id?: string
          paper_count?: number | null
          search_count?: number | null
          topic?: string
          updated_at?: string | null
          week?: string
        }
        Relationships: []
      }
      uploaded_papers: {
        Row: {
          abstract: string | null
          authors: string[] | null
          created_at: string | null
          file_size_bytes: number | null
          filename: string
          full_text: string | null
          id: string
          manually_added: boolean | null
          page_count: number | null
          processing_error: string | null
          processing_status: string | null
          project_id: string | null
          storage_path: string
          tags: string[] | null
          title: string | null
          user_id: string
          year: number | null
        }
        ComputedFields: never
        Insert: {
          abstract?: string | null
          authors?: string[] | null
          created_at?: string | null
          file_size_bytes?: number | null
          filename: string
          full_text?: string | null
          id?: string
          manually_added?: boolean | null
          page_count?: number | null
          processing_error?: string | null
          processing_status?: string | null
          project_id?: string | null
          storage_path: string
          tags?: string[] | null
          title?: string | null
          user_id: string
          year?: number | null
        }
        Update: {
          abstract?: string | null
          authors?: string[] | null
          created_at?: string | null
          file_size_bytes?: number | null
          filename?: string
          full_text?: string | null
          id?: string
          manually_added?: boolean | null
          page_count?: number | null
          processing_error?: string | null
          processing_status?: string | null
          project_id?: string | null
          storage_path?: string
          tags?: string[] | null
          title?: string | null
          user_id?: string
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "uploaded_papers_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      usage_logs: {
        Row: {
          agent_type: string
          created_at: string | null
          duration_seconds: number | null
          error_type: string | null
          estimated_cost_usd: number | null
          id: string
          input_tokens: number
          org_id: string | null
          output_tokens: number
          project_id: string | null
          status: string | null
          total_tokens: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_type: string
          created_at?: string | null
          duration_seconds?: number | null
          error_type?: string | null
          estimated_cost_usd?: number | null
          id?: string
          input_tokens?: number
          org_id?: string | null
          output_tokens?: number
          project_id?: string | null
          status?: string | null
          total_tokens?: number
          user_id: string
        }
        Update: {
          agent_type?: string
          created_at?: string | null
          duration_seconds?: number | null
          error_type?: string | null
          estimated_cost_usd?: number | null
          id?: string
          input_tokens?: number
          org_id?: string | null
          output_tokens?: number
          project_id?: string | null
          status?: string | null
          total_tokens?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usage_logs_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usage_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      user_plans: {
        Row: {
          created_at: string | null
          daily_token_quota: number | null
          email_notifications: Json | null
          id: string
          onboarding_completed: boolean | null
          onboarding_step: number | null
          plan: string | null
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          daily_token_quota?: number | null
          email_notifications?: Json | null
          id?: string
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          plan?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          daily_token_quota?: number | null
          email_notifications?: Json | null
          id?: string
          onboarding_completed?: boolean | null
          onboarding_step?: number | null
          plan?: string | null
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_conversation: {
        Args: { _conversation_id: string; _user_id: string }
        Returns: boolean
      }
      get_user_quota: {
        Args: { p_user_id: string }
        Returns: {
          daily_quota: number
          org_id: string
          org_name: string
          plan_name: string
          used_today: number
        }[]
      }
      is_org_admin: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_org_member: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      is_project_collaborator: {
        Args: { _project_id: string; _user_id: string }
        Returns: boolean
      }
      upsert_daily_usage: {
        Args: {
          p_cost: number
          p_org_id: string
          p_tokens: number
          p_user_id: string
        }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
