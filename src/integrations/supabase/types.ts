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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      admin_api_audit: {
        Row: {
          created_at: string
          id: number
          key_id: string | null
          method: string
          path: string
          status: number
          target: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          key_id?: string | null
          method: string
          path: string
          status: number
          target?: string | null
        }
        Update: {
          created_at?: string
          id?: number
          key_id?: string | null
          method?: string
          path?: string
          status?: number
          target?: string | null
        }
        Relationships: []
      }
      admin_api_idempotency: {
        Row: {
          created_at: string
          idem_key: string
          request_hash: string
          response: NonNullable<Json>
          status: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          idem_key: string
          request_hash: string
          response: NonNullable<Json>
          status: number
        }
        Update: {
          created_at?: string
          idem_key?: string
          request_hash?: string
          response?: NonNullable<Json>
          status?: number
        }
        Relationships: []
      }
      admin_api_keys: {
        Row: {
          created_at: string
          created_by: string | null
          hint: string
          id: string
          key_hash: string
          last_used_at: string | null
          revoked_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          hint: string
          id?: string
          key_hash: string
          last_used_at?: string | null
          revoked_at?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          hint?: string
          id?: string
          key_hash?: string
          last_used_at?: string | null
          revoked_at?: string | null
        }
        Relationships: []
      }
      agent_job_leases: {
        Row: {
          locked_until: string
          name: string
        }
        ComputedFields: never
        Insert: {
          locked_until?: string
          name: string
        }
        Update: {
          locked_until?: string
          name?: string
        }
        Relationships: []
      }
      agent_workspace_state: {
        Row: {
          alias_attempts: number
          alias_session: string | null
          alias_status: string | null
          company_profile: Json | null
          directory_email_alias: string | null
          last_article_at: string | null
          last_error: string | null
          last_scan_at: string | null
          paused_at: string | null
          paused_reason: string | null
          updated_at: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          alias_attempts?: number
          alias_session?: string | null
          alias_status?: string | null
          company_profile?: Json | null
          directory_email_alias?: string | null
          last_article_at?: string | null
          last_error?: string | null
          last_scan_at?: string | null
          paused_at?: string | null
          paused_reason?: string | null
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          alias_attempts?: number
          alias_session?: string | null
          alias_status?: string | null
          company_profile?: Json | null
          directory_email_alias?: string | null
          last_article_at?: string | null
          last_error?: string | null
          last_scan_at?: string | null
          paused_at?: string | null
          paused_reason?: string | null
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: []
      }
      ai_chats: {
        Row: {
          chats: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chats?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          chats?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_credit_ledger: {
        Row: {
          completion_tokens: number
          cost_usd: number
          created_at: string
          credits: number
          id: string
          kind: string
          model: string
          prompt_tokens: number
          request_id: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          completion_tokens?: number
          cost_usd?: number
          created_at?: string
          credits?: number
          id?: string
          kind: string
          model: string
          prompt_tokens?: number
          request_id: string
          user_id: string
          workspace_id: string
        }
        Update: {
          completion_tokens?: number
          cost_usd?: number
          created_at?: string
          credits?: number
          id?: string
          kind?: string
          model?: string
          prompt_tokens?: number
          request_id?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: []
      }
      app_records: {
        Row: {
          created_by: string | null
          created_by_id: string | null
          created_date: string
          data: NonNullable<Json>
          entity: string
          id: string
          updated_date: string
        }
        ComputedFields: never
        Insert: {
          created_by?: string | null
          created_by_id?: string | null
          created_date?: string
          data?: NonNullable<Json>
          entity: string
          id: string
          updated_date?: string
        }
        Update: {
          created_by?: string | null
          created_by_id?: string | null
          created_date?: string
          data?: NonNullable<Json>
          entity?: string
          id?: string
          updated_date?: string
        }
        Relationships: []
      }
      app_sessions: {
        Row: {
          created_at: string
          expires_at: string
          last_seen_at: string
          token_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          last_seen_at?: string
          token_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          last_seen_at?: string
          token_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      delivery_resources: {
        Row: {
          active: boolean
          audience_fit: string
          category: string | null
          country: string | null
          created_at: string
          default_task_description: string | null
          default_task_title: string | null
          destination_url: string | null
          domain: string | null
          domain_rating: number | null
          estimated_cost_cents: number
          id: string
          industry_tags: string[]
          language: string
          logo_url: string | null
          name: string
          normalized_name: string | null
          notes: string | null
          ops_config: NonNullable<Json>
          priority: number
          quality_status: string
          region: string
          resource_type: string
          submission_url: string | null
          supported_network: string
          tags: string[]
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          audience_fit?: string
          category?: string | null
          country?: string | null
          created_at?: string
          default_task_description?: string | null
          default_task_title?: string | null
          destination_url?: string | null
          domain?: string | null
          domain_rating?: number | null
          estimated_cost_cents?: number
          id?: string
          industry_tags?: string[]
          language?: string
          logo_url?: string | null
          name: string
          normalized_name?: string | null
          notes?: string | null
          ops_config?: NonNullable<Json>
          priority?: number
          quality_status?: string
          region?: string
          resource_type: string
          submission_url?: string | null
          supported_network?: string
          tags?: string[]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          active?: boolean
          audience_fit?: string
          category?: string | null
          country?: string | null
          created_at?: string
          default_task_description?: string | null
          default_task_title?: string | null
          destination_url?: string | null
          domain?: string | null
          domain_rating?: number | null
          estimated_cost_cents?: number
          id?: string
          industry_tags?: string[]
          language?: string
          logo_url?: string | null
          name?: string
          normalized_name?: string | null
          notes?: string | null
          ops_config?: NonNullable<Json>
          priority?: number
          quality_status?: string
          region?: string
          resource_type?: string
          submission_url?: string | null
          supported_network?: string
          tags?: string[]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      editorial_articles: {
        Row: {
          author: string
          body: string
          canonical_url: string
          category: string
          cover: string
          created_at: string
          edition: string
          excerpt: string
          id: string
          meta_description: string
          og_image: string
          published_at: string | null
          scope: string
          seo_title: string
          slug: string
          sort_order: number
          sponsored: boolean
          status: string
          thumb: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          body?: string
          canonical_url?: string
          category?: string
          cover?: string
          created_at?: string
          edition?: string
          excerpt?: string
          id?: string
          meta_description?: string
          og_image?: string
          published_at?: string | null
          scope?: string
          seo_title?: string
          slug: string
          sort_order?: number
          sponsored?: boolean
          status?: string
          thumb?: string
          title?: string
          updated_at?: string
        }
        Update: {
          author?: string
          body?: string
          canonical_url?: string
          category?: string
          cover?: string
          created_at?: string
          edition?: string
          excerpt?: string
          id?: string
          meta_description?: string
          og_image?: string
          published_at?: string | null
          scope?: string
          seo_title?: string
          slug?: string
          sort_order?: number
          sponsored?: boolean
          status?: string
          thumb?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      email_auth_challenges: {
        Row: {
          attempts: number
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          resend_after: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          resend_after: string
        }
        Update: {
          attempts?: number
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          resend_after?: string
        }
        Relationships: []
      }
      onboarding_state: {
        Row: {
          answers: NonNullable<Json>
          completed_at: string | null
          step: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          completed_at?: string | null
          step?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          completed_at?: string | null
          step?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_state_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount_paid_cents: number
          archived_at: string | null
          created_at: string
          currency: string
          customer_email: string | null
          customer_id: string | null
          ends_at: string | null
          environment: string
          fulfillment_status: string
          id: string
          metadata: NonNullable<Json>
          organization_id: string | null
          parent_order_id: string | null
          product_id: string | null
          product_revision_id: string | null
          purchased_at: string | null
          starts_at: string | null
          status: string
          stripe_checkout_session_id: string | null
          stripe_customer_id: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid_cents?: number
          archived_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_id?: string | null
          ends_at?: string | null
          environment?: string
          fulfillment_status?: string
          id?: string
          metadata?: NonNullable<Json>
          organization_id?: string | null
          parent_order_id?: string | null
          product_id?: string | null
          product_revision_id?: string | null
          purchased_at?: string | null
          starts_at?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_paid_cents?: number
          archived_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_id?: string | null
          ends_at?: string | null
          environment?: string
          fulfillment_status?: string
          id?: string
          metadata?: NonNullable<Json>
          organization_id?: string | null
          parent_order_id?: string | null
          product_id?: string | null
          product_revision_id?: string | null
          purchased_at?: string | null
          starts_at?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_parent_order_id_fkey"
            columns: ["parent_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_product_revision_id_fkey"
            columns: ["product_revision_id"]
            isOneToOne: false
            referencedRelation: "product_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          active: boolean
          archived_at: string | null
          audience_confidence: number
          audience_signals: NonNullable<Json>
          audience_source: string
          audience_type: string
          created_at: string
          customer_owner_id: string | null
          domain: string | null
          id: string
          internal_notes: string | null
          name: string
          needs_review: boolean
          questionnaire_answers: NonNullable<Json>
          selected_social_networks: string[]
          slug: string | null
          target_market: string | null
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          audience_confidence?: number
          audience_signals?: NonNullable<Json>
          audience_source?: string
          audience_type?: string
          created_at?: string
          customer_owner_id?: string | null
          domain?: string | null
          id?: string
          internal_notes?: string | null
          name?: string
          needs_review?: boolean
          questionnaire_answers?: NonNullable<Json>
          selected_social_networks?: string[]
          slug?: string | null
          target_market?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          audience_confidence?: number
          audience_signals?: NonNullable<Json>
          audience_source?: string
          audience_type?: string
          created_at?: string
          customer_owner_id?: string | null
          domain?: string | null
          id?: string
          internal_notes?: string | null
          name?: string
          needs_review?: boolean
          questionnaire_answers?: NonNullable<Json>
          selected_social_networks?: string[]
          slug?: string | null
          target_market?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      payment_events: {
        Row: {
          created_at: string
          environment: string
          error_message: string | null
          event_type: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          processing_status: string
          stripe_event_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          environment?: string
          error_message?: string | null
          event_type: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_status?: string
          stripe_event_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          environment?: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          processing_status?: string
          stripe_event_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_total: number
          created_at: string
          currency: string
          environment: string
          id: string
          mode: string | null
          paid_at: string
          price_id: string | null
          status: string
          stripe_customer_id: string | null
          stripe_invoice_id: string | null
          stripe_session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_total?: number
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          mode?: string | null
          paid_at?: string
          price_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Update: {
          amount_total?: number
          created_at?: string
          currency?: string
          environment?: string
          id?: string
          mode?: string | null
          paid_at?: string
          price_id?: string | null
          status?: string
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      pending_checkouts: {
        Row: {
          amount_total: number | null
          checkout_session_id: string
          claimed_at: string | null
          claimed_by_user_id: string | null
          created_at: string
          currency: string | null
          email: string | null
          environment: string
          id: string
          mode: string | null
          plan_id: string
          purchase_ref: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_total?: number | null
          checkout_session_id: string
          claimed_at?: string | null
          claimed_by_user_id?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          environment?: string
          id?: string
          mode?: string | null
          plan_id: string
          purchase_ref: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount_total?: number | null
          checkout_session_id?: string
          claimed_at?: string | null
          claimed_by_user_id?: string | null
          created_at?: string
          currency?: string | null
          email?: string | null
          environment?: string
          id?: string
          mode?: string | null
          plan_id?: string
          purchase_ref?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      product_resource_rules: {
        Row: {
          active: boolean
          audience_condition: string
          created_at: string
          delivery_resource_id: string | null
          feature_type: string | null
          id: string
          product_revision_id: string
          quantity: number
          required: boolean
          social_network_condition: string | null
          sort_order: number
          task_description_override: string | null
          task_title_override: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          audience_condition?: string
          created_at?: string
          delivery_resource_id?: string | null
          feature_type?: string | null
          id?: string
          product_revision_id: string
          quantity?: number
          required?: boolean
          social_network_condition?: string | null
          sort_order?: number
          task_description_override?: string | null
          task_title_override?: string | null
          updated_at?: string
        }
        Update: {
          active?: boolean
          audience_condition?: string
          created_at?: string
          delivery_resource_id?: string | null
          feature_type?: string | null
          id?: string
          product_revision_id?: string
          quantity?: number
          required?: boolean
          social_network_condition?: string | null
          sort_order?: number
          task_description_override?: string | null
          task_title_override?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_resource_rules_delivery_resource_id_fkey"
            columns: ["delivery_resource_id"]
            isOneToOne: false
            referencedRelation: "delivery_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_resource_rules_product_revision_id_fkey"
            columns: ["product_revision_id"]
            isOneToOne: false
            referencedRelation: "product_revisions"
            referencedColumns: ["id"]
          },
        ]
      }
      product_revisions: {
        Row: {
          active: boolean
          active_from: string
          configuration_snapshot: NonNullable<Json>
          created_at: string
          created_by: string | null
          id: string
          product_id: string
          revision_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          active_from?: string
          configuration_snapshot: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          product_id: string
          revision_number: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          active_from?: string
          configuration_snapshot?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          id?: string
          product_id?: string
          revision_number?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_revisions_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          active: boolean
          archived_at: string | null
          code: string
          created_at: string
          default_duration_days: number
          description: string | null
          id: string
          name: string
          stripe_price_id: string | null
          stripe_product_id: string | null
          type: string
          updated_at: string
          upgrade_from_code: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          archived_at?: string | null
          code: string
          created_at?: string
          default_duration_days?: number
          description?: string | null
          id?: string
          name: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          type: string
          updated_at?: string
          upgrade_from_code?: string | null
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          code?: string
          created_at?: string
          default_duration_days?: number
          description?: string | null
          id?: string
          name?: string
          stripe_price_id?: string | null
          stripe_product_id?: string | null
          type?: string
          updated_at?: string
          upgrade_from_code?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          active: boolean
          avatar_url: string | null
          created_at: string
          display_name: string | null
          email: string | null
          full_name: string | null
          id: string
          pack_override: string | null
          preferences: NonNullable<Json>
          updated_at: string
          username: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          pack_override?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
          username?: string | null
          workspace_id?: string
        }
        Update: {
          active?: boolean
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          pack_override?: string | null
          preferences?: NonNullable<Json>
          updated_at?: string
          username?: string | null
          workspace_id?: string
        }
        Relationships: []
      }
      publication_policies: {
        Row: {
          consent_at: string | null
          mode: string
          review_hours: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_at?: string | null
          mode?: string
          review_hours?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          consent_at?: string | null
          mode?: string
          review_hours?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      revoked_sessions: {
        Row: {
          expires_at: string
          revoked_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          expires_at: string
          revoked_at?: string
          session_id: string
          user_id: string
        }
        Update: {
          expires_at?: string
          revoked_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      scan_observations: {
        Row: {
          citations: NonNullable<Json>
          competitor_domain: string | null
          completion_tokens: number
          cost_usd: number
          created_at: string
          id: string
          latency_ms: number | null
          mentions_brand: boolean | null
          model: string
          position: number | null
          prompt: string
          prompt_tokens: number
          response_text: string | null
          run_id: string
          sentiment: number | null
          sentiment_evidence: string | null
          status: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          citations?: NonNullable<Json>
          competitor_domain?: string | null
          completion_tokens?: number
          cost_usd?: number
          created_at?: string
          id?: string
          latency_ms?: number | null
          mentions_brand?: boolean | null
          model: string
          position?: number | null
          prompt: string
          prompt_tokens?: number
          response_text?: string | null
          run_id: string
          sentiment?: number | null
          sentiment_evidence?: string | null
          status?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          citations?: NonNullable<Json>
          competitor_domain?: string | null
          completion_tokens?: number
          cost_usd?: number
          created_at?: string
          id?: string
          latency_ms?: number | null
          mentions_brand?: boolean | null
          model?: string
          position?: number | null
          prompt?: string
          prompt_tokens?: number
          response_text?: string | null
          run_id?: string
          sentiment?: number | null
          sentiment_evidence?: string | null
          status?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scan_observations_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "scan_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      scan_runs: {
        Row: {
          attempts: number
          cost_ceiling_usd: number
          cost_usd: number
          created_at: string
          error: string | null
          finished_at: string | null
          id: string
          model: string | null
          prompts_done: number
          prompts_target: number
          started_at: string | null
          status: string
          updated_at: string
          url: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          cost_ceiling_usd?: number
          cost_usd?: number
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          model?: string | null
          prompts_done?: number
          prompts_target?: number
          started_at?: string | null
          status?: string
          updated_at?: string
          url: string
          user_id: string
          workspace_id: string
        }
        Update: {
          attempts?: number
          cost_ceiling_usd?: number
          cost_usd?: number
          created_at?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          model?: string | null
          prompts_done?: number
          prompts_target?: number
          started_at?: string | null
          status?: string
          updated_at?: string
          url?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: []
      }
      site_contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          payload: NonNullable<Json>
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      site_gate: {
        Row: {
          coming_soon: boolean
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          coming_soon?: boolean
          id?: number
          updated_at?: string
        }
        Update: {
          coming_soon?: boolean
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      site_referral_events: {
        Row: {
          code: string
          created_at: string
          event: string
          id: string
          lang: string | null
          plan: string | null
          visitor: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          event: string
          id?: string
          lang?: string | null
          plan?: string | null
          visitor: string
        }
        Update: {
          code?: string
          created_at?: string
          event?: string
          id?: string
          lang?: string | null
          plan?: string | null
          visitor?: string
        }
        Relationships: []
      }
      social_channels: {
        Row: {
          created_at: string
          id: string
          key: string
          name: string
          requires_feature: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          name: string
          requires_feature?: string | null
          sort_order?: number
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          name?: string
          requires_feature?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          canceled_at: string | null
          created_at: string | null
          currency: string | null
          current_period_end: string | null
          current_period_start: string | null
          environment: string
          id: string
          price_id: string | null
          product_id: string | null
          recurring_interval: string | null
          status: string
          stripe_customer_id: string
          stripe_subscription_id: string
          unit_amount: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          created_at?: string | null
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string | null
          product_id?: string | null
          recurring_interval?: string | null
          status?: string
          stripe_customer_id: string
          stripe_subscription_id: string
          unit_amount?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          canceled_at?: string | null
          created_at?: string | null
          currency?: string | null
          current_period_end?: string | null
          current_period_start?: string | null
          environment?: string
          id?: string
          price_id?: string | null
          product_id?: string | null
          recurring_interval?: string | null
          status?: string
          stripe_customer_id?: string
          stripe_subscription_id?: string
          unit_amount?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      support_messages: {
        Row: {
          author: string
          avatar_url: string | null
          body: string
          created_at: string
          files: NonNullable<Json>
          id: string
          kind: string
          sender: string
          sender_identity: string | null
          thread_id: string
        }
        ComputedFields: never
        Insert: {
          author?: string
          avatar_url?: string | null
          body?: string
          created_at?: string
          files?: NonNullable<Json>
          id?: string
          kind?: string
          sender: string
          sender_identity?: string | null
          thread_id: string
        }
        Update: {
          author?: string
          avatar_url?: string | null
          body?: string
          created_at?: string
          files?: NonNullable<Json>
          id?: string
          kind?: string
          sender?: string
          sender_identity?: string | null
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "support_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      support_threads: {
        Row: {
          admin_read_at: string | null
          admin_unread: boolean
          created_at: string
          email: string
          email_due_at: string | null
          email_sent_through: string | null
          id: string
          last_sender: string
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_read_at?: string | null
          admin_unread?: boolean
          created_at?: string
          email?: string
          email_due_at?: string | null
          email_sent_through?: string | null
          id?: string
          last_sender?: string
          name?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_read_at?: string | null
          admin_unread?: boolean
          created_at?: string
          email?: string
          email_due_at?: string | null
          email_sent_through?: string | null
          id?: string
          last_sender?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usewok_v2_admin_draft: {
        Row: {
          id: number
          payload: NonNullable<Json>
          revision: number
        }
        ComputedFields: never
        Insert: {
          id: number
          payload: NonNullable<Json>
          revision?: number
        }
        Update: {
          id?: number
          payload?: NonNullable<Json>
          revision?: number
        }
        Relationships: []
      }
      workspace_deliverables: {
        Row: {
          article_id: string | null
          attempts: number
          channel: string | null
          created_at: string
          dedupe_key: string | null
          external_ref: string | null
          id: string
          kind: string
          platform: string | null
          published_at: string | null
          resource_id: string | null
          result: Json | null
          scheduled_for: string
          source: string
          status: string
          title: string
          updated_at: string
          url: string | null
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          article_id?: string | null
          attempts?: number
          channel?: string | null
          created_at?: string
          dedupe_key?: string | null
          external_ref?: string | null
          id?: string
          kind: string
          platform?: string | null
          published_at?: string | null
          resource_id?: string | null
          result?: Json | null
          scheduled_for?: string
          source?: string
          status?: string
          title?: string
          updated_at?: string
          url?: string | null
          user_id: string
          workspace_id: string
        }
        Update: {
          article_id?: string | null
          attempts?: number
          channel?: string | null
          created_at?: string
          dedupe_key?: string | null
          external_ref?: string | null
          id?: string
          kind?: string
          platform?: string | null
          published_at?: string | null
          resource_id?: string | null
          result?: Json | null
          scheduled_for?: string
          source?: string
          status?: string
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_deliverables_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "delivery_resources"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      account_session_active: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      account_sessions: {
        Args: { _user: string }
        Returns: {
          id: string
          ip: string
          last_activity: string
          not_after: string
          user_agent: string
        }[]
      }
      ai_credit_balance: {
        Args: { _allowance: number; _workspace: string }
        Returns: number
      }
      app_record_patch: {
        Args: {
          _entity: string
          _expect: Json
          _id: string
          _set: Json
          _unset: string[]
        }
        Returns: {
          created_by: string | null
          created_by_id: string | null
          created_date: string
          data: NonNullable<Json>
          entity: string
          id: string
          updated_date: string
        }[]
        SetofOptions: {
          from: "*"
          to: "app_records"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      app_session_user: { Args: { _hash: string }; Returns: Json }
      assign_directories: {
        Args: { _count?: number; _order_id: string; _resource_ids?: string[] }
        Returns: number
      }
      charge_ai_credits: {
        Args: {
          _allowance: number
          _completion_tokens: number
          _cost_usd: number
          _credits: number
          _kind: string
          _model: string
          _prompt_tokens: number
          _request: string
          _user: string
          _workspace: string
        }
        Returns: {
          available: number
          debited: number
        }[]
      }
      close_owned_account: { Args: { owner_id: string }; Returns: undefined }
      close_owned_workspace: {
        Args: { owner_id: string; workspace: string }
        Returns: undefined
      }
      has_active_subscription: {
        Args: { check_env?: string; user_uuid: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_operator: { Args: { _uid: string }; Returns: boolean }
      is_owner: { Args: { _uid: string }; Returns: boolean }
      is_staff: { Args: { _uid: string }; Returns: boolean }
      release_agent_lease: { Args: { _name: string }; Returns: undefined }
      try_agent_lease: {
        Args: { _name: string; _seconds: number }
        Returns: boolean
      }
      workspace_access_allowed: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user" | "owner" | "operator"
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
    Enums: {
      app_role: ["admin", "user", "owner", "operator"],
    },
  },
} as const
