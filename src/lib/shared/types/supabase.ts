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
    PostgrestVersion: "12.2.12"
  }
  ai: {
    Tables: {
      action_outcomes: {
        Row: {
          id: string
          business_id: string
          executed_action_id: string | null
          measurement_horizon_hours: number
          metrics_before_json: Json
          metrics_after_json: Json
          calculated_change_json: Json
          created_at: string
          source_kind: string
          shadow_decision_run_id: string | null
          anchor_at: string | null
          measurement_due_at: string | null
          measurement_status: string
          next_attempt_at: string | null
          measured_at: string | null
        }
        Insert: {
          id?: string
          business_id: string
          executed_action_id?: string | null
          measurement_horizon_hours: number
          metrics_before_json: Json
          metrics_after_json: Json
          calculated_change_json: Json
          created_at?: string
          source_kind?: string
          shadow_decision_run_id?: string | null
          anchor_at?: string | null
          measurement_due_at?: string | null
          measurement_status?: string
          next_attempt_at?: string | null
          measured_at?: string | null
        }
        Update: {
          id?: string
          business_id?: string
          executed_action_id?: string | null
          measurement_horizon_hours?: number
          metrics_before_json?: Json
          metrics_after_json?: Json
          calculated_change_json?: Json
          created_at?: string
          source_kind?: string
          shadow_decision_run_id?: string | null
          anchor_at?: string | null
          measurement_due_at?: string | null
          measurement_status?: string
          next_attempt_at?: string | null
          measured_at?: string | null
        }
        Relationships: [
          { foreignKeyName: "action_outcomes_business_id_executed_action_id_fkey"; columns: ["business_id","executed_action_id"]; isOneToOne: false; referencedRelation: "executed_actions"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "action_outcomes_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "action_outcomes_shadow_run_fkey"; columns: ["business_id","shadow_decision_run_id"]; isOneToOne: false; referencedRelation: "decision_runs"; referencedColumns: ["business_id","id"] },
        ]
      }
      action_proposals: {
        Row: {
          id: string
          business_id: string
          decision_run_id: string
          action_type: string
          target_entity_type: string
          target_entity_id: string
          current_state_json: Json
          proposed_state_json: Json
          risk_level: string
          policy_result_json: Json
          requires_approval: boolean
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          decision_run_id: string
          action_type: string
          target_entity_type: string
          target_entity_id: string
          current_state_json?: Json
          proposed_state_json?: Json
          risk_level?: string
          policy_result_json?: Json
          requires_approval?: boolean
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          decision_run_id?: string
          action_type?: string
          target_entity_type?: string
          target_entity_id?: string
          current_state_json?: Json
          proposed_state_json?: Json
          risk_level?: string
          policy_result_json?: Json
          requires_approval?: boolean
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "action_proposals_business_id_decision_run_id_fkey"; columns: ["business_id","decision_run_id"]; isOneToOne: false; referencedRelation: "decision_runs"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "action_proposals_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      agent_observations: {
        Row: {
          id: string
          business_id: string
          ad_account_id: string | null
          entity_type: string
          entity_id: string | null
          observation_type: string
          title: string | null
          observation_text: string
          evidence_json: Json
          confidence_score: number | null
          source: string
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          ad_account_id?: string | null
          entity_type: string
          entity_id?: string | null
          observation_type: string
          title?: string | null
          observation_text: string
          evidence_json?: Json
          confidence_score?: number | null
          source?: string
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          ad_account_id?: string | null
          entity_type?: string
          entity_id?: string | null
          observation_type?: string
          title?: string | null
          observation_text?: string
          evidence_json?: Json
          confidence_score?: number | null
          source?: string
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "agent_observations_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "agent_observations_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      ai_generation_runs: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string | null
          ad_account_id: string | null
          queue_item_id: string | null
          source_type: string
          source_id: string | null
          schema_name: string
          prompt_version: string
          model: string
          input_hash: string
          output_json: Json
          status: string
          fallback_reason: string | null
          error_message: string | null
          latency_ms: number
          metadata_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id?: string | null
          ad_account_id?: string | null
          queue_item_id?: string | null
          source_type: string
          source_id?: string | null
          schema_name: string
          prompt_version: string
          model: string
          input_hash: string
          output_json?: Json
          status: string
          fallback_reason?: string | null
          error_message?: string | null
          latency_ms?: number
          metadata_json?: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string | null
          ad_account_id?: string | null
          queue_item_id?: string | null
          source_type?: string
          source_id?: string | null
          schema_name?: string
          prompt_version?: string
          model?: string
          input_hash?: string
          output_json?: Json
          status?: string
          fallback_reason?: string | null
          error_message?: string | null
          latency_ms?: number
          metadata_json?: Json
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "ai_generation_runs_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "ai_generation_runs_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "ai_generation_runs_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
          { foreignKeyName: "ai_generation_runs_queue_item_id_fkey"; columns: ["queue_item_id"]; isOneToOne: false; referencedRelation: "calendar_queue_items"; referencedColumns: ["id"] },
        ]
      }
      autonomy_policies: {
        Row: {
          id: string
          business_id: string
          mode: string
          allowed_action_classes: string[]
          max_budget_change_percent: number
          budget_boundaries_json: Json
          cooldown_config_json: Json
          minimum_evidence_json: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          mode?: string
          allowed_action_classes?: string[]
          max_budget_change_percent?: number
          budget_boundaries_json?: Json
          cooldown_config_json?: Json
          minimum_evidence_json?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          mode?: string
          allowed_action_classes?: string[]
          max_budget_change_percent?: number
          budget_boundaries_json?: Json
          cooldown_config_json?: Json
          minimum_evidence_json?: Json
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "autonomy_policies_business_id_fkey"; columns: ["business_id"]; isOneToOne: true; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      business_agent_profiles: {
        Row: {
          id: string
          business_id: string
          primary_platform: string | null
          assessment_status: string
          history_available: boolean
          history_start_date: string | null
          history_end_date: string | null
          best_objectives_json: Json
          best_audience_patterns_json: Json
          best_creative_patterns_json: Json
          best_budget_patterns_json: Json
          best_time_patterns_json: Json
          failure_patterns_json: Json
          forbidden_patterns_json: Json
          recommended_defaults_json: Json
          confidence_score: number | null
          playbook_markdown: string | null
          last_assessed_at: string | null
          last_learning_update_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          primary_platform?: string | null
          assessment_status?: string
          history_available?: boolean
          history_start_date?: string | null
          history_end_date?: string | null
          best_objectives_json?: Json
          best_audience_patterns_json?: Json
          best_creative_patterns_json?: Json
          best_budget_patterns_json?: Json
          best_time_patterns_json?: Json
          failure_patterns_json?: Json
          forbidden_patterns_json?: Json
          recommended_defaults_json?: Json
          confidence_score?: number | null
          playbook_markdown?: string | null
          last_assessed_at?: string | null
          last_learning_update_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          primary_platform?: string | null
          assessment_status?: string
          history_available?: boolean
          history_start_date?: string | null
          history_end_date?: string | null
          best_objectives_json?: Json
          best_audience_patterns_json?: Json
          best_creative_patterns_json?: Json
          best_budget_patterns_json?: Json
          best_time_patterns_json?: Json
          failure_patterns_json?: Json
          forbidden_patterns_json?: Json
          recommended_defaults_json?: Json
          confidence_score?: number | null
          playbook_markdown?: string | null
          last_assessed_at?: string | null
          last_learning_update_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "business_agent_profiles_business_id_fkey"; columns: ["business_id"]; isOneToOne: true; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      business_assessments: {
        Row: {
          id: string
          business_id: string
          scope: string
          digest_json: Json
          assessment_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          scope?: string
          digest_json?: Json
          assessment_json?: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          scope?: string
          digest_json?: Json
          assessment_json?: Json
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "business_assessments_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      creative_feature_snapshots: {
        Row: {
          id: string
          business_id: string
          ad_account_id: string
          creative_id: string
          ad_id: string | null
          adset_id: string | null
          campaign_id: string | null
          snapshot_date: string
          primary_format: string | null
          cta_type: string | null
          hook_style: string | null
          offer_type: string | null
          landing_page_type: string | null
          headline_text: string | null
          body_text: string | null
          visual_style_tags: string[]
          message_angle_tags: string[]
          has_price: boolean | null
          has_discount: boolean | null
          has_testimonial: boolean | null
          has_branding: boolean | null
          has_urgency: boolean | null
          has_social_proof: boolean | null
          feature_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          ad_account_id: string
          creative_id: string
          ad_id?: string | null
          adset_id?: string | null
          campaign_id?: string | null
          snapshot_date?: string
          primary_format?: string | null
          cta_type?: string | null
          hook_style?: string | null
          offer_type?: string | null
          landing_page_type?: string | null
          headline_text?: string | null
          body_text?: string | null
          visual_style_tags?: string[]
          message_angle_tags?: string[]
          has_price?: boolean | null
          has_discount?: boolean | null
          has_testimonial?: boolean | null
          has_branding?: boolean | null
          has_urgency?: boolean | null
          has_social_proof?: boolean | null
          feature_json?: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          ad_account_id?: string
          creative_id?: string
          ad_id?: string | null
          adset_id?: string | null
          campaign_id?: string | null
          snapshot_date?: string
          primary_format?: string | null
          cta_type?: string | null
          hook_style?: string | null
          offer_type?: string | null
          landing_page_type?: string | null
          headline_text?: string | null
          body_text?: string | null
          visual_style_tags?: string[]
          message_angle_tags?: string[]
          has_price?: boolean | null
          has_discount?: boolean | null
          has_testimonial?: boolean | null
          has_branding?: boolean | null
          has_urgency?: boolean | null
          has_social_proof?: boolean | null
          feature_json?: Json
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "creative_feature_snapshots_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "creative_feature_snapshots_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "creative_feature_snapshots_creative_id_fkey"; columns: ["creative_id"]; isOneToOne: false; referencedRelation: "ad_creatives"; referencedColumns: ["id"] },
        ]
      }
      decision_runs: {
        Row: {
          id: string
          business_id: string
          feature_snapshot_id: string
          provider: string
          provider_model: string | null
          provider_version: string | null
          model_version: string | null
          decision_json: Json
          confidence: number | null
          provider_response_json: Json | null
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          feature_snapshot_id: string
          provider: string
          provider_model?: string | null
          provider_version?: string | null
          model_version?: string | null
          decision_json?: Json
          confidence?: number | null
          provider_response_json?: Json | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          feature_snapshot_id?: string
          provider?: string
          provider_model?: string | null
          provider_version?: string | null
          model_version?: string | null
          decision_json?: Json
          confidence?: number | null
          provider_response_json?: Json | null
          status?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "decision_runs_business_id_feature_snapshot_id_fkey"; columns: ["business_id","feature_snapshot_id"]; isOneToOne: false; referencedRelation: "feature_snapshots"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "decision_runs_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      executed_actions: {
        Row: {
          id: string
          business_id: string
          action_proposal_id: string
          status: string
          request_metadata_json: Json
          state_before_json: Json | null
          state_after_json: Json | null
          error_json: Json | null
          started_at: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          action_proposal_id: string
          status?: string
          request_metadata_json?: Json
          state_before_json?: Json | null
          state_after_json?: Json | null
          error_json?: Json | null
          started_at?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          action_proposal_id?: string
          status?: string
          request_metadata_json?: Json
          state_before_json?: Json | null
          state_after_json?: Json | null
          error_json?: Json | null
          started_at?: string | null
          completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "executed_actions_business_id_action_proposal_id_fkey"; columns: ["business_id","action_proposal_id"]; isOneToOne: false; referencedRelation: "action_proposals"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "executed_actions_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
        ]
      }
      execution_controls: {
        Row: {
          singleton: boolean
          limited_auto_enabled: boolean
        }
        Insert: {
          singleton?: boolean
          limited_auto_enabled?: boolean
        }
        Update: {
          singleton?: boolean
          limited_auto_enabled?: boolean
        }
        Relationships: [
        ]
      }
      feature_snapshots: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          entity_type: string
          entity_id: string
          feature_schema_version: number
          feature_json: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          entity_type: string
          entity_id: string
          feature_schema_version: number
          feature_json: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string
          ad_account_id?: string
          entity_type?: string
          entity_id?: string
          feature_schema_version?: number
          feature_json?: Json
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "feature_snapshots_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "feature_snapshots_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "feature_snapshots_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
        ]
      }
      ingestion_jobs: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string | null
          sync_run_id: string | null
          job_type: string
          status: string
          priority: number
          payload_json: Json
          result_json: Json
          error_text: string | null
          attempts: number
          max_attempts: number
          scheduled_for: string
          started_at: string | null
          finished_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id: string
          ad_account_id?: string | null
          sync_run_id?: string | null
          job_type: string
          status?: string
          priority?: number
          payload_json?: Json
          result_json?: Json
          error_text?: string | null
          attempts?: number
          max_attempts?: number
          scheduled_for?: string
          started_at?: string | null
          finished_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string
          ad_account_id?: string | null
          sync_run_id?: string | null
          job_type?: string
          status?: string
          priority?: number
          payload_json?: Json
          result_json?: Json
          error_text?: string | null
          attempts?: number
          max_attempts?: number
          scheduled_for?: string
          started_at?: string | null
          finished_at?: string | null
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "ingestion_jobs_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "ingestion_jobs_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "ingestion_jobs_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
          { foreignKeyName: "ingestion_jobs_sync_run_id_fkey"; columns: ["sync_run_id"]; isOneToOne: false; referencedRelation: "platform_sync_runs"; referencedColumns: ["id"] },
        ]
      }
      limited_auto_evaluations: {
        Row: {
          business_id: string
          source_snapshot_id: string
          source_hash: string
          policy_json: Json
          decision_run_id: string | null
          action_proposal_id: string | null
          status: string
          reason: string | null
          created_at: string
          completed_at: string | null
        }
        Insert: {
          business_id: string
          source_snapshot_id: string
          source_hash: string
          policy_json: Json
          decision_run_id?: string | null
          action_proposal_id?: string | null
          status?: string
          reason?: string | null
          created_at?: string
          completed_at?: string | null
        }
        Update: {
          business_id?: string
          source_snapshot_id?: string
          source_hash?: string
          policy_json?: Json
          decision_run_id?: string | null
          action_proposal_id?: string | null
          status?: string
          reason?: string | null
          created_at?: string
          completed_at?: string | null
        }
        Relationships: [
          { foreignKeyName: "limited_auto_evaluations_business_id_action_proposal_id_fkey"; columns: ["business_id","action_proposal_id"]; isOneToOne: false; referencedRelation: "action_proposals"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "limited_auto_evaluations_business_id_decision_run_id_fkey"; columns: ["business_id","decision_run_id"]; isOneToOne: false; referencedRelation: "decision_runs"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "limited_auto_evaluations_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "limited_auto_evaluations_business_id_source_snapshot_id_fkey"; columns: ["business_id","source_snapshot_id"]; isOneToOne: true; referencedRelation: "feature_snapshots"; referencedColumns: ["business_id","id"] },
        ]
      }
      platform_sync_runs: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string | null
          sync_type: string
          status: string
          started_at: string | null
          finished_at: string | null
          window_start: string | null
          window_end: string | null
          records_processed: number
          error_text: string | null
          metadata: Json
          created_at: string
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id: string
          ad_account_id?: string | null
          sync_type: string
          status?: string
          started_at?: string | null
          finished_at?: string | null
          window_start?: string | null
          window_end?: string | null
          records_processed?: number
          error_text?: string | null
          metadata?: Json
          created_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string
          ad_account_id?: string | null
          sync_type?: string
          status?: string
          started_at?: string | null
          finished_at?: string | null
          window_start?: string | null
          window_end?: string | null
          records_processed?: number
          error_text?: string | null
          metadata?: Json
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "platform_sync_runs_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "platform_sync_runs_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "platform_sync_runs_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
        ]
      }
      review_execution_claims: {
        Row: {
          proposal_id: string
          business_id: string
          execution_id: string
          active: boolean
          context_json: Json
          created_at: string
        }
        Insert: {
          proposal_id: string
          business_id: string
          execution_id: string
          active?: boolean
          context_json: Json
          created_at?: string
        }
        Update: {
          proposal_id?: string
          business_id?: string
          execution_id?: string
          active?: boolean
          context_json?: Json
          created_at?: string
        }
        Relationships: [
          { foreignKeyName: "review_execution_claims_business_id_execution_id_fkey"; columns: ["business_id","execution_id"]; isOneToOne: true; referencedRelation: "executed_actions"; referencedColumns: ["business_id","id"] },
          { foreignKeyName: "review_execution_claims_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "review_execution_claims_business_id_proposal_id_fkey"; columns: ["business_id","proposal_id"]; isOneToOne: true; referencedRelation: "action_proposals"; referencedColumns: ["business_id","id"] },
        ]
      }
      shadow_evaluation_jobs: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          entity_id: string
          evaluation_version: string
          source_hash: string
          source_json: Json
          source_synced_at: string
          source_sync_job_id: string
          feature_snapshot_id: string
          decision_run_id: string
          action_proposal_id: string
          status: string
          result_json: Json | null
          error_code: string | null
          created_at: string
          started_at: string | null
          completed_at: string | null
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          entity_id: string
          evaluation_version: string
          source_hash: string
          source_json: Json
          source_synced_at: string
          source_sync_job_id: string
          feature_snapshot_id?: string
          decision_run_id?: string
          action_proposal_id?: string
          status?: string
          result_json?: Json | null
          error_code?: string | null
          created_at?: string
          started_at?: string | null
          completed_at?: string | null
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string
          ad_account_id?: string
          entity_id?: string
          evaluation_version?: string
          source_hash?: string
          source_json?: Json
          source_synced_at?: string
          source_sync_job_id?: string
          feature_snapshot_id?: string
          decision_run_id?: string
          action_proposal_id?: string
          status?: string
          result_json?: Json | null
          error_code?: string | null
          created_at?: string
          started_at?: string | null
          completed_at?: string | null
        }
        Relationships: [
          { foreignKeyName: "shadow_evaluation_jobs_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "shadow_evaluation_jobs_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "shadow_evaluation_jobs_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
          { foreignKeyName: "shadow_evaluation_jobs_source_sync_job_id_fkey"; columns: ["source_sync_job_id"]; isOneToOne: false; referencedRelation: "account_sync_jobs"; referencedColumns: ["id"] },
        ]
      }
      trend_findings: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          campaign_id: string | null
          adset_id: string | null
          ad_id: string | null
          finding_type: string
          severity: string
          confidence: string
          status: string
          source: string
          title: string
          summary: string
          reason: string | null
          metric_snapshot_json: Json
          recommended_action_json: Json
          snapshot_hash: string
          dedupe_key: string
          detected_at: string
          first_detected_at: string
          last_detected_at: string
          resolved_at: string | null
          dismissed_at: string | null
          converted_to_queue_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          campaign_id?: string | null
          adset_id?: string | null
          ad_id?: string | null
          finding_type: string
          severity?: string
          confidence?: string
          status?: string
          source?: string
          title: string
          summary: string
          reason?: string | null
          metric_snapshot_json?: Json
          recommended_action_json?: Json
          snapshot_hash: string
          dedupe_key: string
          detected_at?: string
          first_detected_at?: string
          last_detected_at?: string
          resolved_at?: string | null
          dismissed_at?: string | null
          converted_to_queue_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string
          ad_account_id?: string
          campaign_id?: string | null
          adset_id?: string | null
          ad_id?: string | null
          finding_type?: string
          severity?: string
          confidence?: string
          status?: string
          source?: string
          title?: string
          summary?: string
          reason?: string | null
          metric_snapshot_json?: Json
          recommended_action_json?: Json
          snapshot_hash?: string
          dedupe_key?: string
          detected_at?: string
          first_detected_at?: string
          last_detected_at?: string
          resolved_at?: string | null
          dismissed_at?: string | null
          converted_to_queue_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "trend_findings_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "trend_findings_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "trend_findings_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
      authorize_limited_auto_execution: { Args: { p_business: string | null; p_execution: string | null }; Returns: undefined }
      checkpoint_limited_auto_execution: { Args: { p_business: string | null; p_execution: string | null; p_before: Json | null; p_request: Json | null }; Returns: undefined }
      checkpoint_review_execution: { Args: { p_business: string | null; p_execution: string | null; p_before: Json | null; p_request: Json | null }; Returns: undefined }
      claim_limited_auto_evaluation: { Args: { p_business: string | null; p_snapshot: string | null }; Returns: Json }
      claim_limited_auto_execution: { Args: { p_business: string | null; p_proposal: string | null; p_execution: string | null }; Returns: Json }
      claim_meta_shadow: { Args: { [_ in never]: never }; Returns: Json }
      claim_meta_review: { Args: { [_ in never]: never }; Returns: Json }
      claim_meta_evaluation: { Args: { p_mode: string }; Returns: Json }
      claim_review_execution: { Args: { p_business: string | null; p_proposal: string | null; p_execution: string | null }; Returns: Json }
      enqueue_meta_shadow: { Args: { p_business: string | null; p_integration: string | null; p_account: string | null; p_sync_job: string | null; p_version: string | null }; Returns: number }
      enqueue_meta_review: { Args: { p_business: string | null; p_integration: string | null; p_account: string | null; p_sync_job: string | null; p_version: string | null }; Returns: number }
      enqueue_meta_evaluation: { Args: { p_business: string | null; p_integration: string | null; p_account: string | null; p_sync_job: string | null; p_version: string | null; p_mode: string }; Returns: number }
      finish_limited_auto_evaluation: { Args: { p_business: string | null; p_snapshot: string | null; p_status: string | null; p_reason: string | null; p_run?: string | null; p_proposal?: string | null }; Returns: undefined }
      finish_meta_shadow: { Args: { p_job: string | null; p_result: Json | null; p_proposal: Json | null; p_error: string | null }; Returns: undefined }
      finish_meta_review: { Args: { p_job: string | null; p_result: Json | null; p_proposal: Json | null; p_error: string | null }; Returns: undefined }
      finish_review_execution: { Args: { p_business: string | null; p_execution: string | null; p_success: boolean | null; p_after: Json | null; p_error: Json | null }; Returns: undefined }
      limited_auto_history: { Args: { p_business: string | null }; Returns: Json }
      measure_outcome_window: { Args: { p_account: string | null; p_entity: string | null; p_currency: string | null; p_zone: string | null; p_start: string | null; p_end: string | null }; Returns: Json }
      outcome_observed_changes: { Args: { p_before: Json | null; p_after: Json | null }; Returns: Json }
      process_action_outcomes: { Args: { p_limit?: number | null }; Returns: Json }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
  intelligence: {
    Tables: {
      ad_account_signals: {
        Row: {
          id: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          source_assessment_id: string | null
          source_digest_hash: string
          signal_type: string
          severity: string
          status: string
          title: string
          reason: string
          evidence_json: Json
          recommended_action_json: Json
          first_detected_at: string
          last_detected_at: string
          resolved_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          business_id: string
          platform_integration_id: string
          ad_account_id: string
          source_assessment_id?: string | null
          source_digest_hash: string
          signal_type: string
          severity: string
          status?: string
          title: string
          reason: string
          evidence_json?: Json
          recommended_action_json?: Json
          first_detected_at?: string
          last_detected_at?: string
          resolved_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          business_id?: string
          platform_integration_id?: string
          ad_account_id?: string
          source_assessment_id?: string | null
          source_digest_hash?: string
          signal_type?: string
          severity?: string
          status?: string
          title?: string
          reason?: string
          evidence_json?: Json
          recommended_action_json?: Json
          first_detected_at?: string
          last_detected_at?: string
          resolved_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          { foreignKeyName: "ad_account_signals_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "ad_account_signals_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "ad_account_signals_platform_integration_id_fkey"; columns: ["platform_integration_id"]; isOneToOne: false; referencedRelation: "platform_integrations"; referencedColumns: ["id"] },
          { foreignKeyName: "ad_account_signals_source_assessment_id_fkey"; columns: ["source_assessment_id"]; isOneToOne: false; referencedRelation: "business_assessments"; referencedColumns: ["id"] },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: {
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
  public: {
    Tables: {
      client_invites: {
        Row: {
          business_id: string
          created_at: string
          created_by: string | null
          email: string
          expires_at: string
          id: string
          revoked_at: string | null
          token_hash: string
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          created_by?: string | null
          email: string
          expires_at: string
          id?: string
          revoked_at?: string | null
          token_hash: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string | null
          email?: string
          expires_at?: string
          id?: string
          revoked_at?: string | null
          token_hash?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_invites_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_requests: {
        Row: {
          business: string | null
          contact: string
          created_at: string
          handled_at: string | null
          id: string
          ip_hash: string | null
          locale: string | null
          message: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          business?: string | null
          contact: string
          created_at?: string
          handled_at?: string | null
          id?: string
          ip_hash?: string | null
          locale?: string | null
          message?: string | null
          name: string
        }
        Update: {
          business?: string | null
          contact?: string
          created_at?: string
          handled_at?: string | null
          id?: string
          ip_hash?: string | null
          locale?: string | null
          message?: string | null
          name?: string
        }
        Relationships: []
      }
      meta_data_deletion_requests: {
        Row: {
          business_id: string | null
          completed_at: string | null
          confirmation_code: string
          connections: number
          created_at: string
          error: string | null
          id: string
          meta_user_id: string | null
          source: string
          status: string
        }
        Insert: {
          business_id?: string | null
          completed_at?: string | null
          confirmation_code: string
          connections?: number
          created_at?: string
          error?: string | null
          id?: string
          meta_user_id?: string | null
          source: string
          status?: string
        }
        Update: {
          business_id?: string | null
          completed_at?: string | null
          confirmation_code?: string
          connections?: number
          created_at?: string
          error?: string | null
          id?: string
          meta_user_id?: string | null
          source?: string
          status?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          ad_external_id: string | null
          business_id: string
          channel: string
          connection_id: string | null
          contact_key: string | null
          contact_last4: string | null
          contact_name: string | null
          created_at: string
          ctwa_clid: string | null
          first_message_at: string
          first_reply_at: string | null
          id: string
          last_message_at: string
          messages_in: number
          messages_out: number
          outcome: string | null
          outcome_at: string | null
          outcome_by: string | null
          source: string
        }
        Insert: {
          ad_external_id?: string | null
          business_id: string
          channel: string
          connection_id?: string | null
          contact_key?: string | null
          contact_last4?: string | null
          contact_name?: string | null
          created_at?: string
          ctwa_clid?: string | null
          first_message_at: string
          first_reply_at?: string | null
          id?: string
          last_message_at: string
          messages_in?: number
          messages_out?: number
          outcome?: string | null
          outcome_at?: string | null
          outcome_by?: string | null
          source: string
        }
        Update: {
          ad_external_id?: string | null
          business_id?: string
          channel?: string
          connection_id?: string | null
          contact_key?: string | null
          contact_last4?: string | null
          contact_name?: string | null
          created_at?: string
          ctwa_clid?: string | null
          first_message_at?: string
          first_reply_at?: string | null
          id?: string
          last_message_at?: string
          messages_in?: number
          messages_out?: number
          outcome?: string | null
          outcome_at?: string | null
          outcome_by?: string | null
          source?: string
        }
        Relationships: []
      }
      whatsapp_connections: {
        Row: {
          business_id: string
          connected_at: string
          disconnected_at: string | null
          display_phone: string | null
          id: string
          is_test: boolean
          onboarded_via: string
          sync_error: string | null
          sync_requested_at: string | null
          token_secret_id: string | null
          phone_number_id: string
          status: string
          waba_id: string | null
        }
        Insert: {
          business_id: string
          connected_at?: string
          disconnected_at?: string | null
          display_phone?: string | null
          id?: string
          is_test?: boolean
          onboarded_via?: string
          sync_error?: string | null
          sync_requested_at?: string | null
          token_secret_id?: string | null
          phone_number_id: string
          status?: string
          waba_id?: string | null
        }
        Update: {
          business_id?: string
          connected_at?: string
          disconnected_at?: string | null
          display_phone?: string | null
          id?: string
          is_test?: boolean
          onboarded_via?: string
          sync_error?: string | null
          sync_requested_at?: string | null
          token_secret_id?: string | null
          phone_number_id?: string
          status?: string
          waba_id?: string | null
        }
        Relationships: []
      }
      whatsapp_message_receipts: {
        Row: {
          business_id: string
          lead_id: string | null
          message_key: string
          received_at: string
        }
        Insert: {
          business_id: string
          lead_id?: string | null
          message_key: string
          received_at?: string
        }
        Update: {
          business_id?: string
          lead_id?: string | null
          message_key?: string
          received_at?: string
        }
        Relationships: []
      }
      booking_checkins: {
        Row: {
          ad_account_id: string
          answered_at: string
          answered_by: string | null
          bookings: number | null
          business_id: string
          skipped: boolean
          week_start: string
        }
        Insert: {
          ad_account_id: string
          answered_at?: string
          answered_by?: string | null
          bookings?: number | null
          business_id: string
          skipped?: boolean
          week_start: string
        }
        Update: {
          ad_account_id?: string
          answered_at?: string
          answered_by?: string | null
          bookings?: number | null
          business_id?: string
          skipped?: boolean
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "booking_checkins_business_id_ad_account_id_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
        ]
      }
      business_ad_facts: {
        Row: {
          business_id: string
          confirmed_at: string
          confirmed_by: string | null
          fact_key: string
          value: Json
        }
        Insert: {
          business_id: string
          confirmed_at?: string
          confirmed_by?: string | null
          fact_key: string
          value: Json
        }
        Update: {
          business_id?: string
          confirmed_at?: string
          confirmed_by?: string | null
          fact_key?: string
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "business_ad_facts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_seen_sources: {
        Row: {
          ad_account_id: string
          source_key: string
          user_id: string
        }
        Insert: {
          ad_account_id: string
          source_key: string
          user_id: string
        }
        Update: {
          ad_account_id?: string
          source_key?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_seen_sources_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_receipts: {
        Row: {
          presentation_id: string
          reviewed_at: string
        }
        Insert: {
          presentation_id: string
          reviewed_at?: string
        }
        Update: {
          presentation_id?: string
          reviewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_receipts_presentation_id_fkey"
            columns: ["presentation_id"]
            isOneToOne: true
            referencedRelation: "insight_presentations"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_presentations: {
        Row: {
          ad_account_id: string
          business_id: string
          created_at: string
          fingerprint: string
          id: string
          payload: Json
          recap_until: string | null
          source_keys: string[]
          user_id: string
        }
        Insert: {
          ad_account_id: string
          business_id: string
          created_at?: string
          fingerprint: string
          id?: string
          payload: Json
          recap_until?: string | null
          source_keys: string[]
          user_id: string
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          created_at?: string
          fingerprint?: string
          id?: string
          payload?: Json
          recap_until?: string | null
          source_keys?: string[]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_presentations_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insight_presentations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_reviews: {
        Row: {
          ad_account_id: string
          checked_revision: string | null
          claim_token: string | null
          claim_until: string | null
          presentation_id: string | null
          reviewed_through: string | null
          routine_day: string | null
          user_id: string
        }
        Insert: {
          ad_account_id: string
          checked_revision?: string | null
          claim_token?: string | null
          claim_until?: string | null
          presentation_id?: string | null
          reviewed_through?: string | null
          routine_day?: string | null
          user_id: string
        }
        Update: {
          ad_account_id?: string
          checked_revision?: string | null
          claim_token?: string | null
          claim_until?: string | null
          presentation_id?: string | null
          reviewed_through?: string | null
          routine_day?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_reviews_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_history_views: {
        Row: {
          presentation_id: string
          user_id: string
          viewed_at: string
        }
        Insert: {
          presentation_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          presentation_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_history_views_presentation_id_fkey"
            columns: ["presentation_id"]
            isOneToOne: true
            referencedRelation: "insight_presentations"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_issues: {
        Row: {
          ad_account_id: string
          business_id: string
          evidence: Json
          id: string
          issue_key: string
          observed_at: string
          opened_at: string
          resolved_at: string | null
          revision: number
          source: string
        }
        Insert: {
          ad_account_id: string
          business_id: string
          evidence: Json
          id?: string
          issue_key: string
          observed_at: string
          opened_at?: string
          resolved_at?: string | null
          revision?: number
          source: string
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          evidence?: Json
          id?: string
          issue_key?: string
          observed_at?: string
          opened_at?: string
          resolved_at?: string | null
          revision?: number
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_issues_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "insight_issues_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      insight_issue_sources: {
        Row: {
          ad_account_id: string
          observed_at: string
          source: string
        }
        Insert: {
          ad_account_id: string
          observed_at: string
          source: string
        }
        Update: {
          ad_account_id?: string
          observed_at?: string
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "insight_issue_sources_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      account_insight_snapshots: {
        Row: {
          ad_account_id: string
          business_id: string
          coverage_end: string
          coverage_start: string
          dataset: string
          job_id: string | null
          payload: Json
          retrieved_at: string
        }
        Insert: {
          ad_account_id: string
          business_id: string
          coverage_end: string
          coverage_start: string
          dataset: string
          job_id?: string | null
          payload: Json
          retrieved_at?: string
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          coverage_end?: string
          coverage_start?: string
          dataset?: string
          job_id?: string | null
          payload?: Json
          retrieved_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_insight_snapshots_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_insight_snapshots_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_insight_snapshots_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      account_organization_baselines: {
        Row: {
          ad_account_id: string
          business_id: string
          captured_at: string
          consent_version: string
          created_by: string
          id: string
          snapshot: Json
        }
        Insert: {
          ad_account_id: string
          business_id: string
          captured_at?: string
          consent_version: string
          created_by: string
          id?: string
          snapshot: Json
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          captured_at?: string
          consent_version?: string
          created_by?: string
          id?: string
          snapshot?: Json
        }
        Relationships: [
          {
            foreignKeyName: "account_organization_baselines_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_organization_baselines_business_id_ad_account_id_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: true
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "account_organization_baselines_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      account_organization_versions: {
        Row: {
          ad_account_id: string
          baseline_id: string
          business_id: string
          created_at: string
          created_by: string
          id: string
          proposal: Json
          restores_run_id: string | null
          source_snapshot: Json
          version: number
        }
        Insert: {
          ad_account_id: string
          baseline_id: string
          business_id: string
          created_at?: string
          created_by: string
          id?: string
          proposal: Json
          restores_run_id?: string | null
          source_snapshot: Json
          version: number
        }
        Update: {
          ad_account_id?: string
          baseline_id?: string
          business_id?: string
          created_at?: string
          created_by?: string
          id?: string
          proposal?: Json
          restores_run_id?: string | null
          source_snapshot?: Json
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "account_organization_versions_baseline_id_business_id_ad_a_fkey"
            columns: ["baseline_id", "business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "account_organization_baselines"
            referencedColumns: ["id", "business_id", "ad_account_id"]
          },
          {
            foreignKeyName: "account_organization_versions_restores_run_id_business_id_fkey"
            columns: ["restores_run_id", "business_id"]
            isOneToOne: false
            referencedRelation: "organization_rename_runs"
            referencedColumns: ["id", "business_id"]
          },
        ]
      }
      account_sync_jobs: {
        Row: {
          actual_end_date: string | null
          actual_start_date: string | null
          ad_account_id: string
          ads_synced: number
          adsets_synced: number
          business_id: string
          campaigns_synced: number
          created_at: string
          creatives_synced: number
          error_message: string | null
          finished_at: string | null
          id: string
          lease_expires_at: string | null
          lease_generation: number
          metadata: Json
          not_before: string
          performance_rows_synced: number
          platform_integration_id: string
          priority: number
          requested_end_date: string | null
          requested_start_date: string | null
          started_at: string | null
          status: string
          sync_type: string
          updated_at: string
        }
        Insert: {
          actual_end_date?: string | null
          actual_start_date?: string | null
          ad_account_id: string
          ads_synced?: number
          adsets_synced?: number
          business_id: string
          campaigns_synced?: number
          created_at?: string
          creatives_synced?: number
          error_message?: string | null
          finished_at?: string | null
          id?: string
          lease_expires_at?: string | null
          lease_generation?: number
          metadata?: Json
          not_before?: string
          performance_rows_synced?: number
          platform_integration_id: string
          priority?: number
          requested_end_date?: string | null
          requested_start_date?: string | null
          started_at?: string | null
          status?: string
          sync_type: string
          updated_at?: string
        }
        Update: {
          actual_end_date?: string | null
          actual_start_date?: string | null
          ad_account_id?: string
          ads_synced?: number
          adsets_synced?: number
          business_id?: string
          campaigns_synced?: number
          created_at?: string
          creatives_synced?: number
          error_message?: string | null
          finished_at?: string | null
          id?: string
          lease_expires_at?: string | null
          lease_generation?: number
          metadata?: Json
          not_before?: string
          performance_rows_synced?: number
          platform_integration_id?: string
          priority?: number
          requested_end_date?: string | null
          requested_start_date?: string | null
          started_at?: string | null
          status?: string
          sync_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_sync_jobs_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_sync_jobs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_sync_jobs_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      account_sync_resources: {
        Row: {
          ad_account_id: string
          availability: string
          business_id: string
          coverage_end: string | null
          coverage_start: string | null
          failures: number
          kind: string
          last_attempt_at: string | null
          last_job_id: string | null
          last_success_at: string | null
          not_before: string
          pending: boolean
          platform_integration_id: string
          priority: number
          query: Json
          requested_at: string
          resource_key: string
          revision: number
        }
        Insert: {
          ad_account_id: string
          availability?: string
          business_id: string
          coverage_end?: string | null
          coverage_start?: string | null
          failures?: number
          kind: string
          last_attempt_at?: string | null
          last_job_id?: string | null
          last_success_at?: string | null
          not_before?: string
          pending?: boolean
          platform_integration_id: string
          priority?: number
          query: Json
          requested_at?: string
          resource_key: string
          revision?: number
        }
        Update: {
          ad_account_id?: string
          availability?: string
          business_id?: string
          coverage_end?: string | null
          coverage_start?: string | null
          failures?: number
          kind?: string
          last_attempt_at?: string | null
          last_job_id?: string | null
          last_success_at?: string | null
          not_before?: string
          pending?: boolean
          platform_integration_id?: string
          priority?: number
          query?: Json
          requested_at?: string
          resource_key?: string
          revision?: number
        }
        Relationships: [
          {
            foreignKeyName: "account_sync_resources_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_sync_resources_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_sync_resources_last_job_id_fkey"
            columns: ["last_job_id"]
            isOneToOne: false
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "account_sync_resources_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      account_sync_staging: {
        Row: {
          chunk: number
          created_at: string
          generation: number
          job_id: string
          rows: Json
        }
        Insert: {
          chunk: number
          created_at?: string
          generation: number
          job_id: string
          rows: Json
        }
        Update: {
          chunk?: number
          created_at?: string
          generation?: number
          job_id?: string
          rows?: Json
        }
        Relationships: [
          {
            foreignKeyName: "account_sync_staging_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_account_performance_monthly: {
        Row: {
          ad_account_id: string
          calls: number
          clicks: number
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string
          ctr: number | null
          frequency: number | null
          impressions: number
          inline_link_clicks: number
          leads: number
          messages: number
          month_start: string
          reach: number
          spend: number
          updated_at: string
        }
        Insert: {
          ad_account_id: string
          calls?: number
          clicks?: number
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          frequency?: number | null
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          month_start: string
          reach?: number
          spend?: number
          updated_at?: string
        }
        Update: {
          ad_account_id?: string
          calls?: number
          clicks?: number
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          frequency?: number | null
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          month_start?: string
          reach?: number
          spend?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_account_performance_monthly_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_account_sync_state: {
        Row: {
          active_until: string | null
          ad_account_id: string
          created_at: string
          dimensions_synced_at: string | null
          first_activity_date: string | null
          first_full_sync_at: string | null
          first_full_sync_completed: boolean
          has_meaningful_history: boolean
          historical_data_available: boolean
          id: string
          insights_synced_through: string | null
          last_failed_sync_job_id: string | null
          last_incremental_sync_at: string | null
          last_successful_sync_job_id: string | null
          last_visit_sync_check_day: string | null
          latest_activity_date: string | null
          updated_at: string
        }
        Insert: {
          active_until?: string | null
          ad_account_id: string
          created_at?: string
          dimensions_synced_at?: string | null
          first_activity_date?: string | null
          first_full_sync_at?: string | null
          first_full_sync_completed?: boolean
          has_meaningful_history?: boolean
          historical_data_available?: boolean
          id?: string
          insights_synced_through?: string | null
          last_failed_sync_job_id?: string | null
          last_incremental_sync_at?: string | null
          last_successful_sync_job_id?: string | null
          last_visit_sync_check_day?: string | null
          latest_activity_date?: string | null
          updated_at?: string
        }
        Update: {
          active_until?: string | null
          ad_account_id?: string
          created_at?: string
          dimensions_synced_at?: string | null
          first_activity_date?: string | null
          first_full_sync_at?: string | null
          first_full_sync_completed?: boolean
          has_meaningful_history?: boolean
          historical_data_available?: boolean
          id?: string
          insights_synced_through?: string | null
          last_failed_sync_job_id?: string | null
          last_incremental_sync_at?: string | null
          last_successful_sync_job_id?: string | null
          last_visit_sync_check_day?: string | null
          latest_activity_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_account_sync_state_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: true
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_account_sync_state_last_failed_sync_job_id_fkey"
            columns: ["last_failed_sync_job_id"]
            isOneToOne: false
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_account_sync_state_last_successful_sync_job_id_fkey"
            columns: ["last_successful_sync_job_id"]
            isOneToOne: false
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_accounts: {
        Row: {
          business_id: string
          created_at: string
          currency_code: string | null
          external_account_id: string
          id: string
          last_synced: string | null
          name: string | null
          platform_id: string
          status: string | null
          timezone: string | null
          updated_at: string
        }
        Insert: {
          business_id: string
          created_at?: string
          currency_code?: string | null
          external_account_id: string
          id?: string
          last_synced?: string | null
          name?: string | null
          platform_id: string
          status?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          currency_code?: string | null
          external_account_id?: string
          id?: string
          last_synced?: string | null
          name?: string | null
          platform_id?: string
          status?: string | null
          timezone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_accounts_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_audience_breakdowns_summary: {
        Row: {
          ad_account_id: string
          breakdown_type: string
          calls: number | null
          clicks: number
          created_at: string
          currency_code: string | null
          dimension_1_key: string
          dimension_1_value: string
          dimension_2_key: string
          dimension_2_value: string
          entity_id: string
          entity_level: string
          first_day: string | null
          impression_device: string | null
          impressions: number
          inline_link_clicks: number
          last_day: string | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_position: string | null
          publisher_platform: string | null
          reach: number | null
          source: string
          spend: number
          synced_at: string | null
          updated_at: string
        }
        Insert: {
          ad_account_id: string
          breakdown_type: string
          calls?: number | null
          clicks?: number
          created_at?: string
          currency_code?: string | null
          dimension_1_key: string
          dimension_1_value: string
          dimension_2_key?: string
          dimension_2_value?: string
          entity_id: string
          entity_level: string
          first_day?: string | null
          impression_device?: string | null
          impressions?: number
          inline_link_clicks?: number
          last_day?: string | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          platform_position?: string | null
          publisher_platform?: string | null
          reach?: number | null
          source?: string
          spend?: number
          synced_at?: string | null
          updated_at?: string
        }
        Update: {
          ad_account_id?: string
          breakdown_type?: string
          calls?: number | null
          clicks?: number
          created_at?: string
          currency_code?: string | null
          dimension_1_key?: string
          dimension_1_value?: string
          dimension_2_key?: string
          dimension_2_value?: string
          entity_id?: string
          entity_level?: string
          first_day?: string | null
          impression_device?: string | null
          impressions?: number
          inline_link_clicks?: number
          last_day?: string | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          platform_position?: string | null
          publisher_platform?: string | null
          reach?: number | null
          source?: string
          spend?: number
          synced_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_audience_breakdowns_summary_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
        ]
      }
      ad_creatives: {
        Row: {
          ad_account_id: string
          asset_feed_spec: Json
          business_id: string
          created_at: string
          creative_type: string | null
          cta_type: string | null
          description: string | null
          headline: string | null
          id: string
          image_hash: string | null
          image_url: string | null
          instagram_actor_id: string | null
          link_url: string | null
          name: string | null
          object_story_id: string | null
          object_story_spec: Json
          page_id: string | null
          platform_creative_id: string
          platform_integration_id: string | null
          primary_text: string | null
          raw: Json
          thumbnail_url: string | null
          updated_at: string
          video_id: string | null
        }
        Insert: {
          ad_account_id: string
          asset_feed_spec?: Json
          business_id: string
          created_at?: string
          creative_type?: string | null
          cta_type?: string | null
          description?: string | null
          headline?: string | null
          id?: string
          image_hash?: string | null
          image_url?: string | null
          instagram_actor_id?: string | null
          link_url?: string | null
          name?: string | null
          object_story_id?: string | null
          object_story_spec?: Json
          page_id?: string | null
          platform_creative_id: string
          platform_integration_id?: string | null
          primary_text?: string | null
          raw?: Json
          thumbnail_url?: string | null
          updated_at?: string
          video_id?: string | null
        }
        Update: {
          ad_account_id?: string
          asset_feed_spec?: Json
          business_id?: string
          created_at?: string
          creative_type?: string | null
          cta_type?: string | null
          description?: string | null
          headline?: string | null
          id?: string
          image_hash?: string | null
          image_url?: string | null
          instagram_actor_id?: string | null
          link_url?: string | null
          name?: string | null
          object_story_id?: string | null
          object_story_spec?: Json
          page_id?: string | null
          platform_creative_id?: string
          platform_integration_id?: string | null
          primary_text?: string | null
          raw?: Json
          thumbnail_url?: string | null
          updated_at?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_creatives_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_creatives_business_account_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "ad_creatives_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_creatives_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_entities: {
        Row: {
          ad_account_id: string
          adset_id: string | null
          business_id: string
          campaign_id: string | null
          created_at: string
          created_time: string | null
          creative_external_id: string | null
          entity_level: string
          external_id: string
          id: string
          name: string | null
          objective: string | null
          optimization_goal: string | null
          parent_external_id: string | null
          parent_id: string | null
          platform_id: string
          platform_integration_id: string | null
          raw: Json
          status: string | null
          updated_at: string
          updated_time: string | null
        }
        Insert: {
          ad_account_id: string
          adset_id?: string | null
          business_id: string
          campaign_id?: string | null
          created_at?: string
          created_time?: string | null
          creative_external_id?: string | null
          entity_level: string
          external_id: string
          id?: string
          name?: string | null
          objective?: string | null
          optimization_goal?: string | null
          parent_external_id?: string | null
          parent_id?: string | null
          platform_id: string
          platform_integration_id?: string | null
          raw?: Json
          status?: string | null
          updated_at?: string
          updated_time?: string | null
        }
        Update: {
          ad_account_id?: string
          adset_id?: string | null
          business_id?: string
          campaign_id?: string | null
          created_at?: string
          created_time?: string | null
          creative_external_id?: string | null
          entity_level?: string
          external_id?: string
          id?: string
          name?: string | null
          objective?: string | null
          optimization_goal?: string | null
          parent_external_id?: string | null
          parent_id?: string | null
          platform_id?: string
          platform_integration_id?: string | null
          raw?: Json
          status?: string | null
          updated_at?: string
          updated_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_business_account_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "ad_entities_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_entity_performance_daily: {
        Row: {
          ad_account_id: string
          calls: number
          clicks: number
          created_at: string
          currency_code: string | null
          day: string
          entity_id: string
          entity_level: string
          impressions: number
          inline_link_clicks: number
          leads: number
          messages: number
          objective: string | null
          reach: number | null
          source: string
          spend: number
          status: string | null
          updated_at: string
        }
        Insert: {
          ad_account_id: string
          calls?: number
          clicks?: number
          created_at?: string
          currency_code?: string | null
          day: string
          entity_id: string
          entity_level: string
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          objective?: string | null
          reach?: number | null
          source?: string
          spend?: number
          status?: string | null
          updated_at?: string
        }
        Update: {
          ad_account_id?: string
          calls?: number
          clicks?: number
          created_at?: string
          currency_code?: string | null
          day?: string
          entity_id?: string
          entity_level?: string
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          objective?: string | null
          reach?: number | null
          source?: string
          spend?: number
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_daily_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
        ]
      }
      ad_entity_performance_hourly: {
        Row: {
          ad_account_id: string
          calls: number
          clicks: number
          cpc: number | null
          cpm: number | null
          created_at: string
          ctr: number | null
          currency_code: string | null
          day: string
          day_of_week: number | null
          entity_id: string
          entity_level: string
          hour_of_day: number
          impressions: number
          inline_link_clicks: number
          leads: number
          messages: number
          objective: string | null
          reach: number | null
          source: string
          spend: number
          updated_at: string
          week_start: string | null
        }
        Insert: {
          ad_account_id: string
          calls?: number
          clicks?: number
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          currency_code?: string | null
          day: string
          day_of_week?: number | null
          entity_id: string
          entity_level: string
          hour_of_day: number
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          objective?: string | null
          reach?: number | null
          source?: string
          spend?: number
          updated_at?: string
          week_start?: string | null
        }
        Update: {
          ad_account_id?: string
          calls?: number
          clicks?: number
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          currency_code?: string | null
          day?: string
          day_of_week?: number | null
          entity_id?: string
          entity_level?: string
          hour_of_day?: number
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          objective?: string | null
          reach?: number | null
          source?: string
          spend?: number
          updated_at?: string
          week_start?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_hourly_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
        ]
      }
      ad_entity_performance_monthly: {
        Row: {
          ad_account_id: string
          calls: number
          clicks: number
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string
          ctr: number | null
          entity_id: string
          entity_level: string
          frequency: number | null
          impressions: number
          inline_link_clicks: number
          leads: number
          messages: number
          month_start: string
          reach: number
          spend: number
          updated_at: string
        }
        Insert: {
          ad_account_id: string
          calls?: number
          clicks?: number
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          entity_id: string
          entity_level: string
          frequency?: number | null
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          month_start: string
          reach?: number
          spend?: number
          updated_at?: string
        }
        Update: {
          ad_account_id?: string
          calls?: number
          clicks?: number
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          entity_id?: string
          entity_level?: string
          frequency?: number | null
          impressions?: number
          inline_link_clicks?: number
          leads?: number
          messages?: number
          month_start?: string
          reach?: number
          spend?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_monthly_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_monthly_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
        ]
      }
      ad_entity_performance_summary: {
        Row: {
          ad_account_id: string
          best_day: string | null
          calls: number
          clicks: number
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string
          ctr: number | null
          entity_id: string
          entity_level: string
          first_day: string | null
          frequency: number | null
          history_status: string
          impressions: number
          inline_link_clicks: number
          last_day: string | null
          leads: number
          messages: number
          reach: number | null
          spend: number
          summary_source: string
          synced_at: string | null
          updated_at: string
          worst_day: string | null
        }
        Insert: {
          ad_account_id: string
          best_day?: string | null
          calls?: number
          clicks?: number
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          entity_id: string
          entity_level: string
          first_day?: string | null
          frequency?: number | null
          history_status?: string
          impressions?: number
          inline_link_clicks?: number
          last_day?: string | null
          leads?: number
          messages?: number
          reach?: number | null
          spend?: number
          summary_source?: string
          synced_at?: string | null
          updated_at?: string
          worst_day?: string | null
        }
        Update: {
          ad_account_id?: string
          best_day?: string | null
          calls?: number
          clicks?: number
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string
          ctr?: number | null
          entity_id?: string
          entity_level?: string
          first_day?: string | null
          frequency?: number | null
          history_status?: string
          impressions?: number
          inline_link_clicks?: number
          last_day?: string | null
          leads?: number
          messages?: number
          reach?: number | null
          spend?: number
          summary_source?: string
          synced_at?: string | null
          updated_at?: string
          worst_day?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_summary_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
        ]
      }
      ad_lifecycle_acknowledgements: {
        Row: {
          acknowledged_at: string
          event_id: string
          user_id: string
        }
        Insert: {
          acknowledged_at?: string
          event_id: string
          user_id: string
        }
        Update: {
          acknowledged_at?: string
          event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_lifecycle_acknowledgements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "ad_lifecycle_events"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_lifecycle_briefs: {
        Row: {
          created_at: string
          event_id: string
          id: string
          payload: Json
          revision: number
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          payload: Json
          revision: number
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          payload?: Json
          revision?: number
        }
        Relationships: [
          {
            foreignKeyName: "ad_lifecycle_briefs_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "ad_lifecycle_events"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_lifecycle_events: {
        Row: {
          ad_account_id: string
          affected_ids: string[]
          after_id: string
          before_id: string | null
          business_id: string
          created_at: string
          event_key: string
          explanation: string
          id: string
          kind: string
          provenance: string
          root_id: string
        }
        Insert: {
          ad_account_id: string
          affected_ids: string[]
          after_id: string
          before_id?: string | null
          business_id: string
          created_at?: string
          event_key: string
          explanation: string
          id?: string
          kind: string
          provenance?: string
          root_id: string
        }
        Update: {
          ad_account_id?: string
          affected_ids?: string[]
          after_id?: string
          before_id?: string | null
          business_id?: string
          created_at?: string
          event_key?: string
          explanation?: string
          id?: string
          kind?: string
          provenance?: string
          root_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_lifecycle_events_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_lifecycle_events_after_id_fkey"
            columns: ["after_id"]
            isOneToOne: false
            referencedRelation: "ad_lifecycle_observations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_lifecycle_events_before_id_fkey"
            columns: ["before_id"]
            isOneToOne: false
            referencedRelation: "ad_lifecycle_observations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_lifecycle_events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_lifecycle_observations: {
        Row: {
          ad_account_id: string
          business_id: string
          entities: Json
          id: string
          job_id: string | null
          observed_at: string
        }
        Insert: {
          ad_account_id: string
          business_id: string
          entities: Json
          id?: string
          job_id?: string | null
          observed_at?: string
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          entities?: Json
          id?: string
          job_id?: string | null
          observed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ad_lifecycle_observations_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_lifecycle_observations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_lifecycle_observations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: true
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_conversations: {
        Row: {
          ad_account_id: string
          business_id: string
          generation: string
          id: string
          lock_id: string | null
          locked_until: string | null
          revision: number
          state: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          ad_account_id: string
          business_id: string
          generation?: string
          id?: string
          lock_id?: string | null
          locked_until?: string | null
          revision?: number
          state?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          generation?: string
          id?: string
          lock_id?: string | null
          locked_until?: string | null
          revision?: number
          state?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_conversations_business_id_ad_account_id_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "assistant_conversations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assistant_usage: {
        Row: {
          business_id: string
          cached_tokens: number
          conversation_id: string
          created_at: string
          estimated_usd: number | null
          generation: string
          id: string
          input_tokens: number
          model: string | null
          output_tokens: number
          reserved_tokens: number
          status: string
        }
        Insert: {
          business_id: string
          cached_tokens?: number
          conversation_id: string
          created_at?: string
          estimated_usd?: number | null
          generation: string
          id: string
          input_tokens?: number
          model?: string | null
          output_tokens?: number
          reserved_tokens: number
          status?: string
        }
        Update: {
          business_id?: string
          cached_tokens?: number
          conversation_id?: string
          created_at?: string
          estimated_usd?: number | null
          generation?: string
          id?: string
          input_tokens?: number
          model?: string | null
          output_tokens?: number
          reserved_tokens?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "assistant_usage_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assistant_usage_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "assistant_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      audience_snapshot_batches: {
        Row: {
          ad_account_id: string
          business_id: string
          completeness: string
          coverage_end: string | null
          coverage_start: string | null
          id: string
          job_id: string | null
          published_at: string
          query: Json
          resource_key: string
          row_count: number
        }
        Insert: {
          ad_account_id: string
          business_id: string
          completeness: string
          coverage_end?: string | null
          coverage_start?: string | null
          id?: string
          job_id?: string | null
          published_at?: string
          query: Json
          resource_key: string
          row_count: number
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          completeness?: string
          coverage_end?: string | null
          coverage_start?: string | null
          id?: string
          job_id?: string | null
          published_at?: string
          query?: Json
          resource_key?: string
          row_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "audience_snapshot_batches_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audience_snapshot_batches_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audience_snapshot_batches_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: true
            referencedRelation: "account_sync_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      audience_snapshot_rows: {
        Row: {
          batch_id: string
          data: Json
          row_number: number
        }
        Insert: {
          batch_id: string
          data: Json
          row_number: number
        }
        Update: {
          batch_id?: string
          data?: Json
          row_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "audience_snapshot_rows_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "audience_snapshot_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      business_data_policies: {
        Row: {
          allow_ad_level_audience: boolean
          allow_ad_level_hourly: boolean
          allowed_breakdowns: string[]
          audience_history_days: number
          business_id: string
          created_at: string
          daily_history_days: number
          hourly_history_days: number
          id: string
          manual_refresh_limit_per_day: number
          max_ad_accounts: number
          plan_key: string
          updated_at: string
        }
        Insert: {
          allow_ad_level_audience?: boolean
          allow_ad_level_hourly?: boolean
          allowed_breakdowns?: string[]
          audience_history_days?: number
          business_id: string
          created_at?: string
          daily_history_days?: number
          hourly_history_days?: number
          id?: string
          manual_refresh_limit_per_day?: number
          max_ad_accounts?: number
          plan_key?: string
          updated_at?: string
        }
        Update: {
          allow_ad_level_audience?: boolean
          allow_ad_level_hourly?: boolean
          allowed_breakdowns?: string[]
          audience_history_days?: number
          business_id?: string
          created_at?: string
          daily_history_days?: number
          hourly_history_days?: number
          id?: string
          manual_refresh_limit_per_day?: number
          max_ad_accounts?: number
          plan_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_data_policies_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      business_profiles: {
        Row: {
          ad_goals: string[] | null
          average_customer_value: string | null
          booking_link: string | null
          business_location: string | null
          business_name: string
          contact_methods: string[]
          created_at: string
          customer_radius: string | null
          description: string | null
          field_sources: Json
          id: string
          industry: string | null
          lead_quality_signal: string | null
          lead_type: string | null
          location_city: string | null
          location_country: string | null
          location_mode: string | null
          location_postal_code: string | null
          location_region: string | null
          location_street: string | null
          meta_ads_status: string | null
          meta_page_id: string | null
          meta_page_instagram_account_id: string | null
          meta_page_instagram_account_name: string | null
          meta_page_instagram_account_picture_url: string | null
          meta_page_instagram_account_username: string | null
          meta_page_name: string | null
          meta_page_picture_url: string | null
          monthly_budget: string | null
          most_valuable_service: string | null
          onboarding_completed: boolean
          onboarding_completed_at: string | null
          onboarding_step: number
          organization_id: string | null
          page_phone: string | null
          preferred_contact_method: string | null
          preferred_platforms: string[] | null
          primary_goal: string | null
          promoted_services: string[] | null
          recommendation_style: string | null
          safety_preference: string | null
          target_cost_per_lead: string | null
          updated_at: string
          watch_signals: string[] | null
          website: string | null
          whatsapp_number: string | null
          whatsapp_number_source: string | null
          whatsapp_setup_completed: boolean
        }
        Insert: {
          ad_goals?: string[] | null
          average_customer_value?: string | null
          booking_link?: string | null
          business_location?: string | null
          business_name: string
          contact_methods?: string[]
          created_at?: string
          customer_radius?: string | null
          description?: string | null
          field_sources?: Json
          id?: string
          industry?: string | null
          lead_quality_signal?: string | null
          lead_type?: string | null
          location_city?: string | null
          location_country?: string | null
          location_mode?: string | null
          location_postal_code?: string | null
          location_region?: string | null
          location_street?: string | null
          meta_ads_status?: string | null
          meta_page_id?: string | null
          meta_page_instagram_account_id?: string | null
          meta_page_instagram_account_name?: string | null
          meta_page_instagram_account_picture_url?: string | null
          meta_page_instagram_account_username?: string | null
          meta_page_name?: string | null
          meta_page_picture_url?: string | null
          monthly_budget?: string | null
          most_valuable_service?: string | null
          onboarding_completed?: boolean
          onboarding_completed_at?: string | null
          onboarding_step?: number
          organization_id?: string | null
          page_phone?: string | null
          preferred_contact_method?: string | null
          preferred_platforms?: string[] | null
          primary_goal?: string | null
          promoted_services?: string[] | null
          recommendation_style?: string | null
          safety_preference?: string | null
          target_cost_per_lead?: string | null
          updated_at?: string
          watch_signals?: string[] | null
          website?: string | null
          whatsapp_number?: string | null
          whatsapp_number_source?: string | null
          whatsapp_setup_completed?: boolean
        }
        Update: {
          ad_goals?: string[] | null
          average_customer_value?: string | null
          booking_link?: string | null
          business_location?: string | null
          business_name?: string
          contact_methods?: string[]
          created_at?: string
          customer_radius?: string | null
          description?: string | null
          field_sources?: Json
          id?: string
          industry?: string | null
          lead_quality_signal?: string | null
          lead_type?: string | null
          location_city?: string | null
          location_country?: string | null
          location_mode?: string | null
          location_postal_code?: string | null
          location_region?: string | null
          location_street?: string | null
          meta_ads_status?: string | null
          meta_page_id?: string | null
          meta_page_instagram_account_id?: string | null
          meta_page_instagram_account_name?: string | null
          meta_page_instagram_account_picture_url?: string | null
          meta_page_instagram_account_username?: string | null
          meta_page_name?: string | null
          meta_page_picture_url?: string | null
          monthly_budget?: string | null
          most_valuable_service?: string | null
          onboarding_completed?: boolean
          onboarding_completed_at?: string | null
          onboarding_step?: number
          organization_id?: string | null
          page_phone?: string | null
          preferred_contact_method?: string | null
          preferred_platforms?: string[] | null
          primary_goal?: string | null
          promoted_services?: string[] | null
          recommendation_style?: string | null
          safety_preference?: string | null
          target_cost_per_lead?: string | null
          updated_at?: string
          watch_signals?: string[] | null
          website?: string | null
          whatsapp_number?: string | null
          whatsapp_number_source?: string | null
          whatsapp_setup_completed?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "business_profiles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_queue_items: {
        Row: {
          ad_account_id: string
          business_id: string
          campaign_draft_id: string | null
          child_blueprints_json: Json
          completed_at: string | null
          created_at: string
          created_by_user_id: string | null
          description: string | null
          destination_href: string | null
          dismissed_at: string | null
          due_date: string | null
          id: string
          item_type: string
          materialized_from_blueprint_key: string | null
          parent_queue_item_id: string | null
          payload_json: Json
          platform_integration_id: string
          priority: string
          scheduled_for: string | null
          source_signal_id: string | null
          source_type: string
          status: string
          title: string
          updated_at: string
          updated_by_user_id: string | null
          workflow_key: string | null
        }
        Insert: {
          ad_account_id: string
          business_id: string
          campaign_draft_id?: string | null
          child_blueprints_json?: Json
          completed_at?: string | null
          created_at?: string
          created_by_user_id?: string | null
          description?: string | null
          destination_href?: string | null
          dismissed_at?: string | null
          due_date?: string | null
          id?: string
          item_type: string
          materialized_from_blueprint_key?: string | null
          parent_queue_item_id?: string | null
          payload_json?: Json
          platform_integration_id: string
          priority?: string
          scheduled_for?: string | null
          source_signal_id?: string | null
          source_type?: string
          status?: string
          title: string
          updated_at?: string
          updated_by_user_id?: string | null
          workflow_key?: string | null
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          campaign_draft_id?: string | null
          child_blueprints_json?: Json
          completed_at?: string | null
          created_at?: string
          created_by_user_id?: string | null
          description?: string | null
          destination_href?: string | null
          dismissed_at?: string | null
          due_date?: string | null
          id?: string
          item_type?: string
          materialized_from_blueprint_key?: string | null
          parent_queue_item_id?: string | null
          payload_json?: Json
          platform_integration_id?: string
          priority?: string
          scheduled_for?: string | null
          source_signal_id?: string | null
          source_type?: string
          status?: string
          title?: string
          updated_at?: string
          updated_by_user_id?: string | null
          workflow_key?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "calendar_queue_items_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_items_campaign_draft_id_fkey"
            columns: ["campaign_draft_id"]
            isOneToOne: false
            referencedRelation: "campaign_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_items_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_items_parent_queue_item_id_fkey"
            columns: ["parent_queue_item_id"]
            isOneToOne: false
            referencedRelation: "calendar_queue_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_items_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_items_updated_by_user_id_fkey"
            columns: ["updated_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_queue_templates: {
        Row: {
          ad_account_id: string | null
          business_id: string
          created_at: string
          created_by_user_id: string | null
          description: string | null
          destination_href: string | null
          duration_minutes: number
          end_date: string | null
          id: string
          monthly_day: number | null
          payload_json: Json
          platform_integration_id: string | null
          recurrence_type: string
          start_date: string
          status: string
          template_type: string
          time_of_day: string
          title: string
          updated_at: string
          updated_by_user_id: string | null
          weekdays: number[]
        }
        Insert: {
          ad_account_id?: string | null
          business_id: string
          created_at?: string
          created_by_user_id?: string | null
          description?: string | null
          destination_href?: string | null
          duration_minutes?: number
          end_date?: string | null
          id?: string
          monthly_day?: number | null
          payload_json?: Json
          platform_integration_id?: string | null
          recurrence_type: string
          start_date: string
          status?: string
          template_type: string
          time_of_day: string
          title: string
          updated_at?: string
          updated_by_user_id?: string | null
          weekdays?: number[]
        }
        Update: {
          ad_account_id?: string | null
          business_id?: string
          created_at?: string
          created_by_user_id?: string | null
          description?: string | null
          destination_href?: string | null
          duration_minutes?: number
          end_date?: string | null
          id?: string
          monthly_day?: number | null
          payload_json?: Json
          platform_integration_id?: string | null
          recurrence_type?: string
          start_date?: string
          status?: string
          template_type?: string
          time_of_day?: string
          title?: string
          updated_at?: string
          updated_by_user_id?: string | null
          weekdays?: number[]
        }
        Relationships: [
          {
            foreignKeyName: "calendar_queue_templates_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_templates_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_templates_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_templates_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "calendar_queue_templates_updated_by_user_id_fkey"
            columns: ["updated_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_drafts: {
        Row: {
          ad_account_id: string
          business_id: string
          created_at: string
          created_by_user_id: string
          id: string
          payload_json: Json
          platform_integration_id: string
          review_notes: string | null
          source_action_id: string | null
          status: string
          title: string | null
          updated_at: string
          updated_by_user_id: string | null
          version: number
        }
        Insert: {
          ad_account_id: string
          business_id: string
          created_at?: string
          created_by_user_id: string
          id?: string
          payload_json?: Json
          platform_integration_id: string
          review_notes?: string | null
          source_action_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          updated_by_user_id?: string | null
          version?: number
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          created_at?: string
          created_by_user_id?: string
          id?: string
          payload_json?: Json
          platform_integration_id?: string
          review_notes?: string | null
          source_action_id?: string | null
          status?: string
          title?: string | null
          updated_at?: string
          updated_by_user_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "campaign_drafts_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_drafts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_drafts_created_by_user_id_fkey"
            columns: ["created_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_drafts_platform_integration_id_fkey"
            columns: ["platform_integration_id"]
            isOneToOne: false
            referencedRelation: "platform_integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_drafts_updated_by_user_id_fkey"
            columns: ["updated_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_api_budget_state: {
        Row: {
          bucket: string
          cooldown_until: string | null
          observed_at: string | null
          usage_percent: number | null
        }
        Insert: {
          bucket: string
          cooldown_until?: string | null
          observed_at?: string | null
          usage_percent?: number | null
        }
        Update: {
          bucket?: string
          cooldown_until?: string | null
          observed_at?: string | null
          usage_percent?: number | null
        }
        Relationships: []
      }
      meta_api_request_leases: {
        Row: {
          ad_account_id: string
          expires_at: string
          id: string
        }
        Insert: {
          ad_account_id: string
          expires_at: string
          id?: string
        }
        Update: {
          ad_account_id?: string
          expires_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_api_request_leases_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_webhook_events: {
        Row: {
          dedupe_key: string
          detail: Json
          external_account_id: string
          field: string
          id: string
          matched_accounts: number
          object_id: string | null
          object_level: string | null
          received_at: string
          sent_at: string | null
        }
        Insert: {
          dedupe_key: string
          detail?: Json
          external_account_id: string
          field: string
          id?: string
          matched_accounts?: number
          object_id?: string | null
          object_level?: string | null
          received_at?: string
          sent_at?: string | null
        }
        Update: {
          dedupe_key?: string
          detail?: Json
          external_account_id?: string
          field?: string
          id?: string
          matched_accounts?: number
          object_id?: string | null
          object_level?: string | null
          received_at?: string
          sent_at?: string | null
        }
        Relationships: []
      }
      meta_webhook_subscriptions: {
        Row: {
          ad_account_id: string
          business_id: string
          checked_at: string
          reason: string | null
          status: string
        }
        Insert: {
          ad_account_id: string
          business_id: string
          checked_at?: string
          reason?: string | null
          status: string
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          checked_at?: string
          reason?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "meta_webhook_subscriptions_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: true
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "meta_webhook_subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_delivery_log: {
        Row: {
          business_id: string
          channel: string
          created_at: string
          dedupe_key: string
          id: string
          payload_json: Json
          sent_at: string | null
          source_id: string | null
          source_type: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          business_id: string
          channel: string
          created_at?: string
          dedupe_key: string
          id?: string
          payload_json?: Json
          sent_at?: string | null
          source_id?: string | null
          source_type: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          channel?: string
          created_at?: string
          dedupe_key?: string
          id?: string
          payload_json?: Json
          sent_at?: string | null
          source_id?: string | null
          source_type?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_delivery_log_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_delivery_log_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          business_id: string
          created_at: string
          email_enabled: boolean
          id: string
          in_app_enabled: boolean
          min_severity: string
          quiet_hours_end: number | null
          quiet_hours_start: number | null
          report_ready_enabled: boolean
          time_zone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          business_id: string
          created_at?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          min_severity?: string
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          report_ready_enabled?: boolean
          time_zone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          min_severity?: string
          quiet_hours_end?: number | null
          quiet_hours_start?: number | null
          report_ready_enabled?: boolean
          time_zone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          business_id: string
          created_at: string
          dedupe_key: string | null
          id: string
          link: string | null
          message: string
          payload_json: Json
          read: boolean
          read_at: string | null
          severity: string
          source_id: string | null
          source_type: string
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          business_id: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          link?: string | null
          message: string
          payload_json?: Json
          read?: boolean
          read_at?: string | null
          severity?: string
          source_id?: string | null
          source_type?: string
          title: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          link?: string | null
          message?: string
          payload_json?: Json
          read?: boolean
          read_at?: string | null
          severity?: string
          source_id?: string | null
          source_type?: string
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      oauth_states: {
        Row: {
          business_id: string
          created_at: string
          expires_at: string
          id: string
          platform_id: string
          state: string
          user_id: string
        }
        Insert: {
          business_id: string
          created_at?: string
          expires_at?: string
          id?: string
          platform_id: string
          state: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          platform_id?: string
          state?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oauth_states_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oauth_states_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oauth_states_user_id_fkey1"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_memberships: {
        Row: {
          created_at: string
          id: string
          organization_id: string
          role: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          organization_id: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          organization_id?: string
          role?: Database["public"]["Enums"]["org_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_memberships_org_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_memberships_user_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_rename_approvals: {
        Row: {
          actor_id: string
          business_id: string
          created_at: string
          fingerprint: string
          id: string
          preview_id: string
          version_id: string
        }
        Insert: {
          actor_id: string
          business_id: string
          created_at?: string
          fingerprint: string
          id?: string
          preview_id: string
          version_id: string
        }
        Update: {
          actor_id?: string
          business_id?: string
          created_at?: string
          fingerprint?: string
          id?: string
          preview_id?: string
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_rename_approvals_preview_id_business_id_fkey"
            columns: ["preview_id", "business_id"]
            isOneToOne: false
            referencedRelation: "organization_rename_previews"
            referencedColumns: ["id", "business_id"]
          },
          {
            foreignKeyName: "organization_rename_approvals_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: true
            referencedRelation: "account_organization_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_rename_events: {
        Row: {
          actor_id: string
          business_id: string
          created_at: string
          event: Json
          id: number
          run_id: string
        }
        Insert: {
          actor_id: string
          business_id: string
          created_at?: string
          event: Json
          id?: never
          run_id: string
        }
        Update: {
          actor_id?: string
          business_id?: string
          created_at?: string
          event?: Json
          id?: never
          run_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_rename_events_run_id_business_id_fkey"
            columns: ["run_id", "business_id"]
            isOneToOne: false
            referencedRelation: "organization_rename_runs"
            referencedColumns: ["id", "business_id"]
          },
        ]
      }
      organization_rename_previews: {
        Row: {
          actor_id: string
          ad_account_id: string
          business_id: string
          changes: Json
          created_at: string
          expires_at: string
          fingerprint: string
          id: string
          restores_run_id: string | null
          simulated: boolean
          version_id: string
        }
        Insert: {
          actor_id: string
          ad_account_id: string
          business_id: string
          changes: Json
          created_at?: string
          expires_at?: string
          fingerprint: string
          id?: string
          restores_run_id?: string | null
          simulated: boolean
          version_id: string
        }
        Update: {
          actor_id?: string
          ad_account_id?: string
          business_id?: string
          changes?: Json
          created_at?: string
          expires_at?: string
          fingerprint?: string
          id?: string
          restores_run_id?: string | null
          simulated?: boolean
          version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_rename_previews_business_id_ad_account_id_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "organization_rename_previews_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_rename_previews_restores_run_id_business_id_fkey"
            columns: ["restores_run_id", "business_id"]
            isOneToOne: false
            referencedRelation: "organization_rename_runs"
            referencedColumns: ["id", "business_id"]
          },
          {
            foreignKeyName: "organization_rename_previews_version_id_business_id_ad_acc_fkey"
            columns: ["version_id", "business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "account_organization_versions"
            referencedColumns: ["id", "business_id", "ad_account_id"]
          },
          {
            foreignKeyName: "organization_rename_previews_version_id_fkey"
            columns: ["version_id"]
            isOneToOne: false
            referencedRelation: "account_organization_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_rename_runs: {
        Row: {
          active: boolean
          actor_id: string
          approval_id: string
          business_id: string
          created_at: string
          execution_deadline: string
          finished_at: string | null
          id: string
        }
        Insert: {
          active?: boolean
          actor_id: string
          approval_id: string
          business_id: string
          created_at?: string
          execution_deadline?: string
          finished_at?: string | null
          id?: string
        }
        Update: {
          active?: boolean
          actor_id?: string
          approval_id?: string
          business_id?: string
          created_at?: string
          execution_deadline?: string
          finished_at?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_rename_runs_approval_id_business_id_fkey"
            columns: ["approval_id", "business_id"]
            isOneToOne: false
            referencedRelation: "organization_rename_approvals"
            referencedColumns: ["id", "business_id"]
          },
        ]
      }
      organization_rename_simulation: {
        Row: {
          ad_account_id: string
          business_id: string
          entity_id: string
          state: Json
        }
        Insert: {
          ad_account_id: string
          business_id: string
          entity_id: string
          state: Json
        }
        Update: {
          ad_account_id?: string
          business_id?: string
          entity_id?: string
          state?: Json
        }
        Relationships: [
          {
            foreignKeyName: "organization_rename_simulation_business_id_ad_account_id_fkey"
            columns: ["business_id", "ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["business_id", "id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "organization_rename_simulation_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      organizations: {
        Row: {
          branding: Json
          created_at: string
          id: string
          is_active: boolean
          name: string
          primary_language: string
          type: Database["public"]["Enums"]["organization_type"]
          updated_at: string
        }
        Insert: {
          branding?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          primary_language?: string
          type: Database["public"]["Enums"]["organization_type"]
          updated_at?: string
        }
        Update: {
          branding?: Json
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          primary_language?: string
          type?: Database["public"]["Enums"]["organization_type"]
          updated_at?: string
        }
        Relationships: []
      }
      platform_integrations: {
        Row: {
          access_token_secret_id: string | null
          business_id: string
          connected_at: string | null
          connected_by_user_id: string | null
          created_at: string
          disconnected_at: string | null
          id: string
          integration_details: Json
          last_error: string | null
          last_synced_at: string | null
          platform_id: string
          refresh_token_secret_id: string | null
          scopes: string[]
          status: string
          token_expires_at: string | null
          updated_at: string
        }
        Insert: {
          access_token_secret_id?: string | null
          business_id: string
          connected_at?: string | null
          connected_by_user_id?: string | null
          created_at?: string
          disconnected_at?: string | null
          id?: string
          integration_details?: Json
          last_error?: string | null
          last_synced_at?: string | null
          platform_id: string
          refresh_token_secret_id?: string | null
          scopes?: string[]
          status?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Update: {
          access_token_secret_id?: string | null
          business_id?: string
          connected_at?: string | null
          connected_by_user_id?: string | null
          created_at?: string
          disconnected_at?: string | null
          id?: string
          integration_details?: Json
          last_error?: string | null
          last_synced_at?: string | null
          platform_id?: string
          refresh_token_secret_id?: string | null
          scopes?: string[]
          status?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "platform_integrations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_integrations_connected_by_user_id_fkey"
            columns: ["connected_by_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "platform_integrations_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
        ]
      }
      platforms: {
        Row: {
          api_info: Json
          created_at: string
          id: string
          is_enabled: boolean
          key: string
          name: string
          updated_at: string
        }
        Insert: {
          api_info?: Json
          created_at?: string
          id?: string
          is_enabled?: boolean
          key: string
          name: string
          updated_at?: string
        }
        Update: {
          api_info?: Json
          created_at?: string
          id?: string
          is_enabled?: boolean
          key?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      report_saved_views: {
        Row: {
          business_id: string
          created_at: string
          created_by: string
          id: string
          name: string
          query: string
          updated_at: string
        }
        Insert: {
          business_id: string
          created_at?: string
          created_by: string
          id?: string
          name: string
          query: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          query?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_saved_views_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      report_subscriptions: {
        Row: {
          business_id: string
          cadence: string
          created_at: string
          email_enabled: boolean
          id: string
          in_app_enabled: boolean
          is_enabled: boolean
          last_sent_at: string | null
          next_run_at: string | null
          time_zone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          business_id: string
          cadence?: string
          created_at?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          is_enabled?: boolean
          last_sent_at?: string | null
          next_run_at?: string | null
          time_zone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          cadence?: string
          created_at?: string
          email_enabled?: boolean
          id?: string
          in_app_enabled?: boolean
          is_enabled?: boolean
          last_sent_at?: string | null
          next_run_at?: string | null
          time_zone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          phone_number: string | null
          preferred_locale: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          first_name: string
          id: string
          last_name: string
          phone_number?: string | null
          preferred_locale?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          phone_number?: string | null
          preferred_locale?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      ad_dims: {
        Row: {
          ad_account_id: string | null
          adset_external_id: string | null
          adset_id: string | null
          campaign_id: string | null
          created_at: string | null
          created_time: string | null
          creative_id: string | null
          external_id: string | null
          id: string | null
          name: string | null
          raw: Json | null
          status: string | null
          updated_at: string | null
          updated_time: string | null
        }
        Insert: {
          ad_account_id?: string | null
          adset_external_id?: string | null
          adset_id?: string | null
          campaign_id?: string | null
          created_at?: string | null
          created_time?: string | null
          creative_id?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          raw?: Json | null
          status?: string | null
          updated_at?: string | null
          updated_time?: string | null
        }
        Update: {
          ad_account_id?: string | null
          adset_external_id?: string | null
          adset_id?: string | null
          campaign_id?: string | null
          created_at?: string | null
          created_time?: string | null
          creative_id?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          raw?: Json | null
          status?: string | null
          updated_at?: string | null
          updated_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      ad_entity_report_daily_v: {
        Row: {
          ad_account_id: string | null
          ad_external_id: string | null
          ad_id: string | null
          ad_name: string | null
          adset_external_id: string | null
          adset_id: string | null
          adset_name: string | null
          business_id: string | null
          calls: number | null
          campaign_external_id: string | null
          campaign_id: string | null
          campaign_name: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          currency_code: string | null
          day: string | null
          entity_external_id: string | null
          entity_id: string | null
          entity_level: string | null
          entity_name: string | null
          frequency: number | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_id: string | null
          reach: number | null
          results: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_performance_summary: {
        Row: {
          ad_account_id: string | null
          ad_id: string | null
          adset_id: string | null
          best_day: string | null
          calls: number | null
          campaign_id: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          first_day: string | null
          frequency: number | null
          history_status: string | null
          impressions: number | null
          inline_link_clicks: number | null
          last_day: string | null
          leads: number | null
          messages: number | null
          reach: number | null
          spend: number | null
          summary_source: string | null
          synced_at: string | null
          updated_at: string | null
          worst_day: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_adset_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      ads_performance_daily: {
        Row: {
          ad_id: string | null
          calls: number | null
          clicks: number | null
          created_at: string | null
          currency_code: string | null
          day: string | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          reach: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          ad_id?: string | null
          calls?: number | null
          clicks?: number | null
          created_at?: string | null
          currency_code?: string | null
          day?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          reach?: number | null
          source?: string | null
          spend?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          ad_id?: string | null
          calls?: number | null
          clicks?: number | null
          created_at?: string | null
          currency_code?: string | null
          day?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          reach?: number | null
          source?: string | null
          spend?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["ad_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      ad_set_plans: {
        Row: {
          ad_account_id: string
          adset_external_id: string
          adset_name: string | null
          business_id: string
          campaign_external_id: string
          created_at: string
          created_by_user_id: string | null
          currency_code: string
          daily_budget: number
          days: number
          end_day: string
          id: string
          start_day: string
          updated_at: string
          updated_by_user_id: string | null
          version: number
        }
        Insert: {
          ad_account_id: string
          adset_external_id: string
          adset_name?: string | null
          business_id: string
          campaign_external_id: string
          created_at?: string
          created_by_user_id?: string | null
          currency_code: string
          daily_budget: number
          days: number
          end_day: string
          id?: string
          start_day: string
          updated_at?: string
          updated_by_user_id?: string | null
          version?: number
        }
        Update: {
          ad_account_id?: string
          adset_external_id?: string
          adset_name?: string | null
          business_id?: string
          campaign_external_id?: string
          created_at?: string
          created_by_user_id?: string | null
          currency_code?: string
          daily_budget?: number
          days?: number
          end_day?: string
          id?: string
          start_day?: string
          updated_at?: string
          updated_by_user_id?: string | null
          version?: number
        }
        Relationships: [
          { foreignKeyName: "ad_set_plans_ad_account_id_fkey"; columns: ["ad_account_id"]; isOneToOne: false; referencedRelation: "ad_accounts"; referencedColumns: ["id"] },
          { foreignKeyName: "ad_set_plans_business_id_fkey"; columns: ["business_id"]; isOneToOne: false; referencedRelation: "business_profiles"; referencedColumns: ["id"] },
          { foreignKeyName: "ad_set_plans_created_by_user_id_fkey"; columns: ["created_by_user_id"]; isOneToOne: false; referencedRelation: "users"; referencedColumns: ["id"] },
          { foreignKeyName: "ad_set_plans_updated_by_user_id_fkey"; columns: ["updated_by_user_id"]; isOneToOne: false; referencedRelation: "users"; referencedColumns: ["id"] },
        ]
      }
      adset_dims: {
        Row: {
          ad_account_id: string | null
          campaign_external_id: string | null
          campaign_id: string | null
          created_at: string | null
          created_time: string | null
          external_id: string | null
          id: string | null
          name: string | null
          optimization_goal: string | null
          raw: Json | null
          status: string | null
          updated_at: string | null
          updated_time: string | null
        }
        Insert: {
          ad_account_id?: string | null
          campaign_external_id?: string | null
          campaign_id?: string | null
          created_at?: string | null
          created_time?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          optimization_goal?: string | null
          raw?: Json | null
          status?: string | null
          updated_at?: string | null
          updated_time?: string | null
        }
        Update: {
          ad_account_id?: string | null
          campaign_external_id?: string | null
          campaign_id?: string | null
          created_at?: string | null
          created_time?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          optimization_goal?: string | null
          raw?: Json | null
          status?: string | null
          updated_at?: string | null
          updated_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      adset_performance_summary: {
        Row: {
          ad_account_id: string | null
          adset_id: string | null
          best_day: string | null
          calls: number | null
          campaign_id: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          first_day: string | null
          frequency: number | null
          history_status: string | null
          impressions: number | null
          inline_link_clicks: number | null
          last_day: string | null
          leads: number | null
          messages: number | null
          reach: number | null
          spend: number | null
          summary_source: string | null
          synced_at: string | null
          updated_at: string | null
          worst_day: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      adsets_performance_daily: {
        Row: {
          adset_id: string | null
          calls: number | null
          clicks: number | null
          created_at: string | null
          currency_code: string | null
          day: string | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          reach: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          adset_id?: string | null
          calls?: number | null
          clicks?: number | null
          created_at?: string | null
          currency_code?: string | null
          day?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          reach?: number | null
          source?: string | null
          spend?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          adset_id?: string | null
          calls?: number | null
          clicks?: number | null
          created_at?: string | null
          currency_code?: string | null
          day?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          reach?: number | null
          source?: string | null
          spend?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["adset_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      campaign_dims: {
        Row: {
          ad_account_id: string | null
          created_at: string | null
          created_time: string | null
          external_id: string | null
          id: string | null
          name: string | null
          objective: string | null
          raw: Json | null
          status: string | null
          updated_at: string | null
          updated_time: string | null
        }
        Insert: {
          ad_account_id?: string | null
          created_at?: string | null
          created_time?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          objective?: string | null
          raw?: Json | null
          status?: string | null
          updated_at?: string | null
          updated_time?: string | null
        }
        Update: {
          ad_account_id?: string | null
          created_at?: string | null
          created_time?: string | null
          external_id?: string | null
          id?: string | null
          name?: string | null
          objective?: string | null
          raw?: Json | null
          status?: string | null
          updated_at?: string | null
          updated_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_performance_summary: {
        Row: {
          ad_account_id: string | null
          best_day: string | null
          calls: number | null
          campaign_id: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          first_day: string | null
          frequency: number | null
          history_status: string | null
          impressions: number | null
          inline_link_clicks: number | null
          last_day: string | null
          leads: number | null
          messages: number | null
          reach: number | null
          spend: number | null
          summary_source: string | null
          synced_at: string | null
          updated_at: string | null
          worst_day: string | null
        }
        Insert: {
          ad_account_id?: string | null
          best_day?: string | null
          calls?: number | null
          campaign_id?: string | null
          clicks?: number | null
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string | null
          ctr?: number | null
          first_day?: string | null
          frequency?: number | null
          history_status?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          last_day?: string | null
          leads?: number | null
          messages?: number | null
          reach?: number | null
          spend?: number | null
          summary_source?: string | null
          synced_at?: string | null
          updated_at?: string | null
          worst_day?: string | null
        }
        Update: {
          ad_account_id?: string | null
          best_day?: string | null
          calls?: number | null
          campaign_id?: string | null
          clicks?: number | null
          cost_per_result?: number | null
          cpc?: number | null
          cpm?: number | null
          created_at?: string | null
          ctr?: number | null
          first_day?: string | null
          frequency?: number | null
          history_status?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          last_day?: string | null
          leads?: number | null
          messages?: number | null
          reach?: number | null
          spend?: number | null
          summary_source?: string | null
          synced_at?: string | null
          updated_at?: string | null
          worst_day?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_summary_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_summary_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      campaigns_performance_daily: {
        Row: {
          calls: number | null
          campaign_id: string | null
          clicks: number | null
          created_at: string | null
          currency_code: string | null
          day: string | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          reach: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          calls?: number | null
          campaign_id?: string | null
          clicks?: number | null
          created_at?: string | null
          currency_code?: string | null
          day?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          reach?: number | null
          source?: string | null
          spend?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          calls?: number | null
          campaign_id?: string | null
          clicks?: number | null
          created_at?: string | null
          currency_code?: string | null
          day?: string | null
          impressions?: number | null
          inline_link_clicks?: number | null
          leads?: number | null
          messages?: number | null
          objective?: string | null
          reach?: number | null
          source?: string | null
          spend?: number | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_entity_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      meta_audience_breakdowns_daily: {
        Row: {
          actions_json: Json | null
          ad_account_id: string | null
          ad_id: string | null
          adset_id: string | null
          breakdown_type: string | null
          calls: number | null
          campaign_id: string | null
          clicks: number | null
          cost_per_action_type_json: Json | null
          created_at: string | null
          currency_code: string | null
          day: string | null
          dimension_1_key: string | null
          dimension_1_value: string | null
          dimension_2_key: string | null
          dimension_2_value: string | null
          entity_id: string | null
          entity_level: string | null
          first_day: string | null
          impression_device: string | null
          impressions: number | null
          inline_link_clicks: number | null
          last_day: string | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_position: string | null
          publisher_platform: string | null
          raw: Json | null
          reach: number | null
          source: string | null
          spend: number | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_audience_breakdowns_summary_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_audience_breakdowns_summary_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
        ]
      }
      meta_hourly_performance: {
        Row: {
          actions_json: Json | null
          ad_account_id: string | null
          ad_id: string | null
          adset_id: string | null
          advertiser_time_bucket: string | null
          calls: number | null
          campaign_id: string | null
          clicks: number | null
          cost_per_action_type_json: Json | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          currency_code: string | null
          day: string | null
          day_of_week: number | null
          entity_id: string | null
          entity_level: string | null
          hour_of_day: number | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          raw: Json | null
          reach: number | null
          source: string | null
          spend: number | null
          time_basis: string | null
          updated_at: string | null
          week_start: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entities_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "ad_entity_report_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "adset_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "campaign_dims"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_ad_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_adset_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_campaign_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "report_entity_daily_v"
            referencedColumns: ["entity_id"]
          },
          {
            foreignKeyName: "ad_entity_performance_hourly_scope_fkey"
            columns: ["entity_id", "ad_account_id", "entity_level"]
            isOneToOne: false
            referencedRelation: "ad_entities"
            referencedColumns: ["id", "ad_account_id", "entity_level"]
          },
        ]
      }
      report_ad_daily_v: {
        Row: {
          ad_account_id: string | null
          ad_external_id: string | null
          ad_id: string | null
          ad_name: string | null
          adset_external_id: string | null
          adset_id: string | null
          adset_name: string | null
          business_id: string | null
          calls: number | null
          campaign_external_id: string | null
          campaign_id: string | null
          campaign_name: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          currency_code: string | null
          day: string | null
          entity_external_id: string | null
          entity_id: string | null
          entity_level: string | null
          entity_name: string | null
          frequency: number | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_id: string | null
          reach: number | null
          results: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      report_adset_daily_v: {
        Row: {
          ad_account_id: string | null
          ad_external_id: string | null
          ad_id: string | null
          ad_name: string | null
          adset_external_id: string | null
          adset_id: string | null
          adset_name: string | null
          business_id: string | null
          calls: number | null
          campaign_external_id: string | null
          campaign_id: string | null
          campaign_name: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          currency_code: string | null
          day: string | null
          entity_external_id: string | null
          entity_id: string | null
          entity_level: string | null
          entity_name: string | null
          frequency: number | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_id: string | null
          reach: number | null
          results: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      report_campaign_daily_v: {
        Row: {
          ad_account_id: string | null
          ad_external_id: string | null
          ad_id: string | null
          ad_name: string | null
          adset_external_id: string | null
          adset_id: string | null
          adset_name: string | null
          business_id: string | null
          calls: number | null
          campaign_external_id: string | null
          campaign_id: string | null
          campaign_name: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          currency_code: string | null
          day: string | null
          entity_external_id: string | null
          entity_id: string | null
          entity_level: string | null
          entity_name: string | null
          frequency: number | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_id: string | null
          reach: number | null
          results: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      report_entity_daily_v: {
        Row: {
          ad_account_id: string | null
          ad_external_id: string | null
          ad_id: string | null
          ad_name: string | null
          adset_external_id: string | null
          adset_id: string | null
          adset_name: string | null
          business_id: string | null
          calls: number | null
          campaign_external_id: string | null
          campaign_id: string | null
          campaign_name: string | null
          clicks: number | null
          cost_per_result: number | null
          cpc: number | null
          cpm: number | null
          created_at: string | null
          ctr: number | null
          currency_code: string | null
          day: string | null
          entity_external_id: string | null
          entity_id: string | null
          entity_level: string | null
          entity_name: string | null
          frequency: number | null
          impressions: number | null
          inline_link_clicks: number | null
          leads: number | null
          messages: number | null
          objective: string | null
          platform_id: string | null
          reach: number | null
          results: number | null
          source: string | null
          spend: number | null
          status: string | null
          updated_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ad_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "business_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entities_platform_id_fkey"
            columns: ["platform_id"]
            isOneToOne: false
            referencedRelation: "platforms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ad_entity_performance_daily_ad_account_id_fkey"
            columns: ["ad_account_id"]
            isOneToOne: false
            referencedRelation: "ad_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      pending_insight_sources: {
        Args: { p_account: string; p_user: string }
        Returns: Json
      }
      acknowledge_insights: {
        Args: {
          p_account: string
          p_id: string
          p_token: string
          p_user: string
        }
        Returns: boolean
      }
      present_insights: {
        Args: {
          p_account: string
          p_business: string
          p_day: string
          p_expected: string | null
          p_fingerprint: string
          p_keys: string[]
          p_payload: Json
          p_token: string
          p_until: string | null
          p_urgent: boolean
          p_user: string
        }
        Returns: string | null
      }
      observe_insight_issues: {
        Args: {
          p_account: string
          p_at: string
          p_business: string
          p_issues: Json
          p_source: string
        }
        Returns: undefined
      }
      accept_calendar_queue_workflow: {
        Args: { p_queue_item_id: string; p_user_id?: string }
        Returns: {
          ad_account_id: string
          business_id: string
          campaign_draft_id: string | null
          child_blueprints_json: Json
          completed_at: string | null
          created_at: string
          created_by_user_id: string | null
          description: string | null
          destination_href: string | null
          dismissed_at: string | null
          due_date: string | null
          id: string
          item_type: string
          materialized_from_blueprint_key: string | null
          parent_queue_item_id: string | null
          payload_json: Json
          platform_integration_id: string
          priority: string
          scheduled_for: string | null
          source_signal_id: string | null
          source_type: string
          status: string
          title: string
          updated_at: string
          updated_by_user_id: string | null
          workflow_key: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "calendar_queue_items"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      admit_meta_read: { Args: { p_account: string }; Returns: string }
      assert_account_deletable: { Args: { p_user: string }; Returns: undefined }
      can_access_account: {
        Args: { p_ad_account_id: string }
        Returns: boolean
      }
      can_access_ad_account: {
        Args: { p_ad_account_id: string }
        Returns: boolean
      }
      can_access_business: { Args: { p_business_id: string }; Returns: boolean }
      can_manage_business: { Args: { p_business_id: string }; Returns: boolean }
      claim_account_resource: {
        Args: { p_job?: string }
        Returns: {
          actual_end_date: string | null
          actual_start_date: string | null
          ad_account_id: string
          ads_synced: number
          adsets_synced: number
          business_id: string
          campaigns_synced: number
          created_at: string
          creatives_synced: number
          error_message: string | null
          finished_at: string | null
          id: string
          lease_expires_at: string | null
          lease_generation: number
          metadata: Json
          not_before: string
          performance_rows_synced: number
          platform_integration_id: string
          priority: number
          requested_end_date: string | null
          requested_start_date: string | null
          started_at: string | null
          status: string
          sync_type: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_sync_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_account_sync_job: {
        Args: { allowed_sync_types?: string[]; target_job_id?: string }
        Returns: {
          actual_end_date: string | null
          actual_start_date: string | null
          ad_account_id: string
          ads_synced: number
          adsets_synced: number
          business_id: string
          campaigns_synced: number
          created_at: string
          creatives_synced: number
          error_message: string | null
          finished_at: string | null
          id: string
          lease_expires_at: string | null
          lease_generation: number
          metadata: Json
          not_before: string
          performance_rows_synced: number
          platform_integration_id: string
          priority: number
          requested_end_date: string | null
          requested_start_date: string | null
          started_at: string | null
          status: string
          sync_type: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_sync_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_assistant_turn: {
        Args: {
          p_account: string
          p_business: string
          p_business_requests: number
          p_business_tokens: number
          p_conversation_requests: number
          p_conversation_tokens: number
          p_lock: string
          p_minute: number
          p_revision: number
          p_tokens: number
          p_user: string
        }
        Returns: Json
      }
      claim_next_account_sync: {
        Args: { p_job?: string }
        Returns: {
          actual_end_date: string | null
          actual_start_date: string | null
          ad_account_id: string
          ads_synced: number
          adsets_synced: number
          business_id: string
          campaigns_synced: number
          created_at: string
          creatives_synced: number
          error_message: string | null
          finished_at: string | null
          id: string
          lease_expires_at: string | null
          lease_generation: number
          metadata: Json
          not_before: string
          performance_rows_synced: number
          platform_integration_id: string
          priority: number
          requested_end_date: string | null
          requested_start_date: string | null
          started_at: string | null
          status: string
          sync_type: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_sync_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      create_organization_with_owner: {
        Args: {
          org_name: string
          org_primary_language?: string
          org_type: Database["public"]["Enums"]["organization_type"]
        }
        Returns: string
      }
      enqueue_automatic_account_sync: {
        Args: {
          p_account: string
          p_allow_simulation?: boolean
          p_business: string
          p_integration: string
          p_lookback_days?: number
          p_source: string
          p_stale_minutes?: number
        }
        Returns: Json
      }
      ensure_onboarding_workspace: { Args: never; Returns: string }
      fail_account_resource: {
        Args: {
          p_generation: number
          p_job: string
          p_reason: string
          p_retry_seconds?: number
        }
        Returns: undefined
      }
      finish_meta_read: {
        Args: {
          p_account: string
          p_account_usage?: number
          p_app_usage?: number
          p_lease: string
          p_retry_seconds?: number
        }
        Returns: undefined
      }
      get_org_role: {
        Args: { p_organization_id: string }
        Returns: Database["public"]["Enums"]["org_role"]
      }
      get_platform_token: { Args: { secret_id: string }; Returns: string }
      get_report_breakdown_rows: {
        Args: {
          p_ad_account_ids: string[]
          p_adset_external_ids?: string[]
          p_campaign_external_ids?: string[]
          p_date_from: string
          p_date_to: string
          p_entity_external_ids?: string[]
          p_entity_level: string
        }
        Returns: {
          ad_account_id: string
          adset_external_id: string
          adset_name: string
          calls: number
          campaign_external_id: string
          campaign_name: string
          clicks: number
          currency_code: string
          end_date: string
          entity_external_id: string
          entity_id: string
          entity_level: string
          entity_name: string
          impressions: number
          inline_link_clicks: number
          leads: number
          messages: number
          objective: string
          reach: number
          spend: number
          start_date: string
          status: string
        }[]
      }
      get_report_metric_rows: {
        Args: {
          p_ad_account_ids: string[]
          p_adset_external_ids?: string[]
          p_campaign_external_ids?: string[]
          p_date_from: string
          p_date_to: string
          p_entity_external_ids?: string[]
          p_entity_level: string
        }
        Returns: {
          calls: number
          clicks: number
          currency_code: string
          day: string
          impressions: number
          inline_link_clicks: number
          leads: number
          messages: number
          reach: number
          spend: number
        }[]
      }
      invoke_process_calendar_queue_cron: { Args: never; Returns: undefined }
      invoke_process_meta_backfill_job: {
        Args: { target_job_id?: string }
        Returns: number
      }
      invoke_process_meta_backfill_jobs_cron: {
        Args: never
        Returns: undefined
      }
      is_admin: { Args: never; Returns: boolean }
      is_org_admin: { Args: { p_organization_id: string }; Returns: boolean }
      is_org_member: { Args: { p_organization_id: string }; Returns: boolean }
      maintenance_prune_operational_logs: { Args: never; Returns: Json }
      obj_code: { Args: { raw: string }; Returns: string }
      obj_label: { Args: { raw: string }; Returns: string }
      organizer_approve: {
        Args: {
          p_actor: string
          p_business: string
          p_fingerprint: string
          p_preview: string
        }
        Returns: string
      }
      organizer_assert_owner: {
        Args: { p_actor: string; p_business: string }
        Returns: undefined
      }
      organizer_claim: {
        Args: { p_actor: string; p_approval: string; p_business: string }
        Returns: Json
      }
      promote_account_resource: { Args: { p_account: string }; Returns: Json }
      prune_account_resources: { Args: never; Returns: undefined }
      publish_account_insights: {
        Args: {
          p_dataset: string
          p_generation: number
          p_job: string
          p_payload: Json
          p_since: string
          p_until: string
        }
        Returns: undefined
      }
      complete_account_events: {
        Args: { p_generation: number; p_job: string }
        Returns: number
      }
      publish_account_resource: {
        Args: { p_chunks: number; p_generation: number; p_job: string }
        Returns: number
      }
      publish_ad_lifecycle: {
        Args: {
          p_entities: Json
          p_events: Json
          p_generation: number
          p_job: string
          p_previous: string | null
        }
        Returns: string
      }
      delete_integration_secret: {
        Args: { p_integration: string; p_secret: string }
        Returns: boolean
      }
      delete_meta_connection_data: {
        Args: { p_business: string; p_integration: string }
        Returns: Json
      }
      record_whatsapp_message: {
        Args: {
          p_ad_external_id: string | null
          p_at: string
          p_contact_key: string
          p_contact_last4: string | null
          p_contact_name: string | null
          p_ctwa_clid: string | null
          p_direction: string
          p_message_key: string
          p_phone_number_id: string
        }
        Returns: Json
      }
      record_meta_webhook_event: {
        Args: {
          p_account: string
          p_detail: Json
          p_field: string
          p_key: string
          p_level?: string
          p_object?: string
          p_sent?: string
        }
        Returns: string
      }
      redeem_client_invite: {
        Args: { p_token_hash: string; p_user: string }
        Returns: string
      }
      renew_meta_read: {
        Args: {
          p_account: string
          p_account_usage?: number
          p_app_usage?: number
          p_lease: string
          p_retry_seconds?: number
        }
        Returns: boolean
      }
      request_account_resource: {
        Args: {
          p_account: string
          p_allow_simulation?: boolean
          p_business: string
          p_integration: string
          p_kind: string
          p_query: Json
        }
        Returns: Json
      }
      request_resource_followup: {
        Args: {
          p_account: string
          p_business: string
          p_integration: string
          p_job: string
          p_since: string
          p_until: string
        }
        Returns: {
          actual_end_date: string | null
          actual_start_date: string | null
          ad_account_id: string
          ads_synced: number
          adsets_synced: number
          business_id: string
          campaigns_synced: number
          created_at: string
          creatives_synced: number
          error_message: string | null
          finished_at: string | null
          id: string
          lease_expires_at: string | null
          lease_generation: number
          metadata: Json
          not_before: string
          performance_rows_synced: number
          platform_integration_id: string
          priority: number
          requested_end_date: string | null
          requested_start_date: string | null
          started_at: string | null
          status: string
          sync_type: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "account_sync_jobs"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      stage_account_resource: {
        Args: {
          p_chunk: number
          p_generation: number
          p_job: string
          p_rows: Json
        }
        Returns: undefined
      }
      store_platform_token: {
        Args: {
          secret_description?: string
          secret_name: string
          secret_value: string
        }
        Returns: string
      }
      upsert_platform_token: {
        Args: {
          secret_description?: string
          secret_name: string
          secret_value: string
        }
        Returns: string
      }
    }
    Enums: {
      business_role: "owner" | "admin" | "member"
      org_role: "owner" | "admin" | "member" | "viewer"
      organization_type: "agency" | "business"
      report_type: "weekly" | "monthly" | "custom"
    }
    CompositeTypes: {
      q_msg: {
        msg_id: number | null
        read_ct: number | null
        enqueued_at: string | null
        vt: string | null
        message: Json | null
      }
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
  ai: {
    Enums: {},
  },
  intelligence: {
    Enums: {},
  },
  public: {
    Enums: {
      business_role: ["owner", "admin", "member"],
      org_role: ["owner", "admin", "member", "viewer"],
      organization_type: ["agency", "business"],
      report_type: ["weekly", "monthly", "custom"],
    },
  },
} as const
