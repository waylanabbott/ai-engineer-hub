export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          display_name: string | null
          avatar_url: string | null
          current_level: number
          start_date: string | null
          role: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          display_name?: string | null
          avatar_url?: string | null
          current_level?: number
          start_date?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          display_name?: string | null
          avatar_url?: string | null
          current_level?: number
          start_date?: string | null
          role?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      requirements: {
        Row: {
          id: string
          level: number
          track: string
          category: string
          title: string
          description: string | null
          source_url: string | null
          proof_type: string
          acceptance_criteria: string
          target_count: number | null
          parent_requirement_id: string | null
          display_order: number
        }
        Insert: {
          id: string
          level: number
          track: string
          category: string
          title: string
          description?: string | null
          source_url?: string | null
          proof_type: string
          acceptance_criteria: string
          target_count?: number | null
          parent_requirement_id?: string | null
          display_order: number
        }
        Update: {
          id?: string
          level?: number
          track?: string
          category?: string
          title?: string
          description?: string | null
          source_url?: string | null
          proof_type?: string
          acceptance_criteria?: string
          target_count?: number | null
          parent_requirement_id?: string | null
          display_order?: number
        }
        Relationships: []
      }
      submissions: {
        Row: {
          id: string
          user_id: string
          requirement_id: string
          status: string
          proof_url: string | null
          proof_notes: string | null
          is_current: boolean
          submitted_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          review_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          requirement_id: string
          status?: string
          proof_url?: string | null
          proof_notes?: string | null
          is_current?: boolean
          submitted_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          review_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          requirement_id?: string
          status?: string
          proof_url?: string | null
          proof_notes?: string | null
          is_current?: boolean
          submitted_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          review_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      projects: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          level_target: number
          vercel_url: string | null
          github_url: string | null
          readme_url: string | null
          has_auth: boolean
          table_count: number
          has_rls: boolean
          has_api_integration: boolean
          has_ai_feature: boolean
          has_aws_infra: boolean
          is_client_facing: boolean
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          level_target: number
          vercel_url?: string | null
          github_url?: string | null
          readme_url?: string | null
          has_auth?: boolean
          table_count?: number
          has_rls?: boolean
          has_api_integration?: boolean
          has_ai_feature?: boolean
          has_aws_infra?: boolean
          is_client_facing?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          level_target?: number
          vercel_url?: string | null
          github_url?: string | null
          readme_url?: string | null
          has_auth?: boolean
          table_count?: number
          has_rls?: boolean
          has_api_integration?: boolean
          has_ai_feature?: boolean
          has_aws_infra?: boolean
          is_client_facing?: boolean
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      prompts: {
        Row: {
          id: string
          user_id: string
          category: string
          title: string
          original_text: string
          current_text: string
          improvement_notes: string | null
          iteration_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category: string
          title: string
          original_text: string
          current_text: string
          improvement_notes?: string | null
          iteration_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category?: string
          title?: string
          original_text?: string
          current_text?: string
          improvement_notes?: string | null
          iteration_count?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      prompt_iterations: {
        Row: {
          id: string
          prompt_id: string
          version: number
          text: string
          change_notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          prompt_id: string
          version: number
          text: string
          change_notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          prompt_id?: string
          version?: number
          text?: string
          change_notes?: string | null
          created_at?: string
        }
        Relationships: []
      }
      prompt_chains: {
        Row: {
          id: string
          user_id: string
          name: string
          business_problem: string
          architecture_md: string | null
          steps: Json | null
          total_cost_per_run: number | null
          model_choices_rationale: string | null
          demo_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          business_problem: string
          architecture_md?: string | null
          steps?: Json | null
          total_cost_per_run?: number | null
          model_choices_rationale?: string | null
          demo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          business_problem?: string
          architecture_md?: string | null
          steps?: Json | null
          total_cost_per_run?: number | null
          model_choices_rationale?: string | null
          demo_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      audits: {
        Row: {
          id: string
          user_id: string
          audit_type: string
          client_name: string | null
          is_self_sourced: boolean
          status: string
          scheduled_date: string | null
          delivered_date: string | null
          findings: Json | null
          report_url: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          audit_type: string
          client_name?: string | null
          is_self_sourced?: boolean
          status?: string
          scheduled_date?: string | null
          delivered_date?: string | null
          findings?: Json | null
          report_url?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          audit_type?: string
          client_name?: string | null
          is_self_sourced?: boolean
          status?: string
          scheduled_date?: string | null
          delivered_date?: string | null
          findings?: Json | null
          report_url?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          id: string
          user_id: string
          name: string
          company: string | null
          source: string | null
          stage: string
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          company?: string | null
          source?: string | null
          stage?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          company?: string | null
          source?: string | null
          stage?: string
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      lead_interactions: {
        Row: {
          id: string
          lead_id: string
          interaction_type: string
          occurred_at: string
          summary: string
          next_step: string | null
          created_at: string
        }
        Insert: {
          id?: string
          lead_id: string
          interaction_type: string
          occurred_at: string
          summary: string
          next_step?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          lead_id?: string
          interaction_type?: string
          occurred_at?: string
          summary?: string
          next_step?: string | null
          created_at?: string
        }
        Relationships: []
      }
      open_claw_prs: {
        Row: {
          id: string
          user_id: string
          pr_url: string
          repo: string | null
          title: string | null
          description: string | null
          merged_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          pr_url: string
          repo?: string | null
          title?: string | null
          description?: string | null
          merged_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          pr_url?: string
          repo?: string | null
          title?: string | null
          description?: string | null
          merged_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      internal_docs: {
        Row: {
          id: string
          user_id: string
          title: string
          doc_type: string | null
          url: string
          level_target: number | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          doc_type?: string | null
          url: string
          level_target?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          doc_type?: string | null
          url?: string
          level_target?: number | null
          created_at?: string
        }
        Relationships: []
      }
      presentations: {
        Row: {
          id: string
          user_id: string
          level: number
          status: string
          outline_md: string | null
          delivered_date: string | null
          feedback: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          level: number
          status?: string
          outline_md?: string | null
          delivered_date?: string | null
          feedback?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          level?: number
          status?: string
          outline_md?: string | null
          delivered_date?: string | null
          feedback?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      github_connections: {
        Row: {
          id: string
          user_id: string
          github_user_id: number
          github_username: string
          access_token: string
          avatar_url: string | null
          connected_at: string
          last_synced_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          github_user_id: number
          github_username: string
          access_token: string
          avatar_url?: string | null
          connected_at?: string
          last_synced_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          github_user_id?: number
          github_username?: string
          access_token?: string
          avatar_url?: string | null
          connected_at?: string
          last_synced_at?: string | null
          created_at?: string
        }
        Relationships: []
      }
      github_repos: {
        Row: {
          id: string
          user_id: string
          github_repo_id: number
          name: string
          full_name: string
          description: string | null
          html_url: string
          homepage: string | null
          language: string | null
          languages: Json
          topics: string[]
          is_fork: boolean
          stargazers_count: number
          pushed_at: string | null
          readme_excerpt: string | null
          ai_summary: string | null
          ai_technologies: string[]
          ai_analyzed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          github_repo_id: number
          name: string
          full_name: string
          description?: string | null
          html_url: string
          homepage?: string | null
          language?: string | null
          languages?: Json
          topics?: string[]
          is_fork?: boolean
          stargazers_count?: number
          pushed_at?: string | null
          readme_excerpt?: string | null
          ai_summary?: string | null
          ai_technologies?: string[]
          ai_analyzed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          github_repo_id?: number
          name?: string
          full_name?: string
          description?: string | null
          html_url?: string
          homepage?: string | null
          language?: string | null
          languages?: Json
          topics?: string[]
          is_fork?: boolean
          stargazers_count?: number
          pushed_at?: string | null
          readme_excerpt?: string | null
          ai_summary?: string | null
          ai_technologies?: string[]
          ai_analyzed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      invites: {
        Row: {
          id: string
          email: string
          invited_by: string | null
          role: string
          token: string
          used: boolean
          expires_at: string
          created_at: string
        }
        Insert: {
          id?: string
          email: string
          invited_by?: string | null
          role?: string
          token: string
          used?: boolean
          expires_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          invited_by?: string | null
          role?: string
          token?: string
          used?: boolean
          expires_at?: string
          created_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          type: string
          title: string
          message: string
          link: string | null
          read: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          type: string
          title: string
          message: string
          link?: string | null
          read?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          type?: string
          title?: string
          message?: string
          link?: string | null
          read?: boolean
          created_at?: string
        }
        Relationships: []
      }
      github_requirement_matches: {
        Row: {
          id: string
          user_id: string
          github_repo_id: string
          requirement_id: string
          confidence: number
          reasoning: string | null
          status: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          github_repo_id: string
          requirement_id: string
          confidence: number
          reasoning?: string | null
          status?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          github_repo_id?: string
          requirement_id?: string
          confidence?: number
          reasoning?: string | null
          status?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row']

export type InsertTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert']

export type UpdateTables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update']
