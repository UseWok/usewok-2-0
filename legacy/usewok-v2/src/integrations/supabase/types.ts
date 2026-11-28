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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      accompaniment_messages: {
        Row: {
          attachments: Json
          created_at: string
          created_by: string | null
          id: string
          message: string
          order_id: string
          seen_at: string | null
          subject: string
        }
        Insert: {
          attachments?: Json
          created_at?: string
          created_by?: string | null
          id?: string
          message: string
          order_id: string
          seen_at?: string | null
          subject?: string
        }
        Update: {
          attachments?: Json
          created_at?: string
          created_by?: string | null
          id?: string
          message?: string
          order_id?: string
          seen_at?: string | null
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "accompaniment_messages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      account_demo_settings: {
        Row: {
          enabled: boolean
          updated_at: string
          updated_by: string | null
          user_id: string
        }
        Insert: {
          enabled?: boolean
          updated_at?: string
          updated_by?: string | null
          user_id: string
        }
        Update: {
          enabled?: boolean
          updated_at?: string
          updated_by?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "account_demo_settings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      account_opportunities: {
        Row: {
          items: Json
          order_id: string
          policy: string | null
          state: string
          updated_at: string
          user_id: string
          window_info: Json | null
        }
        Insert: {
          items?: Json
          order_id: string
          policy?: string | null
          state?: string
          updated_at?: string
          user_id: string
          window_info?: Json | null
        }
        Update: {
          items?: Json
          order_id?: string
          policy?: string | null
          state?: string
          updated_at?: string
          user_id?: string
          window_info?: Json | null
        }
        Relationships: []
      }
      activity_events: {
        Row: {
          actor_id: string | null
          actor_type: string
          created_at: string
          customer_visible: boolean
          deliverable_id: string | null
          event_type: string
          id: string
          metadata: Json
          workspace_id: string | null
        }
        Insert: {
          actor_id?: string | null
          actor_type: string
          created_at?: string
          customer_visible?: boolean
          deliverable_id?: string | null
          event_type: string
          id?: string
          metadata?: Json
          workspace_id?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_type?: string
          created_at?: string
          customer_visible?: boolean
          deliverable_id?: string | null
          event_type?: string
          id?: string
          metadata?: Json
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activity_events_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "activity_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      admin_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      agent_api_keys: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string | null
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          name: string
          revoked_at: string | null
          scopes: string[]
          workspace_ids: string[] | null
        }
        Insert: {
          created_at?: string
          created_by: string
          expires_at?: string | null
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          name: string
          revoked_at?: string | null
          scopes?: string[]
          workspace_ids?: string[] | null
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string | null
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          name?: string
          revoked_at?: string | null
          scopes?: string[]
          workspace_ids?: string[] | null
        }
        Relationships: []
      }
      agent_delivery_receipts: {
        Row: {
          agent_id: string
          created_at: string
          deliverable_id: string
          request_hash: string
          request_key: string
          result: Json
        }
        Insert: {
          agent_id: string
          created_at?: string
          deliverable_id: string
          request_hash: string
          request_key: string
          result: Json
        }
        Update: {
          agent_id?: string
          created_at?: string
          deliverable_id?: string
          request_hash?: string
          request_key?: string
          result?: Json
        }
        Relationships: [
          {
            foreignKeyName: "agent_delivery_receipts_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_holds: {
        Row: {
          action: string
          amount: number
          created_at: string
          id: string
          released_at: string | null
          user_id: string
          wallet_id: string
        }
        Insert: {
          action: string
          amount: number
          created_at?: string
          id?: string
          released_at?: string | null
          user_id: string
          wallet_id: string
        }
        Update: {
          action?: string
          amount?: number
          created_at?: string
          id?: string
          released_at?: string | null
          user_id?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_holds_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_ledger: {
        Row: {
          action: string
          base_credits: number | null
          billing_status: string
          cost_usd: number | null
          created_at: string
          credits: number
          effort: string | null
          id: string
          mode: string | null
          model: string | null
          provider_request_id: string | null
          settled_at: string | null
          thread_id: string | null
          unlimited: boolean
          user_id: string
          wallet_id: string | null
        }
        Insert: {
          action: string
          base_credits?: number | null
          billing_status: string
          cost_usd?: number | null
          created_at?: string
          credits?: number
          effort?: string | null
          id?: string
          mode?: string | null
          model?: string | null
          provider_request_id?: string | null
          settled_at?: string | null
          thread_id?: string | null
          unlimited?: boolean
          user_id: string
          wallet_id?: string | null
        }
        Update: {
          action?: string
          base_credits?: number | null
          billing_status?: string
          cost_usd?: number | null
          created_at?: string
          credits?: number
          effort?: string | null
          id?: string
          mode?: string | null
          model?: string | null
          provider_request_id?: string | null
          settled_at?: string | null
          thread_id?: string | null
          unlimited?: boolean
          user_id?: string
          wallet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_credit_ledger_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "ai_credit_wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_credit_plans: {
        Row: {
          created_at: string
          label: string | null
          monthly_credits: number
          price_id: string
        }
        Insert: {
          created_at?: string
          label?: string | null
          monthly_credits: number
          price_id: string
        }
        Update: {
          created_at?: string
          label?: string | null
          monthly_credits?: number
          price_id?: string
        }
        Relationships: []
      }
      ai_credit_wallets: {
        Row: {
          created_at: string
          granted: number
          id: string
          period_end: string
          period_key: string
          period_start: string
          source: string
          used: number
          user_id: string
        }
        Insert: {
          created_at?: string
          granted: number
          id?: string
          period_end: string
          period_key: string
          period_start: string
          source: string
          used?: number
          user_id: string
        }
        Update: {
          created_at?: string
          granted?: number
          id?: string
          period_end?: string
          period_key?: string
          period_start?: string
          source?: string
          used?: number
          user_id?: string
        }
        Relationships: []
      }
      ai_visibility_prompt_sets: {
        Row: {
          adapted: boolean
          audit: Json
          context_hash: string | null
          created_at: string
          id: string
          model: string | null
          order_id: string
          policy: string
          prompts: Json
          rejected_count: number
          status: string
          version: number
        }
        Insert: {
          adapted?: boolean
          audit?: Json
          context_hash?: string | null
          created_at?: string
          id?: string
          model?: string | null
          order_id: string
          policy?: string
          prompts?: Json
          rejected_count?: number
          status: string
          version?: number
        }
        Update: {
          adapted?: boolean
          audit?: Json
          context_hash?: string | null
          created_at?: string
          id?: string
          model?: string | null
          order_id?: string
          policy?: string
          prompts?: Json
          rejected_count?: number
          status?: string
          version?: number
        }
        Relationships: []
      }
      ai_visibility_responses: {
        Row: {
          answer: string
          brand_named: boolean
          competitors: string[]
          engine: string
          id: string
          measured_at: string
          model: string
          order_id: string
          position: number | null
          prompt: string
          topic: string | null
          urls: string[]
        }
        Insert: {
          answer: string
          brand_named?: boolean
          competitors?: string[]
          engine: string
          id?: string
          measured_at?: string
          model: string
          order_id: string
          position?: number | null
          prompt: string
          topic?: string | null
          urls?: string[]
        }
        Update: {
          answer?: string
          brand_named?: boolean
          competitors?: string[]
          engine?: string
          id?: string
          measured_at?: string
          model?: string
          order_id?: string
          position?: number | null
          prompt?: string
          topic?: string | null
          urls?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "ai_visibility_responses_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_visibility_scans: {
        Row: {
          competitors: Json
          id: string
          measured_at: string
          mentions: number
          method: string | null
          model: string | null
          order_id: string
          prompt_set_id: string | null
          prompts: number
          score: number
          visibility_index: Json | null
        }
        Insert: {
          competitors?: Json
          id?: string
          measured_at?: string
          mentions: number
          method?: string | null
          model?: string | null
          order_id: string
          prompt_set_id?: string | null
          prompts: number
          score: number
          visibility_index?: Json | null
        }
        Update: {
          competitors?: Json
          id?: string
          measured_at?: string
          mentions?: number
          method?: string | null
          model?: string | null
          order_id?: string
          prompt_set_id?: string | null
          prompts?: number
          score?: number
          visibility_index?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_visibility_scans_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_type: string
          after_data: Json | null
          before_data: Json | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          actor_type?: string
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_type?: string
          after_data?: Json | null
          before_data?: Json | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
        }
        Relationships: []
      }
      authority_customizations: {
        Row: {
          data: Json
          updated_at: string
          user_id: string
          validated_at: string | null
          workspace_id: string
        }
        Insert: {
          data?: Json
          updated_at?: string
          user_id: string
          validated_at?: string | null
          workspace_id: string
        }
        Update: {
          data?: Json
          updated_at?: string
          user_id?: string
          validated_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "authority_customizations_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      authority_purchase_attempts: {
        Row: {
          created_at: string
          environment: string
          id: string
          purchase_route: string | null
          request_key: string
          status: string
          stripe_session_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          created_at?: string
          environment: string
          id?: string
          purchase_route?: string | null
          request_key: string
          status?: string
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          environment?: string
          id?: string
          purchase_route?: string | null
          request_key?: string
          status?: string
          stripe_session_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "authority_purchase_attempts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_editorial_reviews: {
        Row: {
          post_id: string
          production_instructions: string
          reviewed_agent_key_id: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewed_signature: string | null
        }
        Insert: {
          post_id: string
          production_instructions?: string
          reviewed_agent_key_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewed_signature?: string | null
        }
        Update: {
          post_id?: string
          production_instructions?: string
          reviewed_agent_key_id?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewed_signature?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_editorial_reviews_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: true
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_editorial_reviews_reviewed_agent_key_id_fkey"
            columns: ["reviewed_agent_key_id"]
            isOneToOne: false
            referencedRelation: "agent_api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_media: {
        Row: {
          alt: string | null
          caption: string | null
          created_at: string
          created_by: string | null
          height: number | null
          id: string
          post_id: string | null
          storage_path: string
          url: string
          width: number | null
        }
        Insert: {
          alt?: string | null
          caption?: string | null
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          post_id?: string | null
          storage_path: string
          url: string
          width?: number | null
        }
        Update: {
          alt?: string | null
          caption?: string | null
          created_at?: string
          created_by?: string | null
          height?: number | null
          id?: string
          post_id?: string | null
          storage_path?: string
          url?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_media_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author: string | null
          canonical_url: string | null
          category: string | null
          content: string
          content_hash: string | null
          content_updated_at: string | null
          cover_image_alt: string | null
          cover_image_height: number | null
          cover_image_url: string | null
          cover_image_width: number | null
          created_at: string
          excerpt: string | null
          featured: boolean
          id: string
          idempotency_key: string | null
          image_hash: string | null
          intro: string | null
          link_mode: string
          meta_description: string | null
          meta_title: string | null
          og_description: string | null
          og_image_url: string | null
          og_title: string | null
          publication_id: string | null
          published_at: string | null
          request_hash: string | null
          robots: string | null
          schema_data: Json | null
          slug: string | null
          source_page_id: string | null
          sponsored_domains: string[]
          status: string
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          author?: string | null
          canonical_url?: string | null
          category?: string | null
          content?: string
          content_hash?: string | null
          content_updated_at?: string | null
          cover_image_alt?: string | null
          cover_image_height?: number | null
          cover_image_url?: string | null
          cover_image_width?: number | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          id?: string
          idempotency_key?: string | null
          image_hash?: string | null
          intro?: string | null
          link_mode: string
          meta_description?: string | null
          meta_title?: string | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          publication_id?: string | null
          published_at?: string | null
          request_hash?: string | null
          robots?: string | null
          schema_data?: Json | null
          slug?: string | null
          source_page_id?: string | null
          sponsored_domains?: string[]
          status?: string
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          author?: string | null
          canonical_url?: string | null
          category?: string | null
          content?: string
          content_hash?: string | null
          content_updated_at?: string | null
          cover_image_alt?: string | null
          cover_image_height?: number | null
          cover_image_url?: string | null
          cover_image_width?: number | null
          created_at?: string
          excerpt?: string | null
          featured?: boolean
          id?: string
          idempotency_key?: string | null
          image_hash?: string | null
          intro?: string | null
          link_mode?: string
          meta_description?: string | null
          meta_title?: string | null
          og_description?: string | null
          og_image_url?: string | null
          og_title?: string | null
          publication_id?: string | null
          published_at?: string | null
          request_hash?: string | null
          robots?: string | null
          schema_data?: Json | null
          slug?: string | null
          source_page_id?: string | null
          sponsored_domains?: string[]
          status?: string
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_posts_publication_id_fkey"
            columns: ["publication_id"]
            isOneToOne: false
            referencedRelation: "publications"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_redirects: {
        Row: {
          created_at: string
          from_host: string
          from_path: string
          reason: string
          to_url: string
        }
        Insert: {
          created_at?: string
          from_host: string
          from_path: string
          reason?: string
          to_url: string
        }
        Update: {
          created_at?: string
          from_host?: string
          from_path?: string
          reason?: string
          to_url?: string
        }
        Relationships: []
      }
      blog_retired_urls: {
        Row: {
          host: string
          path: string
          retired_at: string
        }
        Insert: {
          host: string
          path: string
          retired_at?: string
        }
        Update: {
          host?: string
          path?: string
          retired_at?: string
        }
        Relationships: []
      }
      blog_search_exclusions: {
        Row: {
          host: string
          path: string
        }
        Insert: {
          host: string
          path: string
        }
        Update: {
          host?: string
          path?: string
        }
        Relationships: []
      }
      blog_subscribers: {
        Row: {
          blog_id: string
          created_at: string
          email: string
          id: string
          unsubscribe_token: string
          unsubscribed_at: string | null
          welcomed_at: string | null
        }
        Insert: {
          blog_id: string
          created_at?: string
          email: string
          id?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          welcomed_at?: string | null
        }
        Update: {
          blog_id?: string
          created_at?: string
          email?: string
          id?: string
          unsubscribe_token?: string
          unsubscribed_at?: string | null
          welcomed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_subscribers_blog_id_fkey"
            columns: ["blog_id"]
            isOneToOne: false
            referencedRelation: "brand_studio_blogs"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_briefs: {
        Row: {
          data: Json
          order_id: string
          updated_at: string
        }
        Insert: {
          data?: Json
          order_id: string
          updated_at?: string
        }
        Update: {
          data?: Json
          order_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_briefs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_links: {
        Row: {
          active: boolean
          company_name: string
          created_at: string
          created_by: string | null
          id: string
          logo_url: string | null
          slug: string
          updated_at: string
          website_url: string
        }
        Insert: {
          active?: boolean
          company_name: string
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          slug: string
          updated_at?: string
          website_url: string
        }
        Update: {
          active?: boolean
          company_name?: string
          created_at?: string
          created_by?: string | null
          id?: string
          logo_url?: string | null
          slug?: string
          updated_at?: string
          website_url?: string
        }
        Relationships: []
      }
      brand_studio_blogs: {
        Row: {
          accent: string | null
          admin_managed: boolean
          api_key_hash: string | null
          api_key_prefix: string | null
          blog_name: string | null
          configuration_status: string
          created_at: string
          customization: Json | null
          domain_token: string
          free_website_id: string | null
          id: string
          indexnow_key: string | null
          logo_url: string | null
          order_id: string | null
          public_base_url: string | null
          scope_key: string
          setup_completed_at: string | null
          subdomain: string
          tagline: string | null
          theme: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          accent?: string | null
          admin_managed?: boolean
          api_key_hash?: string | null
          api_key_prefix?: string | null
          blog_name?: string | null
          configuration_status?: string
          created_at?: string
          customization?: Json | null
          domain_token?: string
          free_website_id?: string | null
          id?: string
          indexnow_key?: string | null
          logo_url?: string | null
          order_id?: string | null
          public_base_url?: string | null
          scope_key: string
          setup_completed_at?: string | null
          subdomain: string
          tagline?: string | null
          theme?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          accent?: string | null
          admin_managed?: boolean
          api_key_hash?: string | null
          api_key_prefix?: string | null
          blog_name?: string | null
          configuration_status?: string
          created_at?: string
          customization?: Json | null
          domain_token?: string
          free_website_id?: string | null
          id?: string
          indexnow_key?: string | null
          logo_url?: string | null
          order_id?: string | null
          public_base_url?: string | null
          scope_key?: string
          setup_completed_at?: string | null
          subdomain?: string
          tagline?: string | null
          theme?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_studio_blogs_free_website_id_fkey"
            columns: ["free_website_id"]
            isOneToOne: false
            referencedRelation: "free_websites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_studio_blogs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_studio_blogs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_studio_configuration: {
        Row: {
          activated_at: string
          name: string
        }
        Insert: {
          activated_at?: string
          name: string
        }
        Update: {
          activated_at?: string
          name?: string
        }
        Relationships: []
      }
      brand_studio_items: {
        Row: {
          body: string
          created_at: string
          error_message: string | null
          free_website_id: string | null
          id: string
          index_due_at: string | null
          index_slug: string | null
          kind: string
          order_id: string | null
          public_url: string | null
          published_at: string | null
          request_id: string | null
          revision: number
          seo: Json
          settings: Json
          status: string
          title: string
          updated_at: string
          user_id: string
          versions: Json
        }
        Insert: {
          body?: string
          created_at?: string
          error_message?: string | null
          free_website_id?: string | null
          id?: string
          index_due_at?: string | null
          index_slug?: string | null
          kind: string
          order_id?: string | null
          public_url?: string | null
          published_at?: string | null
          request_id?: string | null
          revision?: number
          seo?: Json
          settings?: Json
          status?: string
          title?: string
          updated_at?: string
          user_id: string
          versions?: Json
        }
        Update: {
          body?: string
          created_at?: string
          error_message?: string | null
          free_website_id?: string | null
          id?: string
          index_due_at?: string | null
          index_slug?: string | null
          kind?: string
          order_id?: string | null
          public_url?: string | null
          published_at?: string | null
          request_id?: string | null
          revision?: number
          seo?: Json
          settings?: Json
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
          versions?: Json
        }
        Relationships: [
          {
            foreignKeyName: "brand_studio_items_free_website_id_fkey"
            columns: ["free_website_id"]
            isOneToOne: false
            referencedRelation: "free_websites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_studio_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brand_studio_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_studio_quota_adjustments: {
        Row: {
          article_bonus: number
          order_id: string
          post_bonus: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          article_bonus?: number
          order_id: string
          post_bonus?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          article_bonus?: number
          order_id?: string
          post_bonus?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "brand_studio_quota_adjustments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      brand_studio_quota_uses: {
        Row: {
          created_at: string
          id: string
          item_id: string
          kind: string
          order_id: string
          request_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          kind: string
          order_id: string
          request_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          kind?: string
          order_id?: string
          request_id?: string
          user_id?: string
        }
        Relationships: []
      }
      brand_studio_suggestion_batches: {
        Row: {
          created_at: string
          error_message: string | null
          scope_key: string
          state: string
          user_id: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          scope_key: string
          state?: string
          user_id: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          scope_key?: string
          state?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brand_studio_suggestion_batches_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_automation_jobs: {
        Row: {
          attempts: number
          context_hash: string
          created_at: string
          delivered_at: string | null
          event_type: string
          id: string
          last_error: string | null
          last_http_status: number | null
          lease_id: string | null
          lease_until: string | null
          next_attempt_at: string
          status: string
          target: string
          workspace_id: string
        }
        Insert: {
          attempts?: number
          context_hash: string
          created_at?: string
          delivered_at?: string | null
          event_type: string
          id?: string
          last_error?: string | null
          last_http_status?: number | null
          lease_id?: string | null
          lease_until?: string | null
          next_attempt_at?: string
          status?: string
          target: string
          workspace_id: string
        }
        Update: {
          attempts?: number
          context_hash?: string
          created_at?: string
          delivered_at?: string | null
          event_type?: string
          id?: string
          last_error?: string | null
          last_http_status?: number | null
          lease_id?: string | null
          lease_until?: string | null
          next_attempt_at?: string
          status?: string
          target?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_automation_jobs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_automation_runtime: {
        Row: {
          name: string
          token: string
        }
        Insert: {
          name?: string
          token?: string
        }
        Update: {
          name?: string
          token?: string
        }
        Relationships: []
      }
      client_addon_deliveries: {
        Row: {
          addon: string
          claim_amount_cents: number | null
          claim_deadline: string | null
          claim_lease_until: string | null
          claim_token: string | null
          claimed_at: string | null
          created_at: string
          delivered_at: string | null
          emailed_at: string | null
          id: string
          order_id: string
          payload: Json
          status: string
          stripe_refund_id: string | null
          updated_at: string
        }
        Insert: {
          addon: string
          claim_amount_cents?: number | null
          claim_deadline?: string | null
          claim_lease_until?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          created_at?: string
          delivered_at?: string | null
          emailed_at?: string | null
          id?: string
          order_id: string
          payload?: Json
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
        }
        Update: {
          addon?: string
          claim_amount_cents?: number | null
          claim_deadline?: string | null
          claim_lease_until?: string | null
          claim_token?: string | null
          claimed_at?: string | null
          created_at?: string
          delivered_at?: string | null
          emailed_at?: string | null
          id?: string
          order_id?: string
          payload?: Json
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_addon_deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_directory_jobs: {
        Row: {
          attempts: number
          available_at: string
          badge_alerted_at: string | null
          badge_checked_at: string | null
          badge_ok: boolean | null
          company_name: string | null
          contact_email: string | null
          created_at: string
          error_message: string | null
          id: string
          listing_id: string | null
          order_id: string | null
          owner_user_id: string | null
          started_at: string | null
          status: string
          stripe_checkout_session_id: string | null
          submission: Json | null
          tier: string
          updated_at: string
          website_url: string
        }
        Insert: {
          attempts?: number
          available_at?: string
          badge_alerted_at?: string | null
          badge_checked_at?: string | null
          badge_ok?: boolean | null
          company_name?: string | null
          contact_email?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          listing_id?: string | null
          order_id?: string | null
          owner_user_id?: string | null
          started_at?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          submission?: Json | null
          tier?: string
          updated_at?: string
          website_url: string
        }
        Update: {
          attempts?: number
          available_at?: string
          badge_alerted_at?: string | null
          badge_checked_at?: string | null
          badge_ok?: boolean | null
          company_name?: string | null
          contact_email?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          listing_id?: string | null
          order_id?: string | null
          owner_user_id?: string | null
          started_at?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          submission?: Json | null
          tier?: string
          updated_at?: string
          website_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_directory_jobs_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "client_directory_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_directory_jobs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_directory_listings: {
        Row: {
          backlinks: number
          category: string
          claim_emailed_at: string | null
          claimed_at: string | null
          description: string | null
          details: Json | null
          domain: string
          extra_links: Json
          id: string
          image_url: string | null
          logo_url: string | null
          name: string
          owner_user_id: string | null
          published_at: string | null
          slug: string
          source_key: string
          status: string
          tagline: string | null
          tier: string
          updated_at: string
          verified: boolean
          website_url: string
        }
        Insert: {
          backlinks?: number
          category?: string
          claim_emailed_at?: string | null
          claimed_at?: string | null
          description?: string | null
          details?: Json | null
          domain: string
          extra_links?: Json
          id?: string
          image_url?: string | null
          logo_url?: string | null
          name: string
          owner_user_id?: string | null
          published_at?: string | null
          slug: string
          source_key: string
          status?: string
          tagline?: string | null
          tier?: string
          updated_at?: string
          verified?: boolean
          website_url: string
        }
        Update: {
          backlinks?: number
          category?: string
          claim_emailed_at?: string | null
          claimed_at?: string | null
          description?: string | null
          details?: Json | null
          domain?: string
          extra_links?: Json
          id?: string
          image_url?: string | null
          logo_url?: string | null
          name?: string
          owner_user_id?: string | null
          published_at?: string | null
          slug?: string
          source_key?: string
          status?: string
          tagline?: string | null
          tier?: string
          updated_at?: string
          verified?: boolean
          website_url?: string
        }
        Relationships: []
      }
      client_followup_steps: {
        Row: {
          actor_id: string | null
          day: number
          email_sent_at: string | null
          order_id: string
          updated_at: string
          work_done_at: string | null
        }
        Insert: {
          actor_id?: string | null
          day: number
          email_sent_at?: string | null
          order_id: string
          updated_at?: string
          work_done_at?: string | null
        }
        Update: {
          actor_id?: string | null
          day?: number
          email_sent_at?: string | null
          order_id?: string
          updated_at?: string
          work_done_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_followup_steps_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "client_followups"
            referencedColumns: ["order_id"]
          },
        ]
      }
      client_followups: {
        Row: {
          anchor_date: string
          enabled: boolean
          missing_reply: boolean
          order_id: string
          paused_on: string | null
          problem: boolean
          result_changed: boolean
          updated_at: string
          verified_at: string | null
          verified_snapshot: string | null
        }
        Insert: {
          anchor_date: string
          enabled?: boolean
          missing_reply?: boolean
          order_id: string
          paused_on?: string | null
          problem?: boolean
          result_changed?: boolean
          updated_at?: string
          verified_at?: string | null
          verified_snapshot?: string | null
        }
        Update: {
          anchor_date?: string
          enabled?: boolean
          missing_reply?: boolean
          order_id?: string
          paused_on?: string | null
          problem?: boolean
          result_changed?: boolean
          updated_at?: string
          verified_at?: string | null
          verified_snapshot?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_followups_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_instruction_versions: {
        Row: {
          created_at: string
          created_by: string
          data: Json
          id: string
          order_id: string
          revision: number
        }
        Insert: {
          created_at?: string
          created_by: string
          data: Json
          id?: string
          order_id: string
          revision: number
        }
        Update: {
          created_at?: string
          created_by?: string
          data?: Json
          id?: string
          order_id?: string
          revision?: number
        }
        Relationships: [
          {
            foreignKeyName: "client_instruction_versions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_instructions: {
        Row: {
          data: Json
          dismissed_at: string | null
          order_id: string
          revision: number
          submitted_at: string | null
          submitted_data: Json | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          data?: Json
          dismissed_at?: string | null
          order_id: string
          revision?: number
          submitted_at?: string | null
          submitted_data?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          data?: Json
          dismissed_at?: string | null
          order_id?: string
          revision?: number
          submitted_at?: string | null
          submitted_data?: Json | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "client_instructions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      client_provision_requests: {
        Row: {
          agent_key_id: string
          created_at: string
          created_auth_user: boolean
          customer_id: string | null
          id: string
          idempotency_key: string
          lease_id: string | null
          lease_until: string | null
          order_id: string | null
          request_hash: string
          status: string
          updated_at: string
        }
        Insert: {
          agent_key_id: string
          created_at?: string
          created_auth_user?: boolean
          customer_id?: string | null
          id?: string
          idempotency_key: string
          lease_id?: string | null
          lease_until?: string | null
          order_id?: string | null
          request_hash: string
          status?: string
          updated_at?: string
        }
        Update: {
          agent_key_id?: string
          created_at?: string
          created_auth_user?: boolean
          customer_id?: string | null
          id?: string
          idempotency_key?: string
          lease_id?: string | null
          lease_until?: string | null
          order_id?: string | null
          request_hash?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_provision_requests_agent_key_id_fkey"
            columns: ["agent_key_id"]
            isOneToOne: false
            referencedRelation: "agent_api_keys"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_provision_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      content_items: {
        Row: {
          body: string | null
          channel: string | null
          content_type: string
          created_at: string
          customer_feedback: string | null
          customer_id: string
          customer_visible: boolean
          featured_image_url: string | null
          format: string | null
          id: string
          order_id: string | null
          public_url: string | null
          published_at: string | null
          review_url: string | null
          status: string
          thumbnail_url: string | null
          title: string
          updated_at: string
          youtube_url: string | null
        }
        Insert: {
          body?: string | null
          channel?: string | null
          content_type: string
          created_at?: string
          customer_feedback?: string | null
          customer_id: string
          customer_visible?: boolean
          featured_image_url?: string | null
          format?: string | null
          id?: string
          order_id?: string | null
          public_url?: string | null
          published_at?: string | null
          review_url?: string | null
          status?: string
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          youtube_url?: string | null
        }
        Update: {
          body?: string | null
          channel?: string | null
          content_type?: string
          created_at?: string
          customer_feedback?: string | null
          customer_id?: string
          customer_visible?: boolean
          featured_image_url?: string | null
          format?: string | null
          id?: string
          order_id?: string | null
          public_url?: string | null
          published_at?: string | null
          review_url?: string | null
          status?: string
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          youtube_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverable_feedback: {
        Row: {
          comment: string | null
          created_at: string
          customer_id: string
          deliverable_id: string
          id: string
          order_id: string
          question: string | null
          rating: number
          version: number
        }
        Insert: {
          comment?: string | null
          created_at?: string
          customer_id: string
          deliverable_id: string
          id?: string
          order_id: string
          question?: string | null
          rating: number
          version?: number
        }
        Update: {
          comment?: string | null
          created_at?: string
          customer_id?: string
          deliverable_id?: string
          id?: string
          order_id?: string
          question?: string | null
          rating?: number
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "deliverable_feedback_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverable_feedback_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverable_reviews: {
        Row: {
          actor_id: string | null
          actor_name: string | null
          comment: string | null
          created_at: string
          customer_id: string
          decision: string
          deliverable_id: string
          id: string
          order_id: string
        }
        Insert: {
          actor_id?: string | null
          actor_name?: string | null
          comment?: string | null
          created_at?: string
          customer_id: string
          decision: string
          deliverable_id: string
          id?: string
          order_id: string
        }
        Update: {
          actor_id?: string | null
          actor_name?: string | null
          comment?: string | null
          created_at?: string
          customer_id?: string
          decision?: string
          deliverable_id?: string
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverable_reviews_deliverable_id_fkey"
            columns: ["deliverable_id"]
            isOneToOne: false
            referencedRelation: "deliverables"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverable_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      deliverables: {
        Row: {
          agent: string | null
          approved_at: string | null
          approved_version: number | null
          category: string
          channel: string | null
          content: string | null
          created_at: string
          created_by_id: string | null
          created_by_type: string | null
          customer_feedback: string | null
          customer_id: string
          customer_visible: boolean
          description: string | null
          destinations: Json
          display_stage: string | null
          id: string
          idempotency_key: string | null
          image_url: string | null
          metadata: Json
          needs_review: boolean
          notes: string | null
          order_id: string | null
          phase: string | null
          phase_changed_at: string | null
          planned_at: string | null
          processing_started_at: string | null
          public_url: string | null
          publication_source: string | null
          published_at: string | null
          ready_at: string | null
          review_requested_at: string | null
          review_url: string | null
          started_at: string | null
          status: string
          title: string
          type: string
          updated_at: string
          version: number
          workflow_started_at: string | null
          workspace_id: string
        }
        Insert: {
          agent?: string | null
          approved_at?: string | null
          approved_version?: number | null
          category: string
          channel?: string | null
          content?: string | null
          created_at?: string
          created_by_id?: string | null
          created_by_type?: string | null
          customer_feedback?: string | null
          customer_id: string
          customer_visible?: boolean
          description?: string | null
          destinations?: Json
          display_stage?: string | null
          id?: string
          idempotency_key?: string | null
          image_url?: string | null
          metadata?: Json
          needs_review?: boolean
          notes?: string | null
          order_id?: string | null
          phase?: string | null
          phase_changed_at?: string | null
          planned_at?: string | null
          processing_started_at?: string | null
          public_url?: string | null
          publication_source?: string | null
          published_at?: string | null
          ready_at?: string | null
          review_requested_at?: string | null
          review_url?: string | null
          started_at?: string | null
          status?: string
          title: string
          type: string
          updated_at?: string
          version?: number
          workflow_started_at?: string | null
          workspace_id: string
        }
        Update: {
          agent?: string | null
          approved_at?: string | null
          approved_version?: number | null
          category?: string
          channel?: string | null
          content?: string | null
          created_at?: string
          created_by_id?: string | null
          created_by_type?: string | null
          customer_feedback?: string | null
          customer_id?: string
          customer_visible?: boolean
          description?: string | null
          destinations?: Json
          display_stage?: string | null
          id?: string
          idempotency_key?: string | null
          image_url?: string | null
          metadata?: Json
          needs_review?: boolean
          notes?: string | null
          order_id?: string | null
          phase?: string | null
          phase_changed_at?: string | null
          planned_at?: string | null
          processing_started_at?: string | null
          public_url?: string | null
          publication_source?: string | null
          published_at?: string | null
          ready_at?: string | null
          review_requested_at?: string | null
          review_url?: string | null
          started_at?: string | null
          status?: string
          title?: string
          type?: string
          updated_at?: string
          version?: number
          workflow_started_at?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliverables_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliverables_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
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
          name: string
          normalized_name: string | null
          notes: string | null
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
          name: string
          normalized_name?: string | null
          notes?: string | null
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
          name?: string
          normalized_name?: string | null
          notes?: string | null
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
      directory_engine_directories: {
        Row: {
          note: string | null
          resource_id: string
          updated_at: string
          validated: boolean
          validated_at: string | null
          validated_by: string | null
        }
        Insert: {
          note?: string | null
          resource_id: string
          updated_at?: string
          validated?: boolean
          validated_at?: string | null
          validated_by?: string | null
        }
        Update: {
          note?: string | null
          resource_id?: string
          updated_at?: string
          validated?: boolean
          validated_at?: string | null
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "directory_engine_directories_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: true
            referencedRelation: "delivery_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      directory_intake_keys: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          key_hash: string
          key_prefix: string
          last_used_at: string | null
          order_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          key_hash: string
          key_prefix: string
          last_used_at?: string | null
          order_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          key_hash?: string
          key_prefix?: string
          last_used_at?: string | null
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "directory_intake_keys_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      directory_inventories: {
        Row: {
          assets: Json
          attempts: number
          company_name: string | null
          created_at: string
          data: Json
          error: string | null
          id: string
          lease_until: string | null
          mailbox: Json
          order_id: string
          ready_at: string | null
          stage: string
          status: string
          trigger: string
          updated_at: string
          warnings: string[]
          website_url: string | null
        }
        Insert: {
          assets?: Json
          attempts?: number
          company_name?: string | null
          created_at?: string
          data?: Json
          error?: string | null
          id?: string
          lease_until?: string | null
          mailbox?: Json
          order_id: string
          ready_at?: string | null
          stage?: string
          status?: string
          trigger?: string
          updated_at?: string
          warnings?: string[]
          website_url?: string | null
        }
        Update: {
          assets?: Json
          attempts?: number
          company_name?: string | null
          created_at?: string
          data?: Json
          error?: string | null
          id?: string
          lease_until?: string | null
          mailbox?: Json
          order_id?: string
          ready_at?: string | null
          stage?: string
          status?: string
          trigger?: string
          updated_at?: string
          warnings?: string[]
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "directory_inventories_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      directory_runs: {
        Row: {
          ai_calls: number
          attempts: number
          blocked_reason: string | null
          created_at: string
          directory_name: string
          error: string | null
          finished_at: string | null
          id: string
          last_page: Json | null
          lease_until: string | null
          order_id: string
          public_url: string | null
          resource_id: string
          result_note: string | null
          resume_note: string | null
          session_id: string | null
          started_at: string | null
          status: string
          step_count: number
          steps: Json
          trigger: string
          updated_at: string
        }
        Insert: {
          ai_calls?: number
          attempts?: number
          blocked_reason?: string | null
          created_at?: string
          directory_name: string
          error?: string | null
          finished_at?: string | null
          id?: string
          last_page?: Json | null
          lease_until?: string | null
          order_id: string
          public_url?: string | null
          resource_id: string
          result_note?: string | null
          resume_note?: string | null
          session_id?: string | null
          started_at?: string | null
          status?: string
          step_count?: number
          steps?: Json
          trigger?: string
          updated_at?: string
        }
        Update: {
          ai_calls?: number
          attempts?: number
          blocked_reason?: string | null
          created_at?: string
          directory_name?: string
          error?: string | null
          finished_at?: string | null
          id?: string
          last_page?: Json | null
          lease_until?: string | null
          order_id?: string
          public_url?: string | null
          resource_id?: string
          result_note?: string | null
          resume_note?: string | null
          session_id?: string | null
          started_at?: string | null
          status?: string
          step_count?: number
          steps?: Json
          trigger?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "directory_runs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "directory_runs_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "delivery_resources"
            referencedColumns: ["id"]
          },
        ]
      }
      documentation_pages: {
        Row: {
          content: string
          created_at: string
          created_by: string
          id: string
          published_at: string | null
          revision: number
          slug: string
          sort_order: number
          status: string
          title: string
          updated_at: string
          updated_by: string
        }
        Insert: {
          content?: string
          created_at?: string
          created_by: string
          id?: string
          published_at?: string | null
          revision?: number
          slug: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
          updated_by: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string
          id?: string
          published_at?: string | null
          revision?: number
          slug?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
          updated_by?: string
        }
        Relationships: []
      }
      free_websites: {
        Row: {
          brand_name: string | null
          brand_url: string | null
          created_at: string
          id: string
          is_primary: boolean
          snapshot: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          brand_name?: string | null
          brand_url?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          snapshot?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          brand_name?: string | null
          brand_url?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          snapshot?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      funnel_events: {
        Row: {
          created_at: string
          device: string | null
          event: string
          id: string
          landing_page: string | null
          metadata: Json
          path: string | null
          referrer: string | null
          session_id: string
          source: string | null
          step: string | null
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          created_at?: string
          device?: string | null
          event: string
          id?: string
          landing_page?: string | null
          metadata?: Json
          path?: string | null
          referrer?: string | null
          session_id: string
          source?: string | null
          step?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string
          device?: string | null
          event?: string
          id?: string
          landing_page?: string | null
          metadata?: Json
          path?: string | null
          referrer?: string | null
          session_id?: string
          source?: string | null
          step?: string | null
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      growth_ai_message_assets: {
        Row: {
          created_at: string
          height: number | null
          id: string
          message_id: string
          position: number
          prompt: string | null
          public_url: string | null
          storage_path: string
          thread_id: string
          type: string
          user_id: string
          width: number | null
        }
        Insert: {
          created_at?: string
          height?: number | null
          id?: string
          message_id: string
          position?: number
          prompt?: string | null
          public_url?: string | null
          storage_path: string
          thread_id: string
          type?: string
          user_id: string
          width?: number | null
        }
        Update: {
          created_at?: string
          height?: number | null
          id?: string
          message_id?: string
          position?: number
          prompt?: string | null
          public_url?: string | null
          storage_path?: string
          thread_id?: string
          type?: string
          user_id?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "growth_ai_message_assets_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "growth_ai_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "growth_ai_message_assets_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "growth_ai_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_ai_messages: {
        Row: {
          analysis: Json | null
          attachments: Json
          content: string
          created_at: string
          id: string
          model: string | null
          role: string
          thread_id: string
          usage: Json | null
          user_id: string
        }
        Insert: {
          analysis?: Json | null
          attachments?: Json
          content: string
          created_at?: string
          id?: string
          model?: string | null
          role: string
          thread_id: string
          usage?: Json | null
          user_id?: string
        }
        Update: {
          analysis?: Json | null
          attachments?: Json
          content?: string
          created_at?: string
          id?: string
          model?: string | null
          role?: string
          thread_id?: string
          usage?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "growth_ai_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "growth_ai_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      growth_ai_threads: {
        Row: {
          created_at: string
          id: string
          order_id: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          order_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          order_id?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      integration_settings: {
        Row: {
          created_at: string
          enabled: boolean
          last_error: string | null
          last_health_check_at: string | null
          last_health_status: string | null
          provider: string
          public_configuration: Json
          updated_at: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          last_error?: string | null
          last_health_check_at?: string | null
          last_health_status?: string | null
          provider: string
          public_configuration?: Json
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          last_error?: string | null
          last_health_check_at?: string | null
          last_health_status?: string | null
          provider?: string
          public_configuration?: Json
          updated_at?: string
        }
        Relationships: []
      }
      internal_job_tokens: {
        Row: {
          created_at: string
          name: string
          token: string
        }
        Insert: {
          created_at?: string
          name: string
          token?: string
        }
        Update: {
          created_at?: string
          name?: string
          token?: string
        }
        Relationships: []
      }
      invitation_rate_limits: {
        Row: {
          attempts: number
          key: string
          window_start: string
        }
        Insert: {
          attempts?: number
          key: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      manual_fulfillment_accounts: {
        Row: {
          created_at: string
          note: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          note?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          note?: string | null
          user_id?: string
        }
        Relationships: []
      }
      medium_publish_jobs: {
        Row: {
          ai_calls: number
          attempts: number
          brand: string
          created_at: string
          draft_url: string | null
          error: string | null
          finished_at: string | null
          id: string
          item_id: string
          lease_until: string | null
          medium_url: string | null
          order_id: string | null
          revision: number
          scheduled_at: string
          session_id: string | null
          stage: string | null
          started_at: string | null
          status: string
          step_count: number
          steps: Json
          title: string
          trigger: string
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_calls?: number
          attempts?: number
          brand: string
          created_at?: string
          draft_url?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          item_id: string
          lease_until?: string | null
          medium_url?: string | null
          order_id?: string | null
          revision?: number
          scheduled_at?: string
          session_id?: string | null
          stage?: string | null
          started_at?: string | null
          status?: string
          step_count?: number
          steps?: Json
          title: string
          trigger?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_calls?: number
          attempts?: number
          brand?: string
          created_at?: string
          draft_url?: string | null
          error?: string | null
          finished_at?: string | null
          id?: string
          item_id?: string
          lease_until?: string | null
          medium_url?: string | null
          order_id?: string | null
          revision?: number
          scheduled_at?: string
          session_id?: string | null
          stage?: string | null
          started_at?: string | null
          status?: string
          step_count?: number
          steps?: Json
          title?: string
          trigger?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notification_broadcast_reads: {
        Row: {
          broadcast_id: string
          hidden_at: string | null
          read_at: string | null
          user_id: string
        }
        Insert: {
          broadcast_id: string
          hidden_at?: string | null
          read_at?: string | null
          user_id: string
        }
        Update: {
          broadcast_id?: string
          hidden_at?: string | null
          read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_broadcast_reads_broadcast_id_fkey"
            columns: ["broadcast_id"]
            isOneToOne: false
            referencedRelation: "notification_broadcasts"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_broadcasts: {
        Row: {
          audience: string
          body: string | null
          created_at: string
          created_by: string | null
          enabled: boolean
          expires_at: string | null
          id: string
          publish_at: string
          target_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          audience?: string
          body?: string | null
          created_at?: string
          created_by?: string | null
          enabled?: boolean
          expires_at?: string | null
          id?: string
          publish_at?: string
          target_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          audience?: string
          body?: string | null
          created_at?: string
          created_by?: string | null
          enabled?: boolean
          expires_at?: string | null
          id?: string
          publish_at?: string
          target_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      notification_type_settings: {
        Row: {
          enabled: boolean
          type: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          enabled?: boolean
          type: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          enabled?: boolean
          type?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          read_at: string | null
          target_url: string | null
          title: string
          type: string
          user_id: string
          workspace_id: string | null
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          read_at?: string | null
          target_url?: string | null
          title: string
          type: string
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          read_at?: string | null
          target_url?: string | null
          title?: string
          type?: string
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: []
      }
      onboarding_checklist: {
        Row: {
          completed_at: string | null
          dismissed: boolean
          step: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          dismissed?: boolean
          step: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          dismissed?: boolean
          step?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      onboarding_sessions: {
        Row: {
          answers: Json
          audience: string | null
          brand_name: string | null
          brand_url: string | null
          channels: string[]
          completed_at: string | null
          created_at: string
          current_step: number
          id: string
          objective: string | null
          phase: string
          target_market: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          answers?: Json
          audience?: string | null
          brand_name?: string | null
          brand_url?: string | null
          channels?: string[]
          completed_at?: string | null
          created_at?: string
          current_step?: number
          id?: string
          objective?: string | null
          phase?: string
          target_market?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: Json
          audience?: string | null
          brand_name?: string | null
          brand_url?: string | null
          channels?: string[]
          completed_at?: string | null
          created_at?: string
          current_step?: number
          id?: string
          objective?: string | null
          phase?: string
          target_market?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      one_time_packs: {
        Row: {
          amount_cents: number
          article_id: string | null
          article_url: string | null
          attempts: number
          brief: string | null
          created_at: string
          emailed_at: string | null
          environment: string
          error: string | null
          id: string
          kind: string
          order_id: string
          payment_intent: string
          post_due_at: string | null
          post_text: string | null
          post_url: string | null
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          amount_cents?: number
          article_id?: string | null
          article_url?: string | null
          attempts?: number
          brief?: string | null
          created_at?: string
          emailed_at?: string | null
          environment?: string
          error?: string | null
          id?: string
          kind: string
          order_id: string
          payment_intent: string
          post_due_at?: string | null
          post_text?: string | null
          post_url?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          article_id?: string | null
          article_url?: string | null
          attempts?: number
          brief?: string | null
          created_at?: string
          emailed_at?: string | null
          environment?: string
          error?: string | null
          id?: string
          kind?: string
          order_id?: string
          payment_intent?: string
          post_due_at?: string | null
          post_text?: string | null
          post_url?: string | null
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "one_time_packs_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_custom_rules: {
        Row: {
          feature_type: string
          id: string
          order_id: string
          quantity: number
          sort_order: number
          task_description_override: string | null
          task_title_override: string | null
        }
        Insert: {
          feature_type: string
          id?: string
          order_id: string
          quantity: number
          sort_order?: number
          task_description_override?: string | null
          task_title_override?: string | null
        }
        Update: {
          feature_type?: string
          id?: string
          order_id?: string
          quantity?: number
          sort_order?: number
          task_description_override?: string | null
          task_title_override?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_custom_rules_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_delivery_items: {
        Row: {
          blocked_reason: string | null
          completed_at: string | null
          created_at: string
          customer_visible: boolean
          delivery_resource_id: string | null
          description: string | null
          display_stage: string | null
          id: string
          manually_overridden: boolean
          operator_id: string | null
          order_id: string
          phase: string | null
          phase_changed_at: string | null
          processing_started_at: string | null
          proof_note: string | null
          proof_url: string | null
          resource_snapshot: Json
          rule_id: string | null
          schedule_locked: boolean
          scheduled_for: string
          sort_order: number
          status: string
          title: string
          updated_at: string
          verified_at: string | null
          workflow_started_at: string | null
        }
        Insert: {
          blocked_reason?: string | null
          completed_at?: string | null
          created_at?: string
          customer_visible?: boolean
          delivery_resource_id?: string | null
          description?: string | null
          display_stage?: string | null
          id?: string
          manually_overridden?: boolean
          operator_id?: string | null
          order_id: string
          phase?: string | null
          phase_changed_at?: string | null
          processing_started_at?: string | null
          proof_note?: string | null
          proof_url?: string | null
          resource_snapshot?: Json
          rule_id?: string | null
          schedule_locked?: boolean
          scheduled_for?: string
          sort_order?: number
          status?: string
          title: string
          updated_at?: string
          verified_at?: string | null
          workflow_started_at?: string | null
        }
        Update: {
          blocked_reason?: string | null
          completed_at?: string | null
          created_at?: string
          customer_visible?: boolean
          delivery_resource_id?: string | null
          description?: string | null
          display_stage?: string | null
          id?: string
          manually_overridden?: boolean
          operator_id?: string | null
          order_id?: string
          phase?: string | null
          phase_changed_at?: string | null
          processing_started_at?: string | null
          proof_note?: string | null
          proof_url?: string | null
          resource_snapshot?: Json
          rule_id?: string | null
          schedule_locked?: boolean
          scheduled_for?: string
          sort_order?: number
          status?: string
          title?: string
          updated_at?: string
          verified_at?: string | null
          workflow_started_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_delivery_items_delivery_resource_id_fkey"
            columns: ["delivery_resource_id"]
            isOneToOne: false
            referencedRelation: "delivery_resources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_delivery_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          admin_note: string | null
          amount_paid_cents: number
          archived_at: string | null
          auto_approve_content: boolean
          automation_paused: boolean
          automation_paused_until: string | null
          automation_prepared_at: string | null
          automation_test: boolean
          brief_deadline_at: string | null
          brief_locked_at: string | null
          campaign_report_sent_at: string | null
          completion_recap_seen_at: string | null
          created_at: string
          currency: string
          customer_email: string | null
          customer_id: string | null
          ends_at: string | null
          environment: string
          fulfillment_completed_at: string | null
          fulfillment_status: string
          id: string
          metadata: Json
          organization_id: string | null
          parent_order_id: string | null
          payment_changed_at: string | null
          payment_changed_by: string | null
          payment_source: string
          product_id: string | null
          product_revision_id: string | null
          purchased_at: string | null
          review_mode_chosen_at: string | null
          starts_at: string | null
          status: string
          stripe_checkout_session_id: string | null
          stripe_customer_id: string | null
          stripe_invoice_id: string | null
          stripe_payment_intent_id: string | null
          stripe_subscription_id: string | null
          subscription_cycle: boolean
          updated_at: string
          work_launch_source: string | null
        }
        Insert: {
          admin_note?: string | null
          amount_paid_cents?: number
          archived_at?: string | null
          auto_approve_content?: boolean
          automation_paused?: boolean
          automation_paused_until?: string | null
          automation_prepared_at?: string | null
          automation_test?: boolean
          brief_deadline_at?: string | null
          brief_locked_at?: string | null
          campaign_report_sent_at?: string | null
          completion_recap_seen_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_id?: string | null
          ends_at?: string | null
          environment?: string
          fulfillment_completed_at?: string | null
          fulfillment_status?: string
          id?: string
          metadata?: Json
          organization_id?: string | null
          parent_order_id?: string | null
          payment_changed_at?: string | null
          payment_changed_by?: string | null
          payment_source?: string
          product_id?: string | null
          product_revision_id?: string | null
          purchased_at?: string | null
          review_mode_chosen_at?: string | null
          starts_at?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          subscription_cycle?: boolean
          updated_at?: string
          work_launch_source?: string | null
        }
        Update: {
          admin_note?: string | null
          amount_paid_cents?: number
          archived_at?: string | null
          auto_approve_content?: boolean
          automation_paused?: boolean
          automation_paused_until?: string | null
          automation_prepared_at?: string | null
          automation_test?: boolean
          brief_deadline_at?: string | null
          brief_locked_at?: string | null
          campaign_report_sent_at?: string | null
          completion_recap_seen_at?: string | null
          created_at?: string
          currency?: string
          customer_email?: string | null
          customer_id?: string | null
          ends_at?: string | null
          environment?: string
          fulfillment_completed_at?: string | null
          fulfillment_status?: string
          id?: string
          metadata?: Json
          organization_id?: string | null
          parent_order_id?: string | null
          payment_changed_at?: string | null
          payment_changed_by?: string | null
          payment_source?: string
          product_id?: string | null
          product_revision_id?: string | null
          purchased_at?: string | null
          review_mode_chosen_at?: string | null
          starts_at?: string | null
          status?: string
          stripe_checkout_session_id?: string | null
          stripe_customer_id?: string | null
          stripe_invoice_id?: string | null
          stripe_payment_intent_id?: string | null
          stripe_subscription_id?: string | null
          subscription_cycle?: boolean
          updated_at?: string
          work_launch_source?: string | null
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
          audience_signals: Json
          audience_source: string
          audience_type: string
          country: string | null
          created_at: string
          customer_owner_id: string | null
          domain: string | null
          id: string
          internal_notes: string | null
          name: string
          needs_review: boolean
          questionnaire_answers: Json
          selected_social_networks: string[]
          target_market: string | null
          timezone: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          active?: boolean
          archived_at?: string | null
          audience_confidence?: number
          audience_signals?: Json
          audience_source?: string
          audience_type?: string
          country?: string | null
          created_at?: string
          customer_owner_id?: string | null
          domain?: string | null
          id?: string
          internal_notes?: string | null
          name?: string
          needs_review?: boolean
          questionnaire_answers?: Json
          selected_social_networks?: string[]
          target_market?: string | null
          timezone?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          active?: boolean
          archived_at?: string | null
          audience_confidence?: number
          audience_signals?: Json
          audience_source?: string
          audience_type?: string
          country?: string | null
          created_at?: string
          customer_owner_id?: string | null
          domain?: string | null
          id?: string
          internal_notes?: string | null
          name?: string
          needs_review?: boolean
          questionnaire_answers?: Json
          selected_social_networks?: string[]
          target_market?: string | null
          timezone?: string | null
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
          payload: Json
          processed_at: string | null
          processing_started_at: string | null
          processing_status: string
          processing_token: string | null
          stripe_event_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          environment?: string
          error_message?: string | null
          event_type: string
          id?: string
          payload?: Json
          processed_at?: string | null
          processing_started_at?: string | null
          processing_status?: string
          processing_token?: string | null
          stripe_event_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          environment?: string
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json
          processed_at?: string | null
          processing_started_at?: string | null
          processing_status?: string
          processing_token?: string | null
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
      product_events: {
        Row: {
          id: string
          metadata: Json
          name: string
          occurred_at: string
          user_id: string | null
        }
        Insert: {
          id?: string
          metadata?: Json
          name: string
          occurred_at?: string
          user_id?: string | null
        }
        Update: {
          id?: string
          metadata?: Json
          name?: string
          occurred_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      product_resource_rules: {
        Row: {
          active: boolean
          audience_condition: string
          created_at: string
          delivery_resource_id: string | null
          feature_type: string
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
        Insert: {
          active?: boolean
          audience_condition?: string
          created_at?: string
          delivery_resource_id?: string | null
          feature_type?: string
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
          feature_type?: string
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
          configuration_snapshot: Json
          created_at: string
          created_by: string | null
          id: string
          product_id: string
          revision_number: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          active_from?: string
          configuration_snapshot: Json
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
          configuration_snapshot?: Json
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
          internal_name: string | null
          name: string
          stripe_price_id: string | null
          stripe_product_id: string | null
          type: string
          updated_at: string
          upgrade_from_code: string | null
        }
        Insert: {
          active?: boolean
          archived_at?: string | null
          code: string
          created_at?: string
          default_duration_days?: number
          description?: string | null
          id?: string
          internal_name?: string | null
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
          internal_name?: string | null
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
          deletion_scheduled_for: string | null
          display_name: string | null
          email: string | null
          full_name: string | null
          id: string
          last_workspace_id: string | null
          preferences: Json
          updated_at: string
        }
        Insert: {
          active?: boolean
          avatar_url?: string | null
          created_at?: string
          deletion_scheduled_for?: string | null
          display_name?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          last_workspace_id?: string | null
          preferences?: Json
          updated_at?: string
        }
        Update: {
          active?: boolean
          avatar_url?: string | null
          created_at?: string
          deletion_scheduled_for?: string | null
          display_name?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          last_workspace_id?: string | null
          preferences?: Json
          updated_at?: string
        }
        Relationships: []
      }
      public_tool_usage: {
        Row: {
          bucket: string
          day: string
          uses: number
        }
        Insert: {
          bucket: string
          day?: string
          uses?: number
        }
        Update: {
          bucket?: string
          day?: string
          uses?: number
        }
        Relationships: []
      }
      publications: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          domain_verified: boolean
          id: string
          name: string
          subdomain: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          domain_verified?: boolean
          id?: string
          name: string
          subdomain: string
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          domain_verified?: boolean
          id?: string
          name?: string
          subdomain?: string
        }
        Relationships: []
      }
      publishing_directives: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          payload: Json
          platform: string
          public_url: string | null
          remote_content_id: string | null
          state: string
          studio_item_id: string
          updated_at: string
          user_id: string
          version: number
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          payload: Json
          platform: string
          public_url?: string | null
          remote_content_id?: string | null
          state?: string
          studio_item_id: string
          updated_at?: string
          user_id: string
          version: number
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          payload?: Json
          platform?: string
          public_url?: string | null
          remote_content_id?: string | null
          state?: string
          studio_item_id?: string
          updated_at?: string
          user_id?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "publishing_directives_studio_item_id_fkey"
            columns: ["studio_item_id"]
            isOneToOne: false
            referencedRelation: "brand_studio_items"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_accounts: {
        Row: {
          code: string
          created_at: string
          join_ip_hash: string | null
          payout_detail: Json
          payout_hold_until: string | null
          payout_method: string | null
          rules_accepted_at: string
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          join_ip_hash?: string | null
          payout_detail?: Json
          payout_hold_until?: string | null
          payout_method?: string | null
          rules_accepted_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          join_ip_hash?: string | null
          payout_detail?: Json
          payout_hold_until?: string | null
          payout_method?: string | null
          rules_accepted_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referral_attributions: {
        Row: {
          affiliate_user_id: string
          code: string
          created_at: string
          email_hash: string | null
          email_norm_hash: string | null
          flagged: boolean
          ip_hash: string | null
          referred_user_id: string
        }
        Insert: {
          affiliate_user_id: string
          code: string
          created_at?: string
          email_hash?: string | null
          email_norm_hash?: string | null
          flagged?: boolean
          ip_hash?: string | null
          referred_user_id: string
        }
        Update: {
          affiliate_user_id?: string
          code?: string
          created_at?: string
          email_hash?: string | null
          email_norm_hash?: string | null
          flagged?: boolean
          ip_hash?: string | null
          referred_user_id?: string
        }
        Relationships: []
      }
      referral_clicks: {
        Row: {
          code: string
          created_at: string
          id: string
          ip_hash: string | null
          landing_path: string | null
          referrer_host: string | null
          user_agent: string | null
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          landing_path?: string | null
          referrer_host?: string | null
          user_agent?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          ip_hash?: string | null
          landing_path?: string | null
          referrer_host?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      referral_commissions: {
        Row: {
          affiliate_user_id: string
          amount_cents: number
          created_at: string
          currency: string
          eligible_at: string
          id: string
          kind: string
          original_amount_cents: number | null
          parent_id: string | null
          payout_id: string | null
          reason: string | null
          referred_user_id: string
          status: string
          status_before_dispute: string | null
          stripe_payment_intent: string | null
          stripe_session_id: string
          updated_at: string
        }
        Insert: {
          affiliate_user_id: string
          amount_cents: number
          created_at?: string
          currency?: string
          eligible_at: string
          id?: string
          kind?: string
          original_amount_cents?: number | null
          parent_id?: string | null
          payout_id?: string | null
          reason?: string | null
          referred_user_id: string
          status?: string
          status_before_dispute?: string | null
          stripe_payment_intent?: string | null
          stripe_session_id: string
          updated_at?: string
        }
        Update: {
          affiliate_user_id?: string
          amount_cents?: number
          created_at?: string
          currency?: string
          eligible_at?: string
          id?: string
          kind?: string
          original_amount_cents?: number | null
          parent_id?: string | null
          payout_id?: string | null
          reason?: string | null
          referred_user_id?: string
          status?: string
          status_before_dispute?: string | null
          stripe_payment_intent?: string | null
          stripe_session_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      referral_fraud_signals: {
        Row: {
          affiliate_user_id: string | null
          code: string | null
          created_at: string
          detail: Json
          id: string
          referred_user_id: string | null
          resolved_at: string | null
          signal_type: string
        }
        Insert: {
          affiliate_user_id?: string | null
          code?: string | null
          created_at?: string
          detail?: Json
          id?: string
          referred_user_id?: string | null
          resolved_at?: string | null
          signal_type: string
        }
        Update: {
          affiliate_user_id?: string | null
          code?: string | null
          created_at?: string
          detail?: Json
          id?: string
          referred_user_id?: string | null
          resolved_at?: string | null
          signal_type?: string
        }
        Relationships: []
      }
      referral_payouts: {
        Row: {
          amount_cents: number
          currency: string
          detail_snapshot: Json | null
          id: string
          method: string | null
          note: string | null
          paypal_batch_id: string | null
          reference: string | null
          requested_at: string
          resolved_at: string | null
          resolved_by: string | null
          source: string
          status: string
          user_id: string
          wise_transfer_id: number | null
        }
        Insert: {
          amount_cents: number
          currency?: string
          detail_snapshot?: Json | null
          id?: string
          method?: string | null
          note?: string | null
          paypal_batch_id?: string | null
          reference?: string | null
          requested_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          source?: string
          status?: string
          user_id: string
          wise_transfer_id?: number | null
        }
        Update: {
          amount_cents?: number
          currency?: string
          detail_snapshot?: Json | null
          id?: string
          method?: string | null
          note?: string | null
          paypal_batch_id?: string | null
          reference?: string | null
          requested_at?: string
          resolved_at?: string | null
          resolved_by?: string | null
          source?: string
          status?: string
          user_id?: string
          wise_transfer_id?: number | null
        }
        Relationships: []
      }
      seo_index_status: {
        Row: {
          coverage_state: string | null
          impressions: number
          indexed: boolean
          inspected_at: string | null
          post_id: string | null
          updated_at: string
          url: string
        }
        Insert: {
          coverage_state?: string | null
          impressions?: number
          indexed?: boolean
          inspected_at?: string | null
          post_id?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          coverage_state?: string | null
          impressions?: number
          indexed?: boolean
          inspected_at?: string | null
          post_id?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      seo_maintenance_runs: {
        Row: {
          id: string
          ran_at: string
          summary: Json
          trigger: string
        }
        Insert: {
          id?: string
          ran_at?: string
          summary?: Json
          trigger?: string
        }
        Update: {
          id?: string
          ran_at?: string
          summary?: Json
          trigger?: string
        }
        Relationships: []
      }
      social_channels: {
        Row: {
          active: boolean
          created_at: string
          key: string
          name: string
          requires_feature: string | null
          sort_order: number
        }
        Insert: {
          active?: boolean
          created_at?: string
          key: string
          name: string
          requires_feature?: string | null
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          key?: string
          name?: string
          requires_feature?: string | null
          sort_order?: number
        }
        Relationships: []
      }
      social_connections: {
        Row: {
          account_ref: string | null
          created_at: string
          display_name: string | null
          handle: string | null
          id: string
          instance: string | null
          key_ciphertext: string
          network: string
          reconnect_required: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          account_ref?: string | null
          created_at?: string
          display_name?: string | null
          handle?: string | null
          id?: string
          instance?: string | null
          key_ciphertext: string
          network: string
          reconnect_required?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          account_ref?: string | null
          created_at?: string
          display_name?: string | null
          handle?: string | null
          id?: string
          instance?: string | null
          key_ciphertext?: string
          network?: string
          reconnect_required?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      social_mastodon_apps: {
        Row: {
          client_id: string
          client_secret: string
          created_at: string
          id: string
          instance: string
          redirect_uri: string
        }
        Insert: {
          client_id: string
          client_secret: string
          created_at?: string
          id?: string
          instance: string
          redirect_uri: string
        }
        Update: {
          client_id?: string
          client_secret?: string
          created_at?: string
          id?: string
          instance?: string
          redirect_uri?: string
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          id: string
          item_id: string
          network: string
          posted_at: string
          remote_id: string | null
          url: string | null
          user_id: string
        }
        Insert: {
          id?: string
          item_id: string
          network: string
          posted_at?: string
          remote_id?: string | null
          url?: string | null
          user_id: string
        }
        Update: {
          id?: string
          item_id?: string
          network?: string
          posted_at?: string
          remote_id?: string | null
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      studio_article_settings: {
        Row: {
          free_website_id: string | null
          order_id: string | null
          scope_key: string
          settings: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          free_website_id?: string | null
          order_id?: string | null
          scope_key: string
          settings?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          free_website_id?: string | null
          order_id?: string | null
          scope_key?: string
          settings?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      studio_style_previews: {
        Row: {
          created_at: string
          id: string
          image_path: string | null
          period: string
          prompt: string
          purpose: string
          scope_key: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          image_path?: string | null
          period: string
          prompt?: string
          purpose: string
          scope_key: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          image_path?: string | null
          period?: string
          prompt?: string
          purpose?: string
          scope_key?: string
          user_id?: string
        }
        Relationships: []
      }
      studio_title_jobs: {
        Row: {
          campaign_id: string | null
          created_at: string
          error_message: string | null
          scope_key: string
          state: string
          updated_at: string
          user_id: string
        }
        Insert: {
          campaign_id?: string | null
          created_at?: string
          error_message?: string | null
          scope_key: string
          state?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign_id?: string | null
          created_at?: string
          error_message?: string | null
          scope_key?: string
          state?: string
          updated_at?: string
          user_id?: string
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
      support_chat_sessions: {
        Row: {
          continuity_token: string
          created_at: string
          user_id: string
          welcomed_at: string | null
        }
        Insert: {
          continuity_token?: string
          created_at?: string
          user_id: string
          welcomed_at?: string | null
        }
        Update: {
          continuity_token?: string
          created_at?: string
          user_id?: string
          welcomed_at?: string | null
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
      user_workspace_preferences: {
        Row: {
          overview_prefs: Json
          sidebar_grouping: Json
          sidebar_order: string[]
          updated_at: string
          user_id: string
          workspace_id: string
        }
        Insert: {
          overview_prefs?: Json
          sidebar_grouping?: Json
          sidebar_order?: string[]
          updated_at?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          overview_prefs?: Json
          sidebar_grouping?: Json
          sidebar_order?: string[]
          updated_at?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_workspace_preferences_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      visibility_scans: {
        Row: {
          content_coverage: number
          domain: string
          entity_clarity: number
          evidence: Json
          id: string
          scanned_at: string
          score: number
          source_diversity: number
          technical_discoverability: number
          user_id: string | null
          web_presence: number
        }
        Insert: {
          content_coverage?: number
          domain: string
          entity_clarity?: number
          evidence?: Json
          id?: string
          scanned_at?: string
          score: number
          source_diversity?: number
          technical_discoverability?: number
          user_id?: string | null
          web_presence?: number
        }
        Update: {
          content_coverage?: number
          domain?: string
          entity_clarity?: number
          evidence?: Json
          id?: string
          scanned_at?: string
          score?: number
          source_diversity?: number
          technical_discoverability?: number
          user_id?: string | null
          web_presence?: number
        }
        Relationships: []
      }
      visibility_session_locks: {
        Row: {
          order_id: string
          started_at: string
        }
        Insert: {
          order_id: string
          started_at?: string
        }
        Update: {
          order_id?: string
          started_at?: string
        }
        Relationships: []
      }
      website_competitors: {
        Row: {
          created_at: string
          domain: string | null
          id: string
          name: string
          order_id: string | null
          updated_at: string
          url: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          domain?: string | null
          id?: string
          name: string
          order_id?: string | null
          updated_at?: string
          url?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          domain?: string | null
          id?: string
          name?: string
          order_id?: string | null
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wise_signing_keys: {
        Row: {
          created_at: string
          id: number
          private_pem: string
          public_pem: string
        }
        Insert: {
          created_at?: string
          id?: number
          private_pem: string
          public_pem: string
        }
        Update: {
          created_at?: string
          id?: number
          private_pem?: string
          public_pem?: string
        }
        Relationships: []
      }
      workspace_admin_requests: {
        Row: {
          actor_id: string
          created_at: string
          order_id: string | null
          request_hash: string
          request_key: string
        }
        Insert: {
          actor_id: string
          created_at?: string
          order_id?: string | null
          request_hash: string
          request_key: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          order_id?: string | null
          request_hash?: string
          request_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_admin_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_channels: {
        Row: {
          channel: string
          enabled: boolean
          order_id: string
          updated_at: string
        }
        Insert: {
          channel: string
          enabled?: boolean
          order_id: string
          updated_at?: string
        }
        Update: {
          channel?: string
          enabled?: boolean
          order_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_channels_channel_fkey"
            columns: ["channel"]
            isOneToOne: false
            referencedRelation: "social_channels"
            referencedColumns: ["key"]
          },
          {
            foreignKeyName: "workspace_channels_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_invitation_codes: {
        Row: {
          code: string
          code_hash: string
          created_at: string
          created_by: string
          custom_quantities: Json
          environment: string
          id: string
          order_id: string | null
          pack_code: string
          redeemed_at: string | null
          redeemed_by: string | null
          startup_name: string
          status: string
          updated_at: string
          website_url: string | null
        }
        Insert: {
          code: string
          code_hash: string
          created_at?: string
          created_by: string
          custom_quantities?: Json
          environment?: string
          id?: string
          order_id?: string | null
          pack_code: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          startup_name: string
          status?: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          code?: string
          code_hash?: string
          created_at?: string
          created_by?: string
          custom_quantities?: Json
          environment?: string
          id?: string
          order_id?: string | null
          pack_code?: string
          redeemed_at?: string | null
          redeemed_by?: string | null
          startup_name?: string
          status?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invitation_codes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_invitation_contexts: {
        Row: {
          created_at: string
          expires_at: string
          invitation_id: string
          token_hash: string
        }
        Insert: {
          created_at?: string
          expires_at?: string
          invitation_id: string
          token_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          invitation_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invitation_contexts_invitation_id_fkey"
            columns: ["invitation_id"]
            isOneToOne: false
            referencedRelation: "workspace_invitation_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_news: {
        Row: {
          created_at: string
          created_by: string | null
          description: string
          id: string
          image_url: string | null
          link_label: string | null
          title: string
          url: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          image_url?: string | null
          link_label?: string | null
          title: string
          url: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string
          id?: string
          image_url?: string | null
          link_label?: string | null
          title?: string
          url?: string
        }
        Relationships: []
      }
      workspace_news_reads: {
        Row: {
          news_id: string
          opened_at: string
          user_id: string
        }
        Insert: {
          news_id: string
          opened_at?: string
          user_id: string
        }
        Update: {
          news_id?: string
          opened_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_news_reads_news_id_fkey"
            columns: ["news_id"]
            isOneToOne: false
            referencedRelation: "workspace_news"
            referencedColumns: ["id"]
          },
        ]
      }
      writing_campaigns: {
        Row: {
          articles_count: number
          audience: string | null
          audience_notes: string | null
          audience_segments: string[]
          avoid: string | null
          bootstrapped_at: string | null
          brand_images: Json
          business_email: string | null
          competitor: Json | null
          competitors: Json
          countries: string[]
          created_at: string
          description: string
          goals: string[]
          id: string
          keywords: string[]
          keywords_error: string | null
          keywords_requested_at: string | null
          keywords_state: string
          language: string | null
          last_used_at: string | null
          logo_url: string | null
          name: string
          order_id: string | null
          other_info: string | null
          positioning: string | null
          posts_count: number
          presentation_image: string | null
          profile_generated_at: string | null
          seo_description: string | null
          setup_step: number
          slogan: string | null
          social_channels: string[]
          status: string
          tagline: string | null
          updated_at: string
          user_id: string
          website_url: string | null
        }
        Insert: {
          articles_count?: number
          audience?: string | null
          audience_notes?: string | null
          audience_segments?: string[]
          avoid?: string | null
          bootstrapped_at?: string | null
          brand_images?: Json
          business_email?: string | null
          competitor?: Json | null
          competitors?: Json
          countries?: string[]
          created_at?: string
          description?: string
          goals?: string[]
          id?: string
          keywords?: string[]
          keywords_error?: string | null
          keywords_requested_at?: string | null
          keywords_state?: string
          language?: string | null
          last_used_at?: string | null
          logo_url?: string | null
          name?: string
          order_id?: string | null
          other_info?: string | null
          positioning?: string | null
          posts_count?: number
          presentation_image?: string | null
          profile_generated_at?: string | null
          seo_description?: string | null
          setup_step?: number
          slogan?: string | null
          social_channels?: string[]
          status?: string
          tagline?: string | null
          updated_at?: string
          user_id: string
          website_url?: string | null
        }
        Update: {
          articles_count?: number
          audience?: string | null
          audience_notes?: string | null
          audience_segments?: string[]
          avoid?: string | null
          bootstrapped_at?: string | null
          brand_images?: Json
          business_email?: string | null
          competitor?: Json | null
          competitors?: Json
          countries?: string[]
          created_at?: string
          description?: string
          goals?: string[]
          id?: string
          keywords?: string[]
          keywords_error?: string | null
          keywords_requested_at?: string | null
          keywords_state?: string
          language?: string | null
          last_used_at?: string | null
          logo_url?: string | null
          name?: string
          order_id?: string | null
          other_info?: string | null
          positioning?: string | null
          posts_count?: number
          presentation_image?: string | null
          profile_generated_at?: string | null
          seo_description?: string | null
          setup_step?: number
          slogan?: string | null
          social_channels?: string[]
          status?: string
          tagline?: string | null
          updated_at?: string
          user_id?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "writing_campaigns_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acknowledge_completion_recap: {
        Args: { _workspace_id: string }
        Returns: Json
      }
      activate_campaign_automation_runtime: { Args: never; Returns: undefined }
      activate_complimentary_workspace: {
        Args: {
          _actor_id: string
          _environment: string
          _invitation_id: string
          _pack_code: string
          _startup_name: string
          _user_id: string
          _website_url: string
        }
        Returns: Json
      }
      activate_free_website: { Args: { _id: string }; Returns: string }
      admin_ai_credit_balances: {
        Args: { _users: string[] }
        Returns: {
          balance: number
          granted: number
          source: string
          user_id: string
        }[]
      }
      admin_clear_deliverable: {
        Args: { _deliverable_id: string }
        Returns: Json
      }
      admin_client_followup: {
        Args: {
          _action?: string
          _day?: number
          _order_id: string
          _value?: boolean
        }
        Returns: Json
      }
      admin_client_followup_board: { Args: never; Returns: Json }
      admin_delete_account: {
        Args: { _note: string; _user_id: string }
        Returns: Json
      }
      admin_delete_workspace: {
        Args: { _note: string; _order_id: string }
        Returns: Json
      }
      admin_notification_types: {
        Args: never
        Returns: {
          enabled: boolean
          last_sent: string
          sent: number
          type: string
        }[]
      }
      admin_override_payment: {
        Args: { _note: string; _order_id: string; _source: string }
        Returns: string
      }
      admin_pause_campaign: {
        Args: { _order_id: string; _until: string }
        Returns: Json
      }
      admin_postpone_campaign: {
        Args: { _deadline: string; _order_id: string }
        Returns: Json
      }
      admin_referral_payout_board: { Args: never; Returns: Json }
      admin_reset_work: {
        Args: { _deadline: string; _order_id: string }
        Returns: Json
      }
      admin_resolve_referral_payout: {
        Args: {
          _note?: string
          _paid: boolean
          _payout_id: string
          _reference: string
        }
        Returns: Json
      }
      admin_retire_empty_blog_article: {
        Args: {
          _expected_slug: string
          _expected_updated_at: string
          _id: string
        }
        Returns: Json
      }
      admin_save_site_footer: {
        Args: { _columns: Json; _revision: number }
        Returns: Json
      }
      admin_set_ai_credits: {
        Args: { _balance: number; _user: string }
        Returns: Json
      }
      admin_set_demo_mode: {
        Args: { _enabled: boolean; _user_id: string }
        Returns: Json
      }
      admin_set_order_auto_approve: {
        Args: { _enabled: boolean; _order_id: string }
        Returns: boolean
      }
      admin_set_studio_quota: {
        Args: { _kind: string; _left: number; _order: string }
        Returns: Json
      }
      admin_set_user_role: {
        Args: {
          _new_role: Database["public"]["Enums"]["app_role"]
          _target_user_id: string
        }
        Returns: string
      }
      admin_studio_quotas: {
        Args: { _users: string[] }
        Returns: {
          article_left: number
          order_id: string
          post_left: number
          user_id: string
        }[]
      }
      ai_credit_apply: {
        Args: { _cost_usd: number; _ledger_id: string; _status: string }
        Returns: Json
      }
      ai_credit_base_charge: {
        Args: { _cost_usd: number; _status: string }
        Returns: number
      }
      ai_credit_charge:
        | { Args: { _cost_usd: number; _status: string }; Returns: number }
        | {
            Args: { _action: string; _cost_usd: number; _status: string }
            Returns: number
          }
      ai_credit_hold: {
        Args: { _action: string; _amount: number; _uid: string }
        Returns: Json
      }
      ai_credit_record: {
        Args: {
          _action: string
          _cost_usd: number
          _effort: string
          _mode: string
          _model: string
          _request_id: string
          _status: string
          _thread: string
          _uid: string
        }
        Returns: Json
      }
      ai_credit_release: { Args: { _hold: string }; Returns: undefined }
      ai_credit_status: { Args: { _uid: string }; Returns: Json }
      apply_actual_directory_plan: {
        Args: { _order_id: string; _resource_ids: string[] }
        Returns: Json
      }
      apply_order_custom_quantities: {
        Args: { _order: string; _q: Json }
        Returns: undefined
      }
      approve_stale_reviews: { Args: never; Returns: number }
      article_editorial_signature: {
        Args: { _post: Database["public"]["Tables"]["blog_posts"]["Row"] }
        Returns: string
      }
      assign_directories: {
        Args: { _count?: number; _order_id: string; _resource_ids?: string[] }
        Returns: number
      }
      attribute_referral: { Args: { _code: string }; Returns: Json }
      authority_offer_at: {
        Args: { _completed_at: string; _starts_at: string }
        Returns: string
      }
      automation_order_eligible: {
        Args: { _workspace_id: string }
        Returns: boolean
      }
      brand_studio_activated_at: { Args: never; Returns: string }
      brand_studio_claim: {
        Args: {
          _item: string
          _request: string
          _revision: number
          _user: string
        }
        Returns: Json
      }
      brand_studio_finish: {
        Args: {
          _body: string
          _error: string
          _item: string
          _request: string
          _seo: Json
          _user: string
        }
        Returns: Json
      }
      brand_studio_quota: { Args: { _order: string }; Returns: Json }
      campaign_automation_context_hash: {
        Args: { _workspace_id: string }
        Returns: string
      }
      campaign_competitor_limit: {
        Args: { _order_id: string }
        Returns: number
      }
      campaign_production_open: {
        Args: { _order_id: string }
        Returns: boolean
      }
      campaign_work_actionable: {
        Args: {
          _content: string
          _now: string
          _planned_at: string
          _status: string
        }
        Returns: boolean
      }
      can_edit_brief_assets: { Args: { _order: string }; Returns: boolean }
      can_read_brief_assets: { Args: { _order: string }; Returns: boolean }
      cancel_account_deletion: { Args: never; Returns: undefined }
      cancel_referral_commission: {
        Args: { _session_id: string }
        Returns: undefined
      }
      choose_review_mode: {
        Args: { _auto: boolean; _order_id: string }
        Returns: boolean
      }
      claim_campaign_automation: {
        Args: { _job_id: string; _lease_id: string }
        Returns: Json
      }
      claim_client_provision: {
        Args: {
          _agent_key_id: string
          _hash: string
          _key: string
          _lease: string
        }
        Returns: Json
      }
      claim_directory_job: { Args: { _job_id: string }; Returns: Json }
      claim_directory_listing: { Args: { _listing_id: string }; Returns: Json }
      claim_public_tool_use: {
        Args: { _bucket: string; _limit: number }
        Returns: boolean
      }
      claim_stripe_event: {
        Args: {
          _environment: string
          _event_id: string
          _event_type: string
          _payload: Json
          _token: string
        }
        Returns: string
      }
      claim_style_preview: {
        Args: {
          _limit: number
          _period: string
          _prompt: string
          _purpose: string
          _scope: string
          _user: string
        }
        Returns: string
      }
      claim_visibility_session: { Args: { _order: string }; Returns: boolean }
      client_followup_evidence: { Args: { _order_id: string }; Returns: Json }
      complete_client_provision: {
        Args: {
          _customer_id: string
          _lease: string
          _payload: Json
          _request_id: string
        }
        Returns: Json
      }
      create_free_website: {
        Args: { _name: string; _objective: string; _url: string }
        Returns: string
      }
      create_monthly_referral_payouts: { Args: never; Returns: Json }
      delete_my_notification: { Args: { _id: string }; Returns: boolean }
      delete_owned_workspace: { Args: { _order_id: string }; Returns: Json }
      enqueue_campaign_automation: {
        Args: { _event_type?: string; _workspace_id: string }
        Returns: undefined
      }
      enqueue_campaign_continuations: { Args: never; Returns: number }
      ensure_all_standard_directories: { Args: never; Returns: number }
      ensure_standard_directories: {
        Args: { _order_id: string }
        Returns: Json
      }
      finish_datafast_credit: {
        Args: {
          _order_id: string
          _refund_id: string
          _succeeded: boolean
          _token: string
        }
        Returns: boolean
      }
      followup_reminder_board: { Args: never; Returns: Json }
      generate_order_items: { Args: { _order_id: string }; Returns: number }
      get_site_footer: { Args: never; Returns: Json }
      get_support_chat_session: { Args: never; Returns: string }
      get_workspace_video: { Args: never; Returns: Json }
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
      invitation_check: {
        Args: { _code_hash: string; _rate_key: string; _token_hash: string }
        Returns: Json
      }
      is_assigned_order_operator: {
        Args: { _order_id: string; _uid: string }
        Returns: boolean
      }
      is_disposable_email: { Args: { _email: string }; Returns: boolean }
      is_operator: { Args: { _uid: string }; Returns: boolean }
      is_owner: { Args: { _uid: string }; Returns: boolean }
      is_staff: { Args: { _uid: string }; Returns: boolean }
      is_studio_plan_order: { Args: { _order: string }; Returns: boolean }
      join_referral_program: { Args: { _code: string }; Returns: Json }
      lock_authority_purchase_route: {
        Args: { _attempt_id: string; _route: string }
        Returns: Json
      }
      lock_due_campaigns: { Args: never; Returns: number }
      main_blog_incident_restore: {
        Args: {
          _new: Database["public"]["Tables"]["blog_posts"]["Row"]
          _old: Database["public"]["Tables"]["blog_posts"]["Row"]
        }
        Returns: boolean
      }
      mark_accompaniment_seen: { Args: { _id: string }; Returns: undefined }
      mark_my_notifications_read: { Args: { _ids: string[] }; Returns: number }
      my_ai_credits: { Args: never; Returns: Json }
      my_directory: { Args: never; Returns: Json }
      my_news_unread: { Args: never; Returns: boolean }
      my_notifications: {
        Args: { _limit?: number; _workspace?: string }
        Returns: {
          body: string
          created_at: string
          id: string
          is_read: boolean
          source: string
          target_url: string
          title: string
          type: string
        }[]
      }
      my_studio_quota: { Args: { _order: string }; Returns: Json }
      normalized_email_hash: { Args: { _email: string }; Returns: string }
      notify_staff: {
        Args: {
          _body: string
          _title: string
          _type: string
          _url: string
          _ws: string
        }
        Returns: undefined
      }
      open_my_news: { Args: { _news_id: string }; Returns: undefined }
      open_referral_payout: {
        Args: { _source: string; _uid: string }
        Returns: Json
      }
      order_work_open: { Args: { _order_id: string }; Returns: boolean }
      order_work_open_v2: { Args: { _order_id: string }; Returns: boolean }
      plan_order: {
        Args: { _order_id: string; _revision_id?: string }
        Returns: {
          delivery_resource_id: string
          description: string
          idx: number
          resource_snapshot: Json
          rule_id: string
          scheduled_for: string
          title: string
        }[]
      }
      prepare_authorized_campaigns: { Args: never; Returns: number }
      preview_authority_simulation: {
        Args: { _order_id: string; _stage?: string }
        Returns: Json
      }
      preview_schedule: {
        Args: {
          _audience?: string
          _duration: number
          _networks?: string[]
          _rules: Json
        }
        Returns: {
          day_offset: number
          idx: number
          title: string
        }[]
      }
      promote_ready_items: { Args: never; Returns: number }
      provision_account_identity: { Args: { _email: string }; Returns: string }
      provision_invite_permission: {
        Args: { _agent_key_id: string; _request_id: string }
        Returns: boolean
      }
      publish_agent_blog_article: {
        Args: {
          _agent_key_id: string
          _expected_updated_at: string
          _published_at?: string
          _slug: string
        }
        Returns: Json
      }
      publish_product_revision: {
        Args: { _product_id: string; _rules: Json }
        Returns: string
      }
      recalc_pending: {
        Args: { _apply?: boolean; _order_id: string; _revision_id?: string }
        Returns: Json
      }
      reconcile_campaign_automation: { Args: never; Returns: number }
      record_agent_directory: {
        Args: {
          _agent_id: string
          _name: string
          _order_id: string
          _proof_note?: string
          _proof_url?: string
          _status: string
          _website_url: string
        }
        Returns: Json
      }
      record_fraud_signal: {
        Args: {
          _aff: string
          _code: string
          _detail?: Json
          _referred: string
          _type: string
        }
        Returns: undefined
      }
      record_intake_directory: {
        Args: {
          _listing_url: string
          _name: string
          _order_id: string
          _status: string
          _website_url: string
        }
        Returns: Json
      }
      record_referral_commission: {
        Args: {
          _amount_cents: number
          _currency: string
          _session_id: string
          _user_id: string
        }
        Returns: Json
      }
      redeem_workspace_invitation: {
        Args: { _token_hash: string; _user_id: string }
        Returns: Json
      }
      referral_code_base: { Args: { _name: string }; Returns: string }
      referral_dashboard: { Args: never; Returns: Json }
      referral_fraud_board: { Args: never; Returns: Json }
      referral_payout_recount: {
        Args: { _payout_id: string }
        Returns: undefined
      }
      region_matches: {
        Args: { _market: string; _resource_region: string }
        Returns: boolean
      }
      remember_owned_workspace: {
        Args: { _order_id: string }
        Returns: boolean
      }
      request_account_deletion: { Args: never; Returns: string }
      request_addon_setup: {
        Args: { _addon: string; _order_id: string }
        Returns: undefined
      }
      request_referral_payout: { Args: never; Returns: Json }
      reserve_authority_purchase: {
        Args: {
          _environment: string
          _request_key: string
          _user_id: string
          _workspace_id: string
        }
        Returns: Json
      }
      reserve_datafast_credit: {
        Args: { _order_id: string; _token: string; _user_id: string }
        Returns: Json
      }
      resolve_account_stage: { Args: never; Returns: Json }
      resolve_authority_offer: {
        Args: { _workspace_id?: string }
        Returns: Json
      }
      reverse_referral_commission: {
        Args: {
          _kind: string
          _paid_cents: number
          _payment_intent: string
          _ref: string
          _reversed_cents: number
          _session_id: string
        }
        Returns: Json
      }
      review_content_item: {
        Args: { _decision: string; _feedback?: string; _id: string }
        Returns: string
      }
      review_deliverable: {
        Args: { _decision: string; _feedback?: string; _id: string }
        Returns: string
      }
      review_referral_fraud: {
        Args: { _affiliate_user_id: string; _approve: boolean; _note?: string }
        Returns: Json
      }
      save_agent_delivery: {
        Args: {
          _agent_id: string
          _deliverable_id: string
          _expected_status: string
          _expected_version: number
          _patch: Json
          _request_hash: string
          _request_key: string
        }
        Returns: Json
      }
      save_brand_brief: {
        Args: { _data: Json; _order_id: string }
        Returns: string
      }
      save_campaign_images: {
        Args: { _key: string; _order_id: string; _url: string }
        Returns: string
      }
      save_client_instructions: {
        Args: {
          _data: Json
          _dismiss?: boolean
          _expected_revision: number
          _order_id: string
          _submit?: boolean
        }
        Returns: Json
      }
      save_deliverable_draft: {
        Args: { _content: string; _deliverable_id: string }
        Returns: Json
      }
      save_referral_payout_detail: {
        Args: { _detail: Json; _method: string }
        Returns: Json
      }
      schedule_items: { Args: { _order_id: string }; Returns: number }
      seed_authority_cycle_brief: {
        Args: { _order_id: string }
        Returns: undefined
      }
      set_auto_approve_content: {
        Args: { _enabled: boolean; _order_id: string }
        Returns: boolean
      }
      set_my_notification_read: {
        Args: { _id: string; _read: boolean }
        Returns: boolean
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      standard_directory_ids: { Args: never; Returns: string[] }
      start_due_work: { Args: { _order_id: string }; Returns: number }
      start_work_now:
        | { Args: { _order_id: string }; Returns: string }
        | { Args: { _confirmed: boolean; _order_id: string }; Returns: string }
      submit_deliverable_feedback: {
        Args: { _comment?: string; _deliverable_id: string; _rating: number }
        Returns: Json
      }
      sync_order_deliverables: { Args: { _order_id: string }; Returns: number }
      system_mark_referral_payout_sent: {
        Args: { _payout_id: string; _reference: string }
        Returns: Json
      }
      track_referral_click: {
        Args: { _code: string; _path?: string; _referrer?: string }
        Returns: Json
      }
      unavailable_blog_url_identities: {
        Args: { _source: string }
        Returns: {
          host: string
          path: string
        }[]
      }
      update_brand_brief: {
        Args: {
          _audience: string
          _brand_name: string
          _objective: string
          _order_id: string
          _positioning: string
          _target_market: string
        }
        Returns: string
      }
      update_my_workspace: {
        Args: { _market: string; _name: string }
        Returns: undefined
      }
      update_owned_workspace: {
        Args: { _name: string; _order_id: string }
        Returns: undefined
      }
      wake_campaign_automation: { Args: never; Returns: undefined }
      workflow_first: { Args: { _kind: string }; Returns: string }
      workflow_kind: {
        Args: { _category: string; _type: string }
        Returns: string
      }
      workflow_next: {
        Args: { _kind: string; _phase: string }
        Returns: string
      }
      workflow_step_minutes: {
        Args: { _id: string; _phase: string }
        Returns: number
      }
      workspace_admin_service: {
        Args: {
          _action: string
          _actor_id: string
          _agent_key_id?: string
          _input: Json
        }
        Returns: Json
      }
      writing_campaign_used: {
        Args: { _id: string; _kind: string }
        Returns: undefined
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
