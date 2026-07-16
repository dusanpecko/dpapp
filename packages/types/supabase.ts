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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      affiliates: {
        Row: {
          address: string | null
          created_at: string | null
          id: string
          name: string
          parish_id: string
          updated_at: string | null
        }
        Insert: {
          address?: string | null
          created_at?: string | null
          id?: string
          name: string
          parish_id: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string | null
          id?: string
          name?: string
          parish_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "affiliates_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      dioceses: {
        Row: {
          country: string
          created_at: string | null
          domain: string | null
          id: string
          name: string
          settings: Json | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          country?: string
          created_at?: string | null
          domain?: string | null
          id?: string
          name: string
          settings?: Json | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          country?: string
          created_at?: string | null
          domain?: string | null
          id?: string
          name?: string
          settings?: Json | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      events: {
        Row: {
          all_day: boolean | null
          created_at: string | null
          created_by: string | null
          description: string | null
          end_datetime: string | null
          external_link: string | null
          google_calendar_id: string | null
          google_event_id: string | null
          id: string
          image_url: string | null
          linked_article_id: string | null
          linked_component_id: string | null
          location: string | null
          parish_id: string
          published: boolean | null
          recurrence_rule: string | null
          recurring: Json | null
          start_datetime: string
          title: string
          updated_at: string | null
        }
        Insert: {
          all_day?: boolean | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_datetime?: string | null
          external_link?: string | null
          google_calendar_id?: string | null
          google_event_id?: string | null
          id?: string
          image_url?: string | null
          linked_article_id?: string | null
          linked_component_id?: string | null
          location?: string | null
          parish_id: string
          published?: boolean | null
          recurrence_rule?: string | null
          recurring?: Json | null
          start_datetime: string
          title: string
          updated_at?: string | null
        }
        Update: {
          all_day?: boolean | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_datetime?: string | null
          external_link?: string | null
          google_calendar_id?: string | null
          google_event_id?: string | null
          id?: string
          image_url?: string | null
          linked_article_id?: string | null
          linked_component_id?: string | null
          location?: string | null
          parish_id?: string
          published?: boolean | null
          recurrence_rule?: string | null
          recurring?: Json | null
          start_datetime?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          created_at: string | null
          data: Json
          email: string | null
          form_id: string
          id: string
          ip_address: unknown
          name: string | null
          notes: string | null
          parish_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string | null
          user_agent: string | null
        }
        Insert: {
          created_at?: string | null
          data?: Json
          email?: string | null
          form_id: string
          id?: string
          ip_address?: unknown
          name?: string | null
          notes?: string | null
          parish_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          data?: Json
          email?: string | null
          form_id?: string
          id?: string
          ip_address?: unknown
          name?: string | null
          notes?: string | null
          parish_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      forms: {
        Row: {
          closes_at: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          fields: Json
          id: string
          is_active: boolean | null
          name: string
          opens_at: string | null
          parish_id: string
          settings: Json | null
          slug: string
          updated_at: string | null
        }
        Insert: {
          closes_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          fields?: Json
          id?: string
          is_active?: boolean | null
          name: string
          opens_at?: string | null
          parish_id: string
          settings?: Json | null
          slug: string
          updated_at?: string | null
        }
        Update: {
          closes_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          fields?: Json
          id?: string
          is_active?: boolean | null
          name?: string
          opens_at?: string | null
          parish_id?: string
          settings?: Json | null
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "forms_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "forms_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      galleries: {
        Row: {
          cover_image_id: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          id: string
          is_published: boolean | null
          parish_id: string
          published_at: string | null
          slug: string
          title: string
          updated_at: string | null
        }
        Insert: {
          cover_image_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_published?: boolean | null
          parish_id: string
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          cover_image_id?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          id?: string
          is_published?: boolean | null
          parish_id?: string
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "galleries_cover_image_id_fkey"
            columns: ["cover_image_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "galleries_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "galleries_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery_items: {
        Row: {
          caption: string | null
          created_at: string | null
          gallery_id: string
          id: string
          media_id: string
          sort_order: number | null
        }
        Insert: {
          caption?: string | null
          created_at?: string | null
          gallery_id: string
          id?: string
          media_id: string
          sort_order?: number | null
        }
        Update: {
          caption?: string | null
          created_at?: string | null
          gallery_id?: string
          id?: string
          media_id?: string
          sort_order?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_items_gallery_id_fkey"
            columns: ["gallery_id"]
            isOneToOne: false
            referencedRelation: "galleries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gallery_items_media_id_fkey"
            columns: ["media_id"]
            isOneToOne: false
            referencedRelation: "media"
            referencedColumns: ["id"]
          },
        ]
      }
      masses: {
        Row: {
          created_at: string | null
          day_of_week: number
          display_order: number | null
          id: string
          intention: string | null
          is_active: boolean | null
          is_cancelled: boolean | null
          language: string | null
          location: string | null
          note: string | null
          parish_id: string
          special_date: string | null
          time: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          day_of_week: number
          display_order?: number | null
          id?: string
          intention?: string | null
          is_active?: boolean | null
          is_cancelled?: boolean | null
          language?: string | null
          location?: string | null
          note?: string | null
          parish_id: string
          special_date?: string | null
          time: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          day_of_week?: number
          display_order?: number | null
          id?: string
          intention?: string | null
          is_active?: boolean | null
          is_cancelled?: boolean | null
          language?: string | null
          location?: string | null
          note?: string | null
          parish_id?: string
          special_date?: string | null
          time?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "masses_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      media: {
        Row: {
          alt_text: string | null
          created_at: string | null
          file_path: string
          folder: string | null
          height: number | null
          id: string
          mime_type: string | null
          name: string
          parish_id: string
          size_bytes: number | null
          uploaded_by: string | null
          url: string
          width: number | null
        }
        Insert: {
          alt_text?: string | null
          created_at?: string | null
          file_path: string
          folder?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          name: string
          parish_id: string
          size_bytes?: number | null
          uploaded_by?: string | null
          url: string
          width?: number | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string | null
          file_path?: string
          folder?: string | null
          height?: number | null
          id?: string
          mime_type?: string | null
          name?: string
          parish_id?: string
          size_bytes?: number | null
          uploaded_by?: string | null
          url?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "media_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_campaigns: {
        Row: {
          clicks_count: number | null
          content: Json | null
          created_at: string | null
          created_by: string | null
          html_content: string | null
          id: string
          opens_count: number | null
          parish_id: string
          recipients_count: number | null
          scheduled_at: string | null
          sent_at: string | null
          status: string | null
          subject: string
          updated_at: string | null
        }
        Insert: {
          clicks_count?: number | null
          content?: Json | null
          created_at?: string | null
          created_by?: string | null
          html_content?: string | null
          id?: string
          opens_count?: number | null
          parish_id: string
          recipients_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          subject: string
          updated_at?: string | null
        }
        Update: {
          clicks_count?: number | null
          content?: Json | null
          created_at?: string | null
          created_by?: string | null
          html_content?: string | null
          id?: string
          opens_count?: number | null
          parish_id?: string
          recipients_count?: number | null
          scheduled_at?: string | null
          sent_at?: string | null
          status?: string | null
          subject?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "newsletter_campaigns_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          confirmation_token: string | null
          confirmed_at: string | null
          created_at: string | null
          email: string
          first_name: string | null
          id: string
          is_confirmed: boolean | null
          last_name: string | null
          parish_id: string
          name: string | null
          source: string | null
          status: string | null
          unsubscribed_at: string | null
        }
        Insert: {
          confirmation_token?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          email: string
          first_name?: string | null
          id?: string
          is_confirmed?: boolean | null
          last_name?: string | null
          parish_id: string
          name?: string | null
          source?: string | null
          status?: string | null
          unsubscribed_at?: string | null
        }
        Update: {
          confirmation_token?: string | null
          confirmed_at?: string | null
          created_at?: string | null
          email?: string
          first_name?: string | null
          id?: string
          is_confirmed?: boolean | null
          last_name?: string | null
          parish_id?: string
          name?: string | null
          source?: string | null
          status?: string | null
          unsubscribed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_subscribers_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          ai_generated: boolean | null
          ai_prompt: string | null
          content: Json | null
          created_at: string | null
          created_by: string | null
          html_content: string | null
          id: string
          is_homepage: boolean | null
          is_published: boolean | null
          meta_description: string | null
          meta_title: string | null
          parish_id: string
          published_at: string | null
          slug: string
          title: string
          updated_at: string | null
        }
        Insert: {
          ai_generated?: boolean | null
          ai_prompt?: string | null
          content?: Json | null
          created_at?: string | null
          created_by?: string | null
          html_content?: string | null
          id?: string
          is_homepage?: boolean | null
          is_published?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          parish_id: string
          published_at?: string | null
          slug: string
          title: string
          updated_at?: string | null
        }
        Update: {
          ai_generated?: boolean | null
          ai_prompt?: string | null
          content?: Json | null
          created_at?: string | null
          created_by?: string | null
          html_content?: string | null
          id?: string
          is_homepage?: boolean | null
          is_published?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          parish_id?: string
          published_at?: string | null
          slug?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pages_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pages_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      parish_schedules: {
        Row: {
          audio_url: string | null
          content: Json
          created_at: string
          description: string | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          meta_description: string | null
          meta_title: string | null
          parish_id: string
          title: string
          translations: Json | null
          type: string
          updated_at: string
        }
        Insert: {
          audio_url?: string | null
          content?: Json
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          parish_id: string
          title: string
          translations?: Json | null
          type: string
          updated_at?: string
        }
        Update: {
          audio_url?: string | null
          content?: Json
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          parish_id?: string
          title?: string
          translations?: Json | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "parish_schedules_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      },
      parish_leads: {
        Row: {
          added_by: string
          assigned_to: string | null
          city: string | null
          created_at: string
          deanery: string | null
          diocese: string | null
          email: string | null
          id: string
          last_contacted_at: string | null
          name: string
          notes: string | null
          pastor_name: string | null
          pastor_title: string | null
          phone: string | null
          postal_code: string | null
          priority: string
          status: string
          street: string | null
          updated_at: string
          website: string | null
        }
        Insert: {
          added_by: string
          assigned_to?: string | null
          city?: string | null
          created_at?: string
          deanery?: string | null
          diocese?: string | null
          email?: string | null
          id?: string
          last_contacted_at?: string | null
          name: string
          notes?: string | null
          pastor_name?: string | null
          pastor_title?: string | null
          phone?: string | null
          postal_code?: string | null
          priority?: string
          status?: string
          street?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          added_by?: string
          assigned_to?: string | null
          city?: string | null
          created_at?: string
          deanery?: string | null
          diocese?: string | null
          email?: string | null
          id?: string
          last_contacted_at?: string | null
          name?: string
          notes?: string | null
          pastor_name?: string | null
          pastor_title?: string | null
          phone?: string | null
          postal_code?: string | null
          priority?: string
          status?: string
          street?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parish_leads_added_by_fkey"
            columns: ["added_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parish_leads_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      parish_lead_contacts: {
        Row: {
          contacted_at: string
          contacted_by: string
          created_at: string
          id: string
          lead_id: string
          message: string | null
          method: string
          notes: string | null
          response_received: boolean
          response_sentiment: string | null
          response_text: string | null
          subject: string | null
        }
        Insert: {
          contacted_at?: string
          contacted_by: string
          created_at?: string
          id?: string
          lead_id: string
          message?: string | null
          method: string
          notes?: string | null
          response_received?: boolean
          response_sentiment?: string | null
          response_text?: string | null
          subject?: string | null
        }
        Update: {
          contacted_at?: string
          contacted_by?: string
          created_at?: string
          id?: string
          lead_id?: string
          message?: string | null
          method?: string
          notes?: string | null
          response_received?: boolean
          response_sentiment?: string | null
          response_text?: string | null
          subject?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parish_lead_contacts_contacted_by_fkey"
            columns: ["contacted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parish_lead_contacts_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "parish_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      work_sessions: {
        Row: {
          created_at: string
          duration_minutes: number | null
          ended_at: string | null
          id: string
          notes: string | null
          started_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_minutes?: number | null
          ended_at?: string | null
          id?: string
          notes?: string | null
          started_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number | null
          ended_at?: string | null
          id?: string
          notes?: string | null
          started_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_sessions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      },
      parishes: {
        Row: {
          active_modules: Database["public"]["Enums"]["module_type"][] | null
          address: Json | null
          ai_credits: number | null
          bank_account_number: string | null
          created_at: string | null
          custom_domain: string | null
          deanery: string | null
          dic: string | null
          diocese: string | null
          diocese_id: string | null
          email: string | null
          ico: string | null
          id: string
          is_active: boolean | null
          language: string | null
          mailerlite_api_key: string | null
          mailerlite_from_email: string | null
          mailerlite_group_id: string | null
          name: string
          phone: string | null
          purchased_ai_credits: number | null
          purchased_storage: number | null
          settings: Json | null
          slug: string
          smtp_from_email: string | null
          smtp_from_name: string | null
          smtp_host: string | null
          smtp_password: string | null
          smtp_port: number | null
          smtp_secure: boolean | null
          smtp_user: string | null
          storage_used: number | null
          subdomain: string | null
          subscription_active: boolean | null
          subscription_period: string | null
          subscription_period_end: string | null
          subscription_period_start: string | null
          subscription_tier: string | null
          supported_languages: string[] | null
          timezone: string | null
          updated_at: string | null
          umami_website_id: string | null
          website: string | null
        }
        Insert: {
          active_modules?: Database["public"]["Enums"]["module_type"][] | null
          address?: Json | null
          ai_credits?: number | null
          bank_account_number?: string | null
          created_at?: string | null
          custom_domain?: string | null
          deanery?: string | null
          dic?: string | null
          diocese?: string | null
          diocese_id?: string | null
          email?: string | null
          ico?: string | null
          id?: string
          is_active?: boolean | null
          language?: string | null
          mailerlite_api_key?: string | null
          mailerlite_from_email?: string | null
          mailerlite_group_id?: string | null
          name: string
          phone?: string | null
          purchased_ai_credits?: number | null
          purchased_storage?: number | null
          settings?: Json | null
          slug: string
          smtp_from_email?: string | null
          smtp_from_name?: string | null
          smtp_host?: string | null
          smtp_password?: string | null
          smtp_port?: number | null
          smtp_secure?: boolean | null
          smtp_user?: string | null
          storage_used?: number | null
          subdomain?: string | null
          subscription_active?: boolean | null
          subscription_period?: string | null
          subscription_period_end?: string | null
          subscription_period_start?: string | null
          subscription_tier?: string | null
          supported_languages?: string[] | null
          timezone?: string | null
          updated_at?: string | null
          umami_website_id?: string | null
          website?: string | null
        }
        Update: {
          active_modules?: Database["public"]["Enums"]["module_type"][] | null
          address?: Json | null
          ai_credits?: number | null
          bank_account_number?: string | null
          created_at?: string | null
          custom_domain?: string | null
          deanery?: string | null
          dic?: string | null
          diocese?: string | null
          diocese_id?: string | null
          email?: string | null
          ico?: string | null
          id?: string
          is_active?: boolean | null
          language?: string | null
          mailerlite_api_key?: string | null
          mailerlite_from_email?: string | null
          mailerlite_group_id?: string | null
          name?: string
          phone?: string | null
          purchased_ai_credits?: number | null
          purchased_storage?: number | null
          settings?: Json | null
          slug?: string
          smtp_from_email?: string | null
          smtp_from_name?: string | null
          smtp_host?: string | null
          smtp_password?: string | null
          smtp_port?: number | null
          smtp_secure?: boolean | null
          smtp_user?: string | null
          storage_used?: number | null
          subdomain?: string | null
          subscription_active?: boolean | null
          subscription_period?: string | null
          subscription_period_end?: string | null
          subscription_period_start?: string | null
          subscription_tier?: string | null
          supported_languages?: string[] | null
          timezone?: string | null
          updated_at?: string | null
          umami_website_id?: string | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parishes_diocese_id_fkey"
            columns: ["diocese_id"]
            isOneToOne: false
            referencedRelation: "dioceses"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          audio_url: string | null
          author_id: string | null
          content: Json | null
          created_at: string | null
          excerpt: string | null
          featured_image: string | null
          icon: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          parish_id: string
          published_at: string | null
          slug: string
          status: Database["public"]["Enums"]["post_status"] | null
          title: string
          translations: Json | null
          type: Database["public"]["Enums"]["post_type"] | null
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          audio_url?: string | null
          author_id?: string | null
          content?: Json | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          icon?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          parish_id: string
          published_at?: string | null
          slug: string
          status?: Database["public"]["Enums"]["post_status"] | null
          title: string
          translations?: Json | null
          type?: Database["public"]["Enums"]["post_type"] | null
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          audio_url?: string | null
          author_id?: string | null
          content?: Json | null
          created_at?: string | null
          excerpt?: string | null
          featured_image?: string | null
          icon?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          parish_id?: string
          published_at?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["post_status"] | null
          title?: string
          translations?: Json | null
          type?: Database["public"]["Enums"]["post_type"] | null
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      priests: {
        Row: {
          active_from: string | null
          active_to: string | null
          avatar_url: string | null
          created_at: string | null
          diaconate_date: string | null
          diaconate_place: string | null
          first_name: string
          function_role: string
          id: string
          last_name: string
          origin_place: string | null
          parish_id: string
          presbyterate_date: string | null
          presbyterate_place: string | null
          title: string | null
          updated_at: string | null
        }
        Insert: {
          active_from?: string | null
          active_to?: string | null
          avatar_url?: string | null
          created_at?: string | null
          diaconate_date?: string | null
          diaconate_place?: string | null
          first_name: string
          function_role: string
          id?: string
          last_name: string
          origin_place?: string | null
          parish_id: string
          presbyterate_date?: string | null
          presbyterate_place?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Update: {
          active_from?: string | null
          active_to?: string | null
          avatar_url?: string | null
          created_at?: string | null
          diaconate_date?: string | null
          diaconate_place?: string | null
          first_name?: string
          function_role?: string
          id?: string
          last_name?: string
          origin_place?: string | null
          parish_id?: string
          presbyterate_date?: string | null
          presbyterate_place?: string | null
          title?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "priests_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          parish_id: string | null
          phone: string | null
          role: Database["public"]["Enums"]["user_role"] | null
          settings: Json | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          id: string
          last_name?: string | null
          parish_id?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          settings?: Json | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          parish_id?: string | null
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"] | null
          settings?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      sacrament_registrations: {
        Row: {
          additional_data: Json | null
          candidate_address: Json | null
          candidate_birth_date: string | null
          candidate_birth_place: string | null
          candidate_first_name: string
          candidate_last_name: string
          contact_email: string | null
          contact_first_name: string | null
          contact_last_name: string | null
          contact_phone: string | null
          contact_relation: string | null
          created_at: string | null
          documents: Json | null
          id: string
          notes: string | null
          parish_id: string
          sacrament_type: Database["public"]["Enums"]["sacrament_type"]
          status: string | null
          updated_at: string | null
          year: number
        }
        Insert: {
          additional_data?: Json | null
          candidate_address?: Json | null
          candidate_birth_date?: string | null
          candidate_birth_place?: string | null
          candidate_first_name: string
          candidate_last_name: string
          contact_email?: string | null
          contact_first_name?: string | null
          contact_last_name?: string | null
          contact_phone?: string | null
          contact_relation?: string | null
          created_at?: string | null
          documents?: Json | null
          id?: string
          notes?: string | null
          parish_id: string
          sacrament_type: Database["public"]["Enums"]["sacrament_type"]
          status?: string | null
          updated_at?: string | null
          year?: number
        }
        Update: {
          additional_data?: Json | null
          candidate_address?: Json | null
          candidate_birth_date?: string | null
          candidate_birth_place?: string | null
          candidate_first_name?: string
          candidate_last_name?: string
          contact_email?: string | null
          contact_first_name?: string | null
          contact_last_name?: string | null
          contact_phone?: string | null
          contact_relation?: string | null
          created_at?: string | null
          documents?: Json | null
          id?: string
          notes?: string | null
          parish_id?: string
          sacrament_type?: Database["public"]["Enums"]["sacrament_type"]
          status?: string | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "sacrament_registrations_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      sacraments: {
        Row: {
          audio_url: string | null
          content: Json | null
          created_at: string | null
          cta_label: string | null
          cta_link: string | null
          description: string | null
          faq: Json | null
          icon: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          meta_description: string | null
          meta_title: string | null
          parish_id: string
          title: string
          translations: Json | null
          type: Database["public"]["Enums"]["sacrament_type"]
          updated_at: string | null
        }
        Insert: {
          audio_url?: string | null
          content?: Json | null
          created_at?: string | null
          cta_label?: string | null
          cta_link?: string | null
          description?: string | null
          faq?: Json | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          parish_id: string
          title: string
          translations?: Json | null
          type: Database["public"]["Enums"]["sacrament_type"]
          updated_at?: string | null
        }
        Update: {
          audio_url?: string | null
          content?: Json | null
          created_at?: string | null
          cta_label?: string | null
          cta_link?: string | null
          description?: string | null
          faq?: Json | null
          icon?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          meta_description?: string | null
          meta_title?: string | null
          parish_id?: string
          title?: string
          translations?: Json | null
          type?: Database["public"]["Enums"]["sacrament_type"]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sacraments_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
        ]
      }
      volunteers: {
        Row: {
          availability: Json | null
          created_at: string | null
          email: string | null
          first_name: string
          id: string
          interests: string[] | null
          last_name: string
          notes: string | null
          parish_id: string
          phone: string | null
          profile_id: string | null
          skills: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          availability?: Json | null
          created_at?: string | null
          email?: string | null
          first_name: string
          id?: string
          interests?: string[] | null
          last_name: string
          notes?: string | null
          parish_id: string
          phone?: string | null
          profile_id?: string | null
          skills?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          availability?: Json | null
          created_at?: string | null
          email?: string | null
          first_name?: string
          id?: string
          interests?: string[] | null
          last_name?: string
          notes?: string | null
          parish_id?: string
          phone?: string | null
          profile_id?: string | null
          skills?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "volunteers_parish_id_fkey"
            columns: ["parish_id"]
            isOneToOne: false
            referencedRelation: "parishes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteers_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      belongs_to_parish: { Args: { check_parish_id: string }; Returns: boolean }
      debug_role_check: { Args: never; Returns: string }
      decrement_ai_credits: {
        Args: { amount: number; parish_id: string }
        Returns: undefined
      }
      get_user_parish_id: { Args: never; Returns: string }
      get_user_role: {
        Args: never
        Returns: Database["public"]["Enums"]["user_role"]
      }
      has_role: {
        Args: { required_role: Database["public"]["Enums"]["user_role"] }
        Returns: boolean
      }
      increment_storage_used: {
        Args: { amount: number; parish_id: string }
        Returns: undefined
      }
      is_superadmin: { Args: never; Returns: boolean }
    }
    Enums: {
      module_type:
      | "masses"
      | "events"
      | "gallery"
      | "newsletter"
      | "forms"
      | "donations"
      | "sacraments"
      post_status: "draft" | "published" | "archived"
      post_type: "news" | "announcement" | "article" | "homily"
      sacrament_type:
      | "baptism"
      | "first_communion"
      | "confirmation"
      | "marriage"
      | "anointing"
      | "eucharist"
      | "penance"
      | "orders"
      | "matrimony"
      user_role: "owner" | "admin" | "editor" | "viewer" | "superadmin"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
    DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
  : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
  : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
  : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
  ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
  : never = never,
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
      module_type: [
        "masses",
        "events",
        "gallery",
        "newsletter",
        "forms",
        "donations",
        "sacraments",
      ],
      post_status: ["draft", "published", "archived"],
      post_type: ["news", "announcement", "article", "homily"],
      sacrament_type: [
        "baptism",
        "first_communion",
        "confirmation",
        "marriage",
        "anointing",
        "eucharist",
        "penance",
        "orders",
        "matrimony",
      ],
      user_role: ["owner", "admin", "editor", "viewer", "superadmin"],
    },
  },
} as const
