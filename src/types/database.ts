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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          actor_email: string | null
          actor_user_id: string | null
          after_data: Json | null
          before_data: Json | null
          business_id: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          id: string
          ip_address: string | null
          metadata: NonNullable<Json>
          module: string
          request_id: string | null
          severity: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_user_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          business_id: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          metadata?: NonNullable<Json>
          module: string
          request_id?: string | null
          severity?: string
          user_agent?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_user_id?: string | null
          after_data?: Json | null
          before_data?: Json | null
          business_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          ip_address?: string | null
          metadata?: NonNullable<Json>
          module?: string
          request_id?: string | null
          severity?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audit_logs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_settings: {
        Row: {
          allow_negative_stock: boolean
          business_id: string
          created_at: string
          default_gst_state_code: string
          grn_prefix: string
          id: string
          invoice_prefix: string
          order_prefix: string
          po_prefix: string
          require_mfa_for_admins: boolean
          session_timeout_minutes: number
          settings_json: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          allow_negative_stock?: boolean
          business_id: string
          created_at?: string
          default_gst_state_code?: string
          grn_prefix?: string
          id?: string
          invoice_prefix?: string
          order_prefix?: string
          po_prefix?: string
          require_mfa_for_admins?: boolean
          session_timeout_minutes?: number
          settings_json?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          allow_negative_stock?: boolean
          business_id?: string
          created_at?: string
          default_gst_state_code?: string
          grn_prefix?: string
          id?: string
          invoice_prefix?: string
          order_prefix?: string
          po_prefix?: string
          require_mfa_for_admins?: boolean
          session_timeout_minutes?: number
          settings_json?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "business_settings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "business_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          address_line1: string | null
          address_line2: string | null
          business_structure: string
          city: string
          country: string
          created_at: string
          currency: string
          domain: string | null
          email: string | null
          erp_subdomain: string | null
          financial_year_start_month: number
          fssai_number: string | null
          gstin: string | null
          id: string
          is_active: boolean
          legal_name: string
          name: string
          phone: string | null
          pincode: string | null
          slug: string
          state: string
          state_code: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          address_line2?: string | null
          business_structure?: string
          city?: string
          country?: string
          created_at?: string
          currency?: string
          domain?: string | null
          email?: string | null
          erp_subdomain?: string | null
          financial_year_start_month?: number
          fssai_number?: string | null
          gstin?: string | null
          id?: string
          is_active?: boolean
          legal_name: string
          name: string
          phone?: string | null
          pincode?: string | null
          slug: string
          state?: string
          state_code?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          address_line1?: string | null
          address_line2?: string | null
          business_structure?: string
          city?: string
          country?: string
          created_at?: string
          currency?: string
          domain?: string | null
          email?: string | null
          erp_subdomain?: string | null
          financial_year_start_month?: number
          fssai_number?: string | null
          gstin?: string | null
          id?: string
          is_active?: boolean
          legal_name?: string
          name?: string
          phone?: string | null
          pincode?: string | null
          slug?: string
          state?: string
          state_code?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
      customer_addresses: {
        Row: {
          address_line1: string
          address_line2: string
          business_id: string
          city: string
          created_at: string
          customer_id: string
          id: string
          is_default: boolean
          label: string
          pincode: string
          state: string
          state_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line1: string
          address_line2?: string
          business_id: string
          city?: string
          created_at?: string
          customer_id: string
          id?: string
          is_default?: boolean
          label?: string
          pincode?: string
          state?: string
          state_code?: string
          updated_at?: string
        }
        Update: {
          address_line1?: string
          address_line2?: string
          business_id?: string
          city?: string
          created_at?: string
          customer_id?: string
          id?: string
          is_default?: boolean
          label?: string
          pincode?: string
          state?: string
          state_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_addresses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_addresses_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_feedback: {
        Row: {
          business_id: string
          channel: string
          comment: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          id: string
          order_id: string | null
          rating: number
          resolved: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          channel?: string
          comment?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          id?: string
          order_id?: string | null
          rating: number
          resolved?: boolean
          updated_at?: string
        }
        Update: {
          business_id?: string
          channel?: string
          comment?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          id?: string
          order_id?: string | null
          rating?: number
          resolved?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_feedback_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_feedback_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_feedback_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_feedback_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_notes: {
        Row: {
          business_id: string
          created_at: string
          created_by: string | null
          customer_id: string
          id: string
          note: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          created_by?: string | null
          customer_id: string
          id?: string
          note: string
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string
          id?: string
          note?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_notes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_notes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          anniversary: string | null
          birthday: string | null
          business_id: string
          consent_recorded_at: string | null
          created_at: string
          created_by: string | null
          customer_code: string
          dietary_notes: string
          email: string | null
          full_name: string
          gstin: string | null
          id: string
          is_active: boolean
          loyalty_points: number
          marketing_consent: boolean
          phone: string | null
          preferences: string
          source: string
          state_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anniversary?: string | null
          birthday?: string | null
          business_id: string
          consent_recorded_at?: string | null
          created_at?: string
          created_by?: string | null
          customer_code: string
          dietary_notes?: string
          email?: string | null
          full_name: string
          gstin?: string | null
          id?: string
          is_active?: boolean
          loyalty_points?: number
          marketing_consent?: boolean
          phone?: string | null
          preferences?: string
          source?: string
          state_code?: string
          updated_at?: string
        }
        Update: {
          anniversary?: string | null
          birthday?: string | null
          business_id?: string
          consent_recorded_at?: string | null
          created_at?: string
          created_by?: string | null
          customer_code?: string
          dietary_notes?: string
          email?: string | null
          full_name?: string
          gstin?: string | null
          id?: string
          is_active?: boolean
          loyalty_points?: number
          marketing_consent?: boolean
          phone?: string | null
          preferences?: string
          source?: string
          state_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "customers_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customers_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      document_sequences: {
        Row: {
          business_id: string
          last_value: number
          seq_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          last_value?: number
          seq_key: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          last_value?: number
          seq_key?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "document_sequences_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      feature_flags: {
        Row: {
          business_id: string
          created_at: string
          description: string
          flag_key: string
          id: string
          is_enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          description?: string
          flag_key: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          business_id?: string
          created_at?: string
          description?: string
          flag_key?: string
          id?: string
          is_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feature_flags_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "feature_flags_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      idempotency_keys: {
        Row: {
          actor_user_id: string | null
          business_id: string
          created_at: string
          expires_at: string
          id: string
          idempotency_key: string
          operation: string
          request_hash: string | null
          response_body: Json | null
          response_status: number | null
        }
        ComputedFields: never
        Insert: {
          actor_user_id?: string | null
          business_id: string
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key: string
          operation: string
          request_hash?: string | null
          response_body?: Json | null
          response_status?: number | null
        }
        Update: {
          actor_user_id?: string | null
          business_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key?: string
          operation?: string
          request_hash?: string | null
          response_body?: Json | null
          response_status?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "idempotency_keys_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "idempotency_keys_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_batches: {
        Row: {
          batch_number: string
          business_id: string
          created_at: string
          expiry_date: string | null
          id: string
          initial_qty: number
          inventory_item_id: string
          location_id: string
          manufacturing_date: string | null
          notes: string
          received_date: string
          remaining_qty: number
          source_ref_id: string | null
          source_ref_type: string | null
          status: string
          unit_cost: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_number: string
          business_id: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          initial_qty?: number
          inventory_item_id: string
          location_id: string
          manufacturing_date?: string | null
          notes?: string
          received_date?: string
          remaining_qty?: number
          source_ref_id?: string | null
          source_ref_type?: string | null
          status?: string
          unit_cost?: number
          updated_at?: string
        }
        Update: {
          batch_number?: string
          business_id?: string
          created_at?: string
          expiry_date?: string | null
          id?: string
          initial_qty?: number
          inventory_item_id?: string
          location_id?: string
          manufacturing_date?: string | null
          notes?: string
          received_date?: string
          remaining_qty?: number
          source_ref_id?: string | null
          source_ref_type?: string | null
          status?: string
          unit_cost?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_batches_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_batches_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_batches_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_categories: {
        Row: {
          business_id: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_items: {
        Row: {
          avg_unit_cost: number
          base_unit_id: string
          business_id: string
          category_id: string | null
          created_at: string
          current_qty: number
          gst_rate_percent: number
          id: string
          is_active: boolean
          item_type: string
          last_purchase_cost: number
          linked_product_id: string | null
          max_stock: number | null
          min_stock: number
          name: string
          notes: string
          reorder_level: number
          reserved_qty: number
          sku: string
          storage_location: string
          track_batches: boolean
          track_expiry: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avg_unit_cost?: number
          base_unit_id: string
          business_id: string
          category_id?: string | null
          created_at?: string
          current_qty?: number
          gst_rate_percent?: number
          id?: string
          is_active?: boolean
          item_type?: string
          last_purchase_cost?: number
          linked_product_id?: string | null
          max_stock?: number | null
          min_stock?: number
          name: string
          notes?: string
          reorder_level?: number
          reserved_qty?: number
          sku: string
          storage_location?: string
          track_batches?: boolean
          track_expiry?: boolean
          updated_at?: string
        }
        Update: {
          avg_unit_cost?: number
          base_unit_id?: string
          business_id?: string
          category_id?: string | null
          created_at?: string
          current_qty?: number
          gst_rate_percent?: number
          id?: string
          is_active?: boolean
          item_type?: string
          last_purchase_cost?: number
          linked_product_id?: string | null
          max_stock?: number | null
          min_stock?: number
          name?: string
          notes?: string
          reorder_level?: number
          reserved_qty?: number
          sku?: string
          storage_location?: string
          track_batches?: boolean
          track_expiry?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_base_unit_id_fkey"
            columns: ["base_unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "inventory_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_items_linked_product_id_fkey"
            columns: ["linked_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_units: {
        Row: {
          business_id: string
          code: string
          created_at: string
          id: string
          is_active: boolean
          is_base: boolean
          name: string
          unit_type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_base?: boolean
          name: string
          unit_type: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_base?: boolean
          name?: string
          unit_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_units_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          accepted_at: string | null
          accepted_by: string | null
          business_id: string
          created_at: string
          email: string
          expires_at: string
          full_name: string
          id: string
          invited_by: string | null
          location_id: string | null
          role_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_at?: string | null
          accepted_by?: string | null
          business_id: string
          created_at?: string
          email: string
          expires_at?: string
          full_name?: string
          id?: string
          invited_by?: string | null
          location_id?: string | null
          role_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          accepted_at?: string | null
          accepted_by?: string | null
          business_id?: string
          created_at?: string
          email?: string
          expires_at?: string
          full_name?: string
          id?: string
          invited_by?: string | null
          location_id?: string | null
          role_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invitations_accepted_by_fkey"
            columns: ["accepted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invitations_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          business_id: string
          cgst_amount: number
          created_at: string
          description: string
          gst_rate_percent: number
          hsn_sac_code: string
          id: string
          igst_amount: number
          invoice_id: string
          line_total: number
          order_item_id: string | null
          quantity: number
          sgst_amount: number
          taxable_amount: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cgst_amount?: number
          created_at?: string
          description: string
          gst_rate_percent?: number
          hsn_sac_code?: string
          id?: string
          igst_amount?: number
          invoice_id: string
          line_total?: number
          order_item_id?: string | null
          quantity: number
          sgst_amount?: number
          taxable_amount?: number
          unit_price: number
        }
        Update: {
          business_id?: string
          cgst_amount?: number
          created_at?: string
          description?: string
          gst_rate_percent?: number
          hsn_sac_code?: string
          id?: string
          igst_amount?: number
          invoice_id?: string
          line_total?: number
          order_item_id?: string | null
          quantity?: number
          sgst_amount?: number
          taxable_amount?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          business_id: string
          cgst_amount: number
          created_at: string
          created_by: string | null
          customer_id: string | null
          customer_snapshot: NonNullable<Json>
          id: string
          igst_amount: number
          invoice_date: string
          invoice_number: string
          invoice_type: string
          location_id: string
          order_id: string
          place_of_supply_state_code: string
          sgst_amount: number
          status: string
          taxable_amount: number
          total_amount: number
          total_tax: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_snapshot?: NonNullable<Json>
          id?: string
          igst_amount?: number
          invoice_date?: string
          invoice_number: string
          invoice_type?: string
          location_id: string
          order_id: string
          place_of_supply_state_code?: string
          sgst_amount?: number
          status?: string
          taxable_amount?: number
          total_amount?: number
          total_tax?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_snapshot?: NonNullable<Json>
          id?: string
          igst_amount?: number
          invoice_date?: string
          invoice_number?: string
          invoice_type?: string
          location_id?: string
          order_id?: string
          place_of_supply_state_code?: string
          sgst_amount?: number
          status?: string
          taxable_amount?: number
          total_amount?: number
          total_tax?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      locations: {
        Row: {
          address_line1: string | null
          business_id: string
          city: string
          code: string
          created_at: string
          id: string
          is_active: boolean
          is_default: boolean
          location_type: string
          name: string
          pincode: string | null
          state: string
          state_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address_line1?: string | null
          business_id: string
          city?: string
          code: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          location_type?: string
          name: string
          pincode?: string | null
          state?: string
          state_code?: string
          updated_at?: string
        }
        Update: {
          address_line1?: string | null
          business_id?: string
          city?: string
          code?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          location_type?: string
          name?: string
          pincode?: string | null
          state?: string
          state_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "locations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      loyalty_transactions: {
        Row: {
          balance_after: number
          business_id: string
          created_at: string
          created_by: string | null
          customer_id: string
          id: string
          order_id: string | null
          points: number
          reason: string
          tx_type: string
        }
        ComputedFields: never
        Insert: {
          balance_after: number
          business_id: string
          created_at?: string
          created_by?: string | null
          customer_id: string
          id?: string
          order_id?: string | null
          points: number
          reason?: string
          tx_type: string
        }
        Update: {
          balance_after?: number
          business_id?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string
          id?: string
          order_id?: string | null
          points?: number
          reason?: string
          tx_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "loyalty_transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loyalty_transactions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          business_id: string
          cgst_amount: number
          created_at: string
          customization_notes: string
          discount_amount: number
          gst_rate_percent: number
          hsn_sac_snapshot: string
          id: string
          igst_amount: number
          line_total: number
          order_id: string
          product_id: string | null
          product_name_snapshot: string
          quantity: number
          sgst_amount: number
          sku_snapshot: string
          tax_amount: number
          tax_inclusive: boolean
          taxable_amount: number
          unit_cost_snapshot: number
          unit_price: number
          unit_snapshot: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cgst_amount?: number
          created_at?: string
          customization_notes?: string
          discount_amount?: number
          gst_rate_percent?: number
          hsn_sac_snapshot?: string
          id?: string
          igst_amount?: number
          line_total?: number
          order_id: string
          product_id?: string | null
          product_name_snapshot: string
          quantity: number
          sgst_amount?: number
          sku_snapshot?: string
          tax_amount?: number
          tax_inclusive?: boolean
          taxable_amount?: number
          unit_cost_snapshot?: number
          unit_price: number
          unit_snapshot?: string
          variant_id?: string | null
        }
        Update: {
          business_id?: string
          cgst_amount?: number
          created_at?: string
          customization_notes?: string
          discount_amount?: number
          gst_rate_percent?: number
          hsn_sac_snapshot?: string
          id?: string
          igst_amount?: number
          line_total?: number
          order_id?: string
          product_id?: string | null
          product_name_snapshot?: string
          quantity?: number
          sgst_amount?: number
          sku_snapshot?: string
          tax_amount?: number
          tax_inclusive?: boolean
          taxable_amount?: number
          unit_cost_snapshot?: number
          unit_price?: number
          unit_snapshot?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          business_id: string
          changed_by: string | null
          created_at: string
          from_status: string | null
          id: string
          order_id: string
          reason: string
          to_status: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          changed_by?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          order_id: string
          reason?: string
          to_status: string
        }
        Update: {
          business_id?: string
          changed_by?: string | null
          created_at?: string
          from_status?: string | null
          id?: string
          order_id?: string
          reason?: string
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          accounting_status: string
          assigned_to: string | null
          balance_due: number | null
          business_id: string
          cgst_amount: number
          channel: string
          created_at: string
          created_by: string | null
          customer_id: string | null
          customer_name_snapshot: string
          customer_phone_snapshot: string
          delivery_charges: number
          discount_amount: number
          fulfillment_type: string
          id: string
          idempotency_key: string | null
          igst_amount: number
          internal_notes: string
          location_id: string
          order_date: string
          order_number: string
          order_status: string
          packaging_charges: number
          paid_amount: number
          payment_status: string
          place_of_supply_state_code: string
          pos_shift_id: string | null
          refunded_amount: number
          scheduled_date: string | null
          scheduled_time: string | null
          sgst_amount: number
          special_instructions: string
          subtotal: number
          tax_amount: number
          taxable_amount: number
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accounting_status?: string
          assigned_to?: string | null
          balance_due?: never
          business_id: string
          cgst_amount?: number
          channel?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_name_snapshot?: string
          customer_phone_snapshot?: string
          delivery_charges?: number
          discount_amount?: number
          fulfillment_type?: string
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          internal_notes?: string
          location_id: string
          order_date?: string
          order_number: string
          order_status?: string
          packaging_charges?: number
          paid_amount?: number
          payment_status?: string
          place_of_supply_state_code?: string
          pos_shift_id?: string | null
          refunded_amount?: number
          scheduled_date?: string | null
          scheduled_time?: string | null
          sgst_amount?: number
          special_instructions?: string
          subtotal?: number
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          accounting_status?: string
          assigned_to?: string | null
          balance_due?: never
          business_id?: string
          cgst_amount?: number
          channel?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          customer_name_snapshot?: string
          customer_phone_snapshot?: string
          delivery_charges?: number
          discount_amount?: number
          fulfillment_type?: string
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          internal_notes?: string
          location_id?: string
          order_date?: string
          order_number?: string
          order_status?: string
          packaging_charges?: number
          paid_amount?: number
          payment_status?: string
          place_of_supply_state_code?: string
          pos_shift_id?: string | null
          refunded_amount?: number
          scheduled_date?: string | null
          scheduled_time?: string | null
          sgst_amount?: number
          special_instructions?: string
          subtotal?: number
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_pos_shift_id_fkey"
            columns: ["pos_shift_id"]
            isOneToOne: false
            referencedRelation: "pos_shifts"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_allocations: {
        Row: {
          allocated_amount: number
          business_id: string
          created_at: string
          id: string
          invoice_id: string | null
          order_id: string
          payment_id: string
        }
        ComputedFields: never
        Insert: {
          allocated_amount: number
          business_id: string
          created_at?: string
          id?: string
          invoice_id?: string | null
          order_id: string
          payment_id: string
        }
        Update: {
          allocated_amount?: number
          business_id?: string
          created_at?: string
          id?: string
          invoice_id?: string | null
          order_id?: string
          payment_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_allocations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_allocations_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          business_id: string
          created_at: string
          customer_id: string | null
          id: string
          idempotency_key: string | null
          location_id: string
          notes: string
          payment_method: string
          payment_number: string
          payment_type: string
          pos_shift_id: string | null
          received_at: string
          received_by: string | null
          reference_number: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          business_id: string
          created_at?: string
          customer_id?: string | null
          id?: string
          idempotency_key?: string | null
          location_id: string
          notes?: string
          payment_method: string
          payment_number: string
          payment_type?: string
          pos_shift_id?: string | null
          received_at?: string
          received_by?: string | null
          reference_number?: string
        }
        Update: {
          amount?: number
          business_id?: string
          created_at?: string
          customer_id?: string | null
          id?: string
          idempotency_key?: string | null
          location_id?: string
          notes?: string
          payment_method?: string
          payment_number?: string
          payment_type?: string
          pos_shift_id?: string | null
          received_at?: string
          received_by?: string | null
          reference_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_pos_shift_id_fkey"
            columns: ["pos_shift_id"]
            isOneToOne: false
            referencedRelation: "pos_shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          code: string
          created_at: string
          description: string
          id: string
          is_sensitive: boolean
          module: string
        }
        ComputedFields: never
        Insert: {
          action: string
          code: string
          created_at?: string
          description?: string
          id?: string
          is_sensitive?: boolean
          module: string
        }
        Update: {
          action?: string
          code?: string
          created_at?: string
          description?: string
          id?: string
          is_sensitive?: boolean
          module?: string
        }
        Relationships: []
      }
      pos_shifts: {
        Row: {
          business_id: string
          cash_variance: number | null
          closed_at: string | null
          closed_by: string | null
          counted_cash: number | null
          created_at: string
          expected_cash: number
          id: string
          location_id: string
          notes: string
          opened_at: string
          opened_by: string
          opening_cash: number
          shift_number: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cash_variance?: number | null
          closed_at?: string | null
          closed_by?: string | null
          counted_cash?: number | null
          created_at?: string
          expected_cash?: number
          id?: string
          location_id: string
          notes?: string
          opened_at?: string
          opened_by: string
          opening_cash?: number
          shift_number: string
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          cash_variance?: number | null
          closed_at?: string | null
          closed_by?: string | null
          counted_cash?: number | null
          created_at?: string
          expected_cash?: number
          id?: string
          location_id?: string
          notes?: string
          opened_at?: string
          opened_by?: string
          opening_cash?: number
          shift_number?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pos_shifts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_shifts_closed_by_fkey"
            columns: ["closed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_shifts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pos_shifts_opened_by_fkey"
            columns: ["opened_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      product_addons: {
        Row: {
          business_id: string
          created_at: string
          id: string
          is_available: boolean
          name: string
          price: number
          product_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          is_available?: boolean
          name: string
          price?: number
          product_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          is_available?: boolean
          name?: string
          price?: number
          product_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_addons_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_addons_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_bundle_items: {
        Row: {
          bundle_product_id: string
          business_id: string
          component_product_id: string
          created_at: string
          id: string
          quantity: number
        }
        ComputedFields: never
        Insert: {
          bundle_product_id: string
          business_id: string
          component_product_id: string
          created_at?: string
          id?: string
          quantity: number
        }
        Update: {
          bundle_product_id?: string
          business_id?: string
          component_product_id?: string
          created_at?: string
          id?: string
          quantity?: number
        }
        Relationships: [
          {
            foreignKeyName: "product_bundle_items_bundle_product_id_fkey"
            columns: ["bundle_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_bundle_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_bundle_items_component_product_id_fkey"
            columns: ["component_product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_categories: {
        Row: {
          business_id: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      product_price_history: {
        Row: {
          business_id: string
          changed_by: string | null
          created_at: string
          effective_from: string
          gst_rate_percent: number | null
          id: string
          new_price: number
          old_price: number | null
          product_id: string
          reason: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          changed_by?: string | null
          created_at?: string
          effective_from?: string
          gst_rate_percent?: number | null
          id?: string
          new_price: number
          old_price?: number | null
          product_id: string
          reason?: string
          variant_id?: string | null
        }
        Update: {
          business_id?: string
          changed_by?: string | null
          created_at?: string
          effective_from?: string
          gst_rate_percent?: number | null
          id?: string
          new_price?: number
          old_price?: number | null
          product_id?: string
          reason?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_price_history_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_history_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_price_history_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          business_id: string
          cost_override: number | null
          created_at: string
          id: string
          is_available: boolean
          name: string
          price_override: number | null
          product_id: string
          sku: string
          sort_order: number
          updated_at: string
          weight_grams: number | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cost_override?: number | null
          created_at?: string
          id?: string
          is_available?: boolean
          name: string
          price_override?: number | null
          product_id: string
          sku: string
          sort_order?: number
          updated_at?: string
          weight_grams?: number | null
        }
        Update: {
          business_id?: string
          cost_override?: number | null
          created_at?: string
          id?: string
          is_available?: boolean
          name?: string
          price_override?: number | null
          product_id?: string
          sku?: string
          sort_order?: number
          updated_at?: string
          weight_grams?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      production_batches: {
        Row: {
          actual_cost: number
          actual_output_qty: number
          actual_unit_cost: number
          assigned_to: string | null
          batch_number: string
          business_id: string
          completed_at: string | null
          cost_snapshot_id: string | null
          created_at: string
          created_by: string | null
          finished_item_id: string | null
          id: string
          idempotency_key: string | null
          location_id: string
          notes: string
          order_id: string | null
          plan_id: string | null
          planned_cost: number
          planned_output_qty: number
          product_id: string | null
          recipe_id: string
          recipe_version_id: string
          rejected_qty: number
          scale_factor: number
          scheduled_date: string
          started_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_cost?: number
          actual_output_qty?: number
          actual_unit_cost?: number
          assigned_to?: string | null
          batch_number: string
          business_id: string
          completed_at?: string | null
          cost_snapshot_id?: string | null
          created_at?: string
          created_by?: string | null
          finished_item_id?: string | null
          id?: string
          idempotency_key?: string | null
          location_id: string
          notes?: string
          order_id?: string | null
          plan_id?: string | null
          planned_cost?: number
          planned_output_qty: number
          product_id?: string | null
          recipe_id: string
          recipe_version_id: string
          rejected_qty?: number
          scale_factor?: number
          scheduled_date?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          actual_cost?: number
          actual_output_qty?: number
          actual_unit_cost?: number
          assigned_to?: string | null
          batch_number?: string
          business_id?: string
          completed_at?: string | null
          cost_snapshot_id?: string | null
          created_at?: string
          created_by?: string | null
          finished_item_id?: string | null
          id?: string
          idempotency_key?: string | null
          location_id?: string
          notes?: string
          order_id?: string | null
          plan_id?: string | null
          planned_cost?: number
          planned_output_qty?: number
          product_id?: string | null
          recipe_id?: string
          recipe_version_id?: string
          rejected_qty?: number
          scale_factor?: number
          scheduled_date?: string
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_batches_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_cost_snapshot_id_fkey"
            columns: ["cost_snapshot_id"]
            isOneToOne: false
            referencedRelation: "recipe_cost_snapshots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_finished_item_id_fkey"
            columns: ["finished_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "production_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_batches_recipe_version_id_fkey"
            columns: ["recipe_version_id"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      production_consumption: {
        Row: {
          actual_qty: number
          business_id: string
          created_at: string
          id: string
          inventory_item_id: string
          planned_qty: number
          production_batch_id: string
          total_cost: number
          unit_cost_snapshot: number
          unit_id: string
          updated_at: string
          variance_qty: number | null
        }
        ComputedFields: never
        Insert: {
          actual_qty?: number
          business_id: string
          created_at?: string
          id?: string
          inventory_item_id: string
          planned_qty?: number
          production_batch_id: string
          total_cost?: number
          unit_cost_snapshot?: number
          unit_id: string
          updated_at?: string
          variance_qty?: never
        }
        Update: {
          actual_qty?: number
          business_id?: string
          created_at?: string
          id?: string
          inventory_item_id?: string
          planned_qty?: number
          production_batch_id?: string
          total_cost?: number
          unit_cost_snapshot?: number
          unit_id?: string
          updated_at?: string
          variance_qty?: never
        }
        Relationships: [
          {
            foreignKeyName: "production_consumption_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_consumption_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_consumption_production_batch_id_fkey"
            columns: ["production_batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_consumption_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      production_plans: {
        Row: {
          approved_by: string | null
          business_id: string
          created_at: string
          created_by: string | null
          id: string
          location_id: string
          notes: string
          plan_date: string
          plan_number: string
          shift_label: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          business_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          location_id: string
          notes?: string
          plan_date?: string
          plan_number: string
          shift_label?: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          business_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string
          notes?: string
          plan_date?: string
          plan_number?: string
          shift_label?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_plans_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_plans_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_plans_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_plans_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      production_tasks: {
        Row: {
          assigned_to: string | null
          business_id: string
          completed_at: string | null
          created_at: string
          id: string
          notes: string
          production_batch_id: string
          sort_order: number
          stage: string
          started_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          business_id: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string
          production_batch_id: string
          sort_order?: number
          stage?: string
          started_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          business_id?: string
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string
          production_batch_id?: string
          sort_order?: number
          stage?: string
          started_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_tasks_production_batch_id_fkey"
            columns: ["production_batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          business_id: string
          category_id: string | null
          cost_price: number
          created_at: string
          created_by: string | null
          description: string
          gst_rate_percent: number
          hsn_sac_code: string | null
          id: string
          image_url: string | null
          is_available: boolean
          is_bundle: boolean
          is_customizable: boolean
          is_eggless: boolean
          is_seasonal: boolean
          metadata: NonNullable<Json>
          name: string
          prep_time_minutes: number
          selling_price: number
          sku: string
          status: string
          tax_inclusive: boolean
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          category_id?: string | null
          cost_price?: number
          created_at?: string
          created_by?: string | null
          description?: string
          gst_rate_percent?: number
          hsn_sac_code?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          is_bundle?: boolean
          is_customizable?: boolean
          is_eggless?: boolean
          is_seasonal?: boolean
          metadata?: NonNullable<Json>
          name: string
          prep_time_minutes?: number
          selling_price: number
          sku: string
          status?: string
          tax_inclusive?: boolean
          unit?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          category_id?: string | null
          cost_price?: number
          created_at?: string
          created_by?: string | null
          description?: string
          gst_rate_percent?: number
          hsn_sac_code?: string | null
          id?: string
          image_url?: string | null
          is_available?: boolean
          is_bundle?: boolean
          is_customizable?: boolean
          is_eggless?: boolean
          is_seasonal?: boolean
          metadata?: NonNullable<Json>
          name?: string
          prep_time_minutes?: number
          selling_price?: number
          sku?: string
          status?: string
          tax_inclusive?: boolean
          unit?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          business_id: string
          created_at: string
          deactivated_at: string | null
          deactivated_by: string | null
          default_location_id: string | null
          email: string
          full_name: string
          id: string
          is_active: boolean
          last_login_at: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          business_id: string
          created_at?: string
          deactivated_at?: string | null
          deactivated_by?: string | null
          default_location_id?: string | null
          email: string
          full_name: string
          id: string
          is_active?: boolean
          last_login_at?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          business_id?: string
          created_at?: string
          deactivated_at?: string | null
          deactivated_by?: string | null
          default_location_id?: string | null
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_deactivated_by_fkey"
            columns: ["deactivated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_default_location_id_fkey"
            columns: ["default_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      quality_checks: {
        Row: {
          appearance_score: number | null
          business_id: string
          check_status: string
          checked_at: string
          checked_by: string | null
          created_at: string
          id: string
          notes: string
          production_batch_id: string
          taste_score: number | null
          temp_check_ok: boolean
          texture_score: number | null
          updated_at: string
          weight_check_ok: boolean
        }
        ComputedFields: never
        Insert: {
          appearance_score?: number | null
          business_id: string
          check_status: string
          checked_at?: string
          checked_by?: string | null
          created_at?: string
          id?: string
          notes?: string
          production_batch_id: string
          taste_score?: number | null
          temp_check_ok?: boolean
          texture_score?: number | null
          updated_at?: string
          weight_check_ok?: boolean
        }
        Update: {
          appearance_score?: number | null
          business_id?: string
          check_status?: string
          checked_at?: string
          checked_by?: string | null
          created_at?: string
          id?: string
          notes?: string
          production_batch_id?: string
          taste_score?: number | null
          temp_check_ok?: boolean
          texture_score?: number | null
          updated_at?: string
          weight_check_ok?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "quality_checks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quality_checks_checked_by_fkey"
            columns: ["checked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quality_checks_production_batch_id_fkey"
            columns: ["production_batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_cost_overrides: {
        Row: {
          business_id: string
          calculated_unit_cost: number
          created_at: string
          id: string
          overridden_by: string | null
          overridden_unit_cost: number
          reason: string
          recipe_id: string
          recipe_version_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          calculated_unit_cost?: number
          created_at?: string
          id?: string
          overridden_by?: string | null
          overridden_unit_cost: number
          reason: string
          recipe_id: string
          recipe_version_id: string
        }
        Update: {
          business_id?: string
          calculated_unit_cost?: number
          created_at?: string
          id?: string
          overridden_by?: string | null
          overridden_unit_cost?: number
          reason?: string
          recipe_id?: string
          recipe_version_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_cost_overrides_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_overrides_overridden_by_fkey"
            columns: ["overridden_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_overrides_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_overrides_recipe_version_id_fkey"
            columns: ["recipe_version_id"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_cost_snapshots: {
        Row: {
          business_id: string
          cost_per_unit: number
          created_at: string
          created_by: string | null
          id: string
          ingredient_cost: number
          labor_cost: number
          line_breakdown: NonNullable<Json>
          overhead_cost: number
          packaging_cost: number
          production_batch_id: string | null
          recipe_id: string
          recipe_version_id: string
          selling_price_snapshot: number | null
          snapshot_type: string
          total_batch_cost: number
          yield_qty: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cost_per_unit?: number
          created_at?: string
          created_by?: string | null
          id?: string
          ingredient_cost?: number
          labor_cost?: number
          line_breakdown?: NonNullable<Json>
          overhead_cost?: number
          packaging_cost?: number
          production_batch_id?: string | null
          recipe_id: string
          recipe_version_id: string
          selling_price_snapshot?: number | null
          snapshot_type?: string
          total_batch_cost?: number
          yield_qty: number
        }
        Update: {
          business_id?: string
          cost_per_unit?: number
          created_at?: string
          created_by?: string | null
          id?: string
          ingredient_cost?: number
          labor_cost?: number
          line_breakdown?: NonNullable<Json>
          overhead_cost?: number
          packaging_cost?: number
          production_batch_id?: string | null
          recipe_id?: string
          recipe_version_id?: string
          selling_price_snapshot?: number | null
          snapshot_type?: string
          total_batch_cost?: number
          yield_qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_recipe_cost_snapshots_batch"
            columns: ["production_batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_snapshots_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_snapshots_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_snapshots_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_cost_snapshots_recipe_version_id_fkey"
            columns: ["recipe_version_id"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_ingredients: {
        Row: {
          business_id: string
          created_at: string
          id: string
          inventory_item_id: string
          is_packaging: boolean
          notes: string
          quantity: number
          recipe_version_id: string
          sort_order: number
          unit_id: string
          updated_at: string
          wastage_percent: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          inventory_item_id: string
          is_packaging?: boolean
          notes?: string
          quantity: number
          recipe_version_id: string
          sort_order?: number
          unit_id: string
          updated_at?: string
          wastage_percent?: number
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          inventory_item_id?: string
          is_packaging?: boolean
          notes?: string
          quantity?: number
          recipe_version_id?: string
          sort_order?: number
          unit_id?: string
          updated_at?: string
          wastage_percent?: number
        }
        Relationships: [
          {
            foreignKeyName: "recipe_ingredients_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_recipe_version_id_fkey"
            columns: ["recipe_version_id"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_ingredients_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      recipe_versions: {
        Row: {
          baking_duration_minutes: number | null
          baking_temp_c: number | null
          business_id: string
          change_notes: string
          cooling_time_minutes: number | null
          created_at: string
          created_by: string | null
          equipment_notes: string
          id: string
          instructions: string
          labor_cost_per_batch: number
          labor_time_minutes: number
          overhead_cost_per_batch: number
          packaging_cost_per_batch: number
          portion_size: string
          recipe_id: string
          shelf_life_hours: number | null
          status: string
          storage_instructions: string
          updated_at: string
          version_label: string
          version_number: number
          yield_qty: number
          yield_unit_id: string
        }
        ComputedFields: never
        Insert: {
          baking_duration_minutes?: number | null
          baking_temp_c?: number | null
          business_id: string
          change_notes?: string
          cooling_time_minutes?: number | null
          created_at?: string
          created_by?: string | null
          equipment_notes?: string
          id?: string
          instructions?: string
          labor_cost_per_batch?: number
          labor_time_minutes?: number
          overhead_cost_per_batch?: number
          packaging_cost_per_batch?: number
          portion_size?: string
          recipe_id: string
          shelf_life_hours?: number | null
          status?: string
          storage_instructions?: string
          updated_at?: string
          version_label?: string
          version_number: number
          yield_qty: number
          yield_unit_id: string
        }
        Update: {
          baking_duration_minutes?: number | null
          baking_temp_c?: number | null
          business_id?: string
          change_notes?: string
          cooling_time_minutes?: number | null
          created_at?: string
          created_by?: string | null
          equipment_notes?: string
          id?: string
          instructions?: string
          labor_cost_per_batch?: number
          labor_time_minutes?: number
          overhead_cost_per_batch?: number
          packaging_cost_per_batch?: number
          portion_size?: string
          recipe_id?: string
          shelf_life_hours?: number | null
          status?: string
          storage_instructions?: string
          updated_at?: string
          version_label?: string
          version_number?: number
          yield_qty?: number
          yield_unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "recipe_versions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_versions_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_versions_recipe_id_fkey"
            columns: ["recipe_id"]
            isOneToOne: false
            referencedRelation: "recipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipe_versions_yield_unit_id_fkey"
            columns: ["yield_unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      recipes: {
        Row: {
          business_id: string
          code: string
          created_at: string
          created_by: string | null
          current_version_id: string | null
          description: string
          id: string
          is_active: boolean
          name: string
          product_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          code: string
          created_at?: string
          created_by?: string | null
          current_version_id?: string | null
          description?: string
          id?: string
          is_active?: boolean
          name: string
          product_id?: string | null
          updated_at?: string
        }
        Update: {
          business_id?: string
          code?: string
          created_at?: string
          created_by?: string | null
          current_version_id?: string | null
          description?: string
          id?: string
          is_active?: boolean
          name?: string
          product_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_recipes_current_version"
            columns: ["current_version_id"]
            isOneToOne: false
            referencedRelation: "recipe_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recipes_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      refunds: {
        Row: {
          amount: number
          business_id: string
          created_at: string
          id: string
          idempotency_key: string | null
          location_id: string
          order_id: string
          payment_id: string | null
          pos_shift_id: string | null
          processed_at: string
          processed_by: string | null
          reason: string
          refund_method: string
          refund_number: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          business_id: string
          created_at?: string
          id?: string
          idempotency_key?: string | null
          location_id: string
          order_id: string
          payment_id?: string | null
          pos_shift_id?: string | null
          processed_at?: string
          processed_by?: string | null
          reason?: string
          refund_method: string
          refund_number: string
        }
        Update: {
          amount?: number
          business_id?: string
          created_at?: string
          id?: string
          idempotency_key?: string | null
          location_id?: string
          order_id?: string
          payment_id?: string | null
          pos_shift_id?: string | null
          processed_at?: string
          processed_by?: string | null
          reason?: string
          refund_method?: string
          refund_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "refunds_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_payment_id_fkey"
            columns: ["payment_id"]
            isOneToOne: false
            referencedRelation: "payments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_pos_shift_id_fkey"
            columns: ["pos_shift_id"]
            isOneToOne: false
            referencedRelation: "pos_shifts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_processed_by_fkey"
            columns: ["processed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      role_permissions: {
        Row: {
          business_id: string
          created_at: string
          permission_id: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          permission_id: string
          role_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          business_id: string
          code: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          is_system: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          code: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          code?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "roles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_count_items: {
        Row: {
          adjusted: boolean
          adjustment_reason: string
          batch_id: string | null
          business_id: string
          counted_qty: number
          created_at: string
          id: string
          inventory_item_id: string
          stock_count_id: string
          system_qty: number
          updated_at: string
          variance_qty: number | null
        }
        ComputedFields: never
        Insert: {
          adjusted?: boolean
          adjustment_reason?: string
          batch_id?: string | null
          business_id: string
          counted_qty?: number
          created_at?: string
          id?: string
          inventory_item_id: string
          stock_count_id: string
          system_qty?: number
          updated_at?: string
          variance_qty?: never
        }
        Update: {
          adjusted?: boolean
          adjustment_reason?: string
          batch_id?: string | null
          business_id?: string
          counted_qty?: number
          created_at?: string
          id?: string
          inventory_item_id?: string
          stock_count_id?: string
          system_qty?: number
          updated_at?: string
          variance_qty?: never
        }
        Relationships: [
          {
            foreignKeyName: "stock_count_items_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_count_items_stock_count_id_fkey"
            columns: ["stock_count_id"]
            isOneToOne: false
            referencedRelation: "stock_counts"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_counts: {
        Row: {
          approved_by: string | null
          business_id: string
          completed_at: string | null
          count_date: string
          count_number: string
          created_at: string
          created_by: string | null
          id: string
          location_id: string
          notes: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          business_id: string
          completed_at?: string | null
          count_date?: string
          count_number: string
          created_at?: string
          created_by?: string | null
          id?: string
          location_id: string
          notes?: string
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          business_id?: string
          completed_at?: string | null
          count_date?: string
          count_number?: string
          created_at?: string
          created_by?: string | null
          id?: string
          location_id?: string
          notes?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_counts_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_counts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_movements: {
        Row: {
          balance_after: number
          batch_id: string | null
          business_id: string
          created_at: string
          created_by: string | null
          destination_location_id: string | null
          direction: string
          id: string
          idempotency_key: string | null
          inventory_item_id: string
          is_negative_override: boolean
          location_id: string
          movement_type: string
          quantity: number
          reason: string
          reference_id: string | null
          reference_number: string | null
          reference_type: string | null
          source_location_id: string | null
          total_cost: number
          unit_cost: number
          unit_id: string
        }
        ComputedFields: never
        Insert: {
          balance_after: number
          batch_id?: string | null
          business_id: string
          created_at?: string
          created_by?: string | null
          destination_location_id?: string | null
          direction: string
          id?: string
          idempotency_key?: string | null
          inventory_item_id: string
          is_negative_override?: boolean
          location_id: string
          movement_type: string
          quantity: number
          reason?: string
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          source_location_id?: string | null
          total_cost?: number
          unit_cost?: number
          unit_id: string
        }
        Update: {
          balance_after?: number
          batch_id?: string | null
          business_id?: string
          created_at?: string
          created_by?: string | null
          destination_location_id?: string | null
          direction?: string
          id?: string
          idempotency_key?: string | null
          inventory_item_id?: string
          is_negative_override?: boolean
          location_id?: string
          movement_type?: string
          quantity?: number
          reason?: string
          reference_id?: string | null
          reference_number?: string | null
          reference_type?: string | null
          source_location_id?: string | null
          total_cost?: number
          unit_cost?: number
          unit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_destination_location_id_fkey"
            columns: ["destination_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_source_location_id_fkey"
            columns: ["source_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_movements_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_reservations: {
        Row: {
          batch_id: string | null
          business_id: string
          consumed_qty: number
          created_at: string
          created_by: string | null
          id: string
          inventory_item_id: string
          location_id: string
          reference_id: string
          reference_type: string
          reserved_qty: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          business_id: string
          consumed_qty?: number
          created_at?: string
          created_by?: string | null
          id?: string
          inventory_item_id: string
          location_id: string
          reference_id: string
          reference_type: string
          reserved_qty: number
          status?: string
          updated_at?: string
        }
        Update: {
          batch_id?: string | null
          business_id?: string
          consumed_qty?: number
          created_at?: string
          created_by?: string | null
          id?: string
          inventory_item_id?: string
          location_id?: string
          reference_id?: string
          reference_type?: string
          reserved_qty?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_reservations_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_reservations_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      unit_conversions: {
        Row: {
          business_id: string
          created_at: string
          factor: number
          from_unit_id: string
          id: string
          inventory_item_id: string | null
          to_unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          factor: number
          from_unit_id: string
          id?: string
          inventory_item_id?: string | null
          to_unit_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          factor?: number
          from_unit_id?: string
          id?: string
          inventory_item_id?: string | null
          to_unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "unit_conversions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_conversions_from_unit_id_fkey"
            columns: ["from_unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_conversions_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "unit_conversions_to_unit_id_fkey"
            columns: ["to_unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          business_id: string
          created_at: string
          effect: string
          granted_by: string | null
          permission_id: string
          reason: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          effect: string
          granted_by?: string | null
          permission_id: string
          reason?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          effect?: string
          granted_by?: string | null
          permission_id?: string
          reason?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permissions_granted_by_fkey"
            columns: ["granted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_permissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          business_id: string
          created_at: string
          role_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          business_id: string
          created_at?: string
          role_id: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          business_id?: string
          created_at?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wastage_records: {
        Row: {
          batch_id: string | null
          business_id: string
          created_at: string
          estimated_loss: number
          id: string
          idempotency_key: string | null
          inventory_item_id: string
          location_id: string
          production_batch_id: string | null
          quantity: number
          reason: string
          recorded_by: string | null
          stock_movement_id: string | null
          unit_cost: number
          unit_id: string
          wastage_type: string
        }
        ComputedFields: never
        Insert: {
          batch_id?: string | null
          business_id: string
          created_at?: string
          estimated_loss?: number
          id?: string
          idempotency_key?: string | null
          inventory_item_id: string
          location_id: string
          production_batch_id?: string | null
          quantity: number
          reason: string
          recorded_by?: string | null
          stock_movement_id?: string | null
          unit_cost?: number
          unit_id: string
          wastage_type: string
        }
        Update: {
          batch_id?: string | null
          business_id?: string
          created_at?: string
          estimated_loss?: number
          id?: string
          idempotency_key?: string | null
          inventory_item_id?: string
          location_id?: string
          production_batch_id?: string | null
          quantity?: number
          reason?: string
          recorded_by?: string | null
          stock_movement_id?: string | null
          unit_cost?: number
          unit_id?: string
          wastage_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "wastage_records_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "inventory_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_production_batch_id_fkey"
            columns: ["production_batch_id"]
            isOneToOne: false
            referencedRelation: "production_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_stock_movement_id_fkey"
            columns: ["stock_movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wastage_records_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      rpc_adjust_loyalty_points: {
        Args: {
          p_customer_id: string
          p_order_id?: string
          p_points: number
          p_reason?: string
          p_tx_type: string
        }
        Returns: Json
      }
      rpc_complete_pos_sale: { Args: { p_payload: Json }; Returns: Json }
      rpc_complete_production_batch: {
        Args: { p_payload: Json }
        Returns: Json
      }
      rpc_create_order: { Args: { p_payload: Json }; Returns: Json }
      rpc_create_production_batch: { Args: { p_payload: Json }; Returns: Json }
      rpc_generate_order_invoice: {
        Args: { p_invoice_type?: string; p_order_id: string }
        Returns: Json
      }
      rpc_post_stock_movement: { Args: { p_payload: Json }; Returns: Json }
      rpc_process_order_refund: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_order_payment: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_wastage: { Args: { p_payload: Json }; Returns: Json }
      rpc_update_order_status: {
        Args: { p_order_id: string; p_reason?: string; p_to_status: string }
        Returns: Json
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
