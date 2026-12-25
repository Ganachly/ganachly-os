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
      accounts: {
        Row: {
          account_subtype: string
          account_type: string
          business_id: string
          code: string
          created_at: string
          description: string
          id: string
          is_active: boolean
          is_system: boolean
          name: string
          normal_balance: string
          parent_account_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_subtype?: string
          account_type: string
          business_id: string
          code: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          name: string
          normal_balance: string
          parent_account_id?: string | null
          updated_at?: string
        }
        Update: {
          account_subtype?: string
          account_type?: string
          business_id?: string
          code?: string
          created_at?: string
          description?: string
          id?: string
          is_active?: boolean
          is_system?: boolean
          name?: string
          normal_balance?: string
          parent_account_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "accounts_parent_account_id_fkey"
            columns: ["parent_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_query_logs: {
        Row: {
          business_id: string
          created_at: string
          data_domains: string[]
          date_range_label: string
          id: string
          latency_ms: number
          model_used: string
          prompt: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          data_domains?: string[]
          date_range_label?: string
          id?: string
          latency_ms?: number
          model_used: string
          prompt: string
          status: string
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          data_domains?: string[]
          date_range_label?: string
          id?: string
          latency_ms?: number
          model_used?: string
          prompt?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_query_logs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_query_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_depreciation_entries: {
        Row: {
          asset_id: string
          business_id: string
          closing_book_value: number
          created_at: string
          depreciation_amount: number
          financial_year: string
          id: string
          journal_entry_id: string | null
          method: string
          opening_book_value: number
          period_month: number
          period_year: number
          posted_by: string | null
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          business_id: string
          closing_book_value?: number
          created_at?: string
          depreciation_amount?: number
          financial_year: string
          id?: string
          journal_entry_id?: string | null
          method: string
          opening_book_value?: number
          period_month: number
          period_year: number
          posted_by?: string | null
        }
        Update: {
          asset_id?: string
          business_id?: string
          closing_book_value?: number
          created_at?: string
          depreciation_amount?: number
          financial_year?: string
          id?: string
          journal_entry_id?: string | null
          method?: string
          opening_book_value?: number
          period_month?: number
          period_year?: number
          posted_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "asset_depreciation_entries_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_depreciation_entries_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_depreciation_entries_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_depreciation_entries_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      asset_maintenance: {
        Row: {
          asset_id: string
          business_id: string
          completed_date: string | null
          cost: number
          created_at: string
          created_by: string | null
          id: string
          maintenance_type: string
          next_due_date: string | null
          notes: string
          scheduled_date: string
          status: string
          technician_name: string
          updated_at: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          asset_id: string
          business_id: string
          completed_date?: string | null
          cost?: number
          created_at?: string
          created_by?: string | null
          id?: string
          maintenance_type?: string
          next_due_date?: string | null
          notes?: string
          scheduled_date?: string
          status?: string
          technician_name?: string
          updated_at?: string
          vendor_name?: string
        }
        Update: {
          asset_id?: string
          business_id?: string
          completed_date?: string | null
          cost?: number
          created_at?: string
          created_by?: string | null
          id?: string
          maintenance_type?: string
          next_due_date?: string | null
          notes?: string
          scheduled_date?: string
          status?: string
          technician_name?: string
          updated_at?: string
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "asset_maintenance_asset_id_fkey"
            columns: ["asset_id"]
            isOneToOne: false
            referencedRelation: "assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_maintenance_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "asset_maintenance_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      assets: {
        Row: {
          accumulated_depreciation: number
          annual_depreciation_rate: number
          asset_category: string
          asset_code: string
          brand_model: string
          business_id: string
          condition: string
          created_at: string
          current_book_value: number | null
          depreciation_method: string
          disposal_date: string | null
          disposal_proceeds: number | null
          id: string
          location_id: string
          maintenance_interval_days: number | null
          name: string
          next_maintenance_date: string | null
          notes: string
          purchase_date: string
          purchase_price: number
          salvage_value: number
          serial_number: string
          status: string
          supplier_id: string | null
          supplier_invoice_id: string | null
          updated_at: string
          useful_life_months: number
          warranty_expiry_date: string | null
        }
        ComputedFields: never
        Insert: {
          accumulated_depreciation?: number
          annual_depreciation_rate?: number
          asset_category?: string
          asset_code: string
          brand_model?: string
          business_id: string
          condition?: string
          created_at?: string
          current_book_value?: never
          depreciation_method?: string
          disposal_date?: string | null
          disposal_proceeds?: number | null
          id?: string
          location_id: string
          maintenance_interval_days?: number | null
          name: string
          next_maintenance_date?: string | null
          notes?: string
          purchase_date?: string
          purchase_price?: number
          salvage_value?: number
          serial_number?: string
          status?: string
          supplier_id?: string | null
          supplier_invoice_id?: string | null
          updated_at?: string
          useful_life_months?: number
          warranty_expiry_date?: string | null
        }
        Update: {
          accumulated_depreciation?: number
          annual_depreciation_rate?: number
          asset_category?: string
          asset_code?: string
          brand_model?: string
          business_id?: string
          condition?: string
          created_at?: string
          current_book_value?: never
          depreciation_method?: string
          disposal_date?: string | null
          disposal_proceeds?: number | null
          id?: string
          location_id?: string
          maintenance_interval_days?: number | null
          name?: string
          next_maintenance_date?: string | null
          notes?: string
          purchase_date?: string
          purchase_price?: number
          salvage_value?: number
          serial_number?: string
          status?: string
          supplier_id?: string | null
          supplier_invoice_id?: string | null
          updated_at?: string
          useful_life_months?: number
          warranty_expiry_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "assets_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assets_supplier_invoice_id_fkey"
            columns: ["supplier_invoice_id"]
            isOneToOne: false
            referencedRelation: "supplier_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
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
      bank_accounts: {
        Row: {
          account_kind: string
          account_name: string
          account_number_masked: string
          bank_name: string
          business_id: string
          created_at: string
          id: string
          ifsc_code: string
          is_active: boolean
          is_default: boolean
          ledger_account_id: string | null
          opening_balance: number
          updated_at: string
          upi_id: string
        }
        ComputedFields: never
        Insert: {
          account_kind: string
          account_name: string
          account_number_masked?: string
          bank_name?: string
          business_id: string
          created_at?: string
          id?: string
          ifsc_code?: string
          is_active?: boolean
          is_default?: boolean
          ledger_account_id?: string | null
          opening_balance?: number
          updated_at?: string
          upi_id?: string
        }
        Update: {
          account_kind?: string
          account_name?: string
          account_number_masked?: string
          bank_name?: string
          business_id?: string
          created_at?: string
          id?: string
          ifsc_code?: string
          is_active?: boolean
          is_default?: boolean
          ledger_account_id?: string | null
          opening_balance?: number
          updated_at?: string
          upi_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_accounts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_accounts_ledger_account_id_fkey"
            columns: ["ledger_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_transactions: {
        Row: {
          amount: number
          bank_account_id: string
          business_id: string
          created_at: string
          description: string
          direction: string
          id: string
          is_reconciled: boolean
          reconciled_at: string | null
          reconciled_by: string | null
          reference_number: string
          source_id: string | null
          source_type: string
          txn_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          bank_account_id: string
          business_id: string
          created_at?: string
          description?: string
          direction: string
          id?: string
          is_reconciled?: boolean
          reconciled_at?: string | null
          reconciled_by?: string | null
          reference_number?: string
          source_id?: string | null
          source_type?: string
          txn_date?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          bank_account_id?: string
          business_id?: string
          created_at?: string
          description?: string
          direction?: string
          id?: string
          is_reconciled?: boolean
          reconciled_at?: string | null
          reconciled_by?: string | null
          reference_number?: string
          source_id?: string | null
          source_type?: string
          txn_date?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bank_transactions_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bank_transactions_reconciled_by_fkey"
            columns: ["reconciled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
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
      campaigns: {
        Row: {
          actual_spend: number
          budget_amount: number
          business_id: string
          campaign_code: string
          campaign_type: string
          channel: string
          created_at: string
          created_by: string | null
          delivery_confirmed: boolean
          end_date: string
          id: string
          name: string
          notes: string
          start_date: string
          status: string
          target_segment: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          actual_spend?: number
          budget_amount?: number
          business_id: string
          campaign_code: string
          campaign_type?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          delivery_confirmed?: boolean
          end_date?: string
          id?: string
          name: string
          notes?: string
          start_date?: string
          status?: string
          target_segment?: string
          updated_at?: string
        }
        Update: {
          actual_spend?: number
          budget_amount?: number
          business_id?: string
          campaign_code?: string
          campaign_type?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          delivery_confirmed?: boolean
          end_date?: string
          id?: string
          name?: string
          notes?: string
          start_date?: string
          status?: string
          target_segment?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaigns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupon_redemptions: {
        Row: {
          business_id: string
          campaign_id: string | null
          coupon_id: string
          customer_id: string | null
          discount_applied: number
          id: string
          order_amount: number
          order_id: string | null
          redeemed_at: string
          redeemed_by: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          campaign_id?: string | null
          coupon_id: string
          customer_id?: string | null
          discount_applied: number
          id?: string
          order_amount?: number
          order_id?: string | null
          redeemed_at?: string
          redeemed_by?: string | null
        }
        Update: {
          business_id?: string
          campaign_id?: string | null
          coupon_id?: string
          customer_id?: string | null
          discount_applied?: number
          id?: string
          order_amount?: number
          order_id?: string | null
          redeemed_at?: string
          redeemed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupon_redemptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_redemptions_redeemed_by_fkey"
            columns: ["redeemed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          business_id: string
          campaign_id: string | null
          code: string
          created_at: string
          created_by: string | null
          description: string
          discount_type: string
          discount_value: number
          id: string
          is_active: boolean
          max_discount_amount: number | null
          min_order_amount: number
          per_customer_limit: number
          times_used: number
          updated_at: string
          usage_limit: number | null
          valid_from: string | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          business_id: string
          campaign_id?: string | null
          code: string
          created_at?: string
          created_by?: string | null
          description?: string
          discount_type?: string
          discount_value: number
          id?: string
          is_active?: boolean
          max_discount_amount?: number | null
          min_order_amount?: number
          per_customer_limit?: number
          times_used?: number
          updated_at?: string
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          business_id?: string
          campaign_id?: string | null
          code?: string
          created_at?: string
          created_by?: string | null
          description?: string
          discount_type?: string
          discount_value?: number
          id?: string
          is_active?: boolean
          max_discount_amount?: number | null
          min_order_amount?: number
          per_customer_limit?: number
          times_used?: number
          updated_at?: string
          usage_limit?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "coupons_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupons_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupons_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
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
      dashboard_preferences: {
        Row: {
          business_id: string
          default_range: string
          hidden_widgets: string[]
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          default_range?: string
          hidden_widgets?: string[]
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          default_range?: string
          hidden_widgets?: string[]
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dashboard_preferences_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dashboard_preferences_user_id_fkey"
            columns: ["user_id"]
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
      documents: {
        Row: {
          archived_at: string | null
          archived_by: string | null
          business_id: string
          created_at: string
          description: string
          document_category: string
          entity_id: string | null
          entity_type: string | null
          expiry_date: string | null
          file_name: string
          file_size_bytes: number
          id: string
          is_restricted: boolean
          mime_type: string
          storage_bucket: string
          storage_path: string
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          archived_by?: string | null
          business_id: string
          created_at?: string
          description?: string
          document_category?: string
          entity_id?: string | null
          entity_type?: string | null
          expiry_date?: string | null
          file_name: string
          file_size_bytes: number
          id?: string
          is_restricted?: boolean
          mime_type: string
          storage_bucket?: string
          storage_path: string
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          archived_at?: string | null
          archived_by?: string | null
          business_id?: string
          created_at?: string
          description?: string
          document_category?: string
          entity_id?: string | null
          entity_type?: string | null
          expiry_date?: string | null
          file_name?: string
          file_size_bytes?: number
          id?: string
          is_restricted?: boolean
          mime_type?: string
          storage_bucket?: string
          storage_path?: string
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_archived_by_fkey"
            columns: ["archived_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_attendance: {
        Row: {
          attendance_date: string
          business_id: string
          check_in_time: string
          check_out_time: string
          created_at: string
          employee_id: string
          hours_worked: number
          id: string
          notes: string
          recorded_by: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendance_date: string
          business_id: string
          check_in_time?: string
          check_out_time?: string
          created_at?: string
          employee_id: string
          hours_worked?: number
          id?: string
          notes?: string
          recorded_by?: string | null
          status: string
          updated_at?: string
        }
        Update: {
          attendance_date?: string
          business_id?: string
          check_in_time?: string
          check_out_time?: string
          created_at?: string
          employee_id?: string
          hours_worked?: number
          id?: string
          notes?: string
          recorded_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_attendance_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_attendance_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_attendance_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_compensation: {
        Row: {
          bank_account_masked: string
          bank_name: string
          base_salary: number
          business_id: string
          created_at: string
          default_deductions: number
          effective_from: string
          employee_id: string
          hra_allowance: number
          id: string
          ifsc_code: string
          notes: string
          other_allowances: number
          pay_basis: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          bank_account_masked?: string
          bank_name?: string
          base_salary?: number
          business_id: string
          created_at?: string
          default_deductions?: number
          effective_from?: string
          employee_id: string
          hra_allowance?: number
          id?: string
          ifsc_code?: string
          notes?: string
          other_allowances?: number
          pay_basis?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bank_account_masked?: string
          bank_name?: string
          base_salary?: number
          business_id?: string
          created_at?: string
          default_deductions?: number
          effective_from?: string
          employee_id?: string
          hra_allowance?: number
          id?: string
          ifsc_code?: string
          notes?: string
          other_allowances?: number
          pay_basis?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_compensation_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_compensation_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: true
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_compensation_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_shifts: {
        Row: {
          business_id: string
          created_at: string
          created_by: string | null
          employee_id: string
          end_time: string
          id: string
          location_id: string | null
          notes: string
          shift_date: string
          shift_name: string
          start_time: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          created_by?: string | null
          employee_id: string
          end_time?: string
          id?: string
          location_id?: string | null
          notes?: string
          shift_date: string
          shift_name?: string
          start_time?: string
          status?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          created_by?: string | null
          employee_id?: string
          end_time?: string
          id?: string
          location_id?: string | null
          notes?: string
          shift_date?: string
          shift_name?: string
          start_time?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_shifts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_shifts_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_shifts_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_shifts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_tasks: {
        Row: {
          assigned_by: string | null
          business_id: string
          completed_at: string | null
          created_at: string
          description: string
          due_date: string | null
          employee_id: string
          id: string
          priority: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          business_id: string
          completed_at?: string | null
          created_at?: string
          description?: string
          due_date?: string | null
          employee_id: string
          id?: string
          priority?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          assigned_by?: string | null
          business_id?: string
          completed_at?: string | null
          created_at?: string
          description?: string
          due_date?: string | null
          employee_id?: string
          id?: string
          priority?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_tasks_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_tasks_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_tasks_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          business_id: string
          created_at: string
          default_location_id: string | null
          email: string
          emergency_contact: string
          employee_code: string
          employment_status: string
          employment_type: string
          full_name: string
          id: string
          joining_date: string
          notes: string
          phone: string
          profile_id: string | null
          role_title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          default_location_id?: string | null
          email?: string
          emergency_contact?: string
          employee_code: string
          employment_status?: string
          employment_type?: string
          full_name: string
          id?: string
          joining_date?: string
          notes?: string
          phone?: string
          profile_id?: string | null
          role_title?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          default_location_id?: string | null
          email?: string
          emergency_contact?: string
          employee_code?: string
          employment_status?: string
          employment_type?: string
          full_name?: string
          id?: string
          joining_date?: string
          notes?: string
          phone?: string
          profile_id?: string | null
          role_title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employees_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_default_location_id_fkey"
            columns: ["default_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_expenses: {
        Row: {
          amount: number
          business_id: string
          created_at: string
          created_by: string | null
          description: string
          event_id: string
          expense_date: string
          expense_type: string
          id: string
          payment_method: string
          updated_at: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          business_id: string
          created_at?: string
          created_by?: string | null
          description?: string
          event_id: string
          expense_date?: string
          expense_type?: string
          id?: string
          payment_method?: string
          updated_at?: string
          vendor_name?: string
        }
        Update: {
          amount?: number
          business_id?: string
          created_at?: string
          created_by?: string | null
          description?: string
          event_id?: string
          expense_date?: string
          expense_type?: string
          id?: string
          payment_method?: string
          updated_at?: string
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_expenses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_expenses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_sales: {
        Row: {
          business_id: string
          created_at: string
          event_id: string
          id: string
          idempotency_key: string | null
          inventory_item_id: string | null
          item_label: string
          notes: string
          payment_method: string
          product_id: string | null
          quantity: number
          recorded_by: string | null
          reference_number: string
          sale_date: string
          total_amount: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          event_id: string
          id?: string
          idempotency_key?: string | null
          inventory_item_id?: string | null
          item_label: string
          notes?: string
          payment_method?: string
          product_id?: string | null
          quantity: number
          recorded_by?: string | null
          reference_number?: string
          sale_date?: string
          total_amount?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          event_id?: string
          id?: string
          idempotency_key?: string | null
          inventory_item_id?: string | null
          item_label?: string
          notes?: string
          payment_method?: string
          product_id?: string | null
          quantity?: number
          recorded_by?: string | null
          reference_number?: string
          sale_date?: string
          total_amount?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_sales_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_sales_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_sales_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_sales_recorded_by_fkey"
            columns: ["recorded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_settlements: {
        Row: {
          actual_cash_counted: number
          actual_upi_received: number
          business_id: string
          cash_sales: number
          created_at: string
          event_id: string
          gross_profit: number
          id: string
          net_profit: number
          notes: string
          other_sales: number
          payment_variance: number
          settled_at: string
          settled_by: string | null
          total_cogs: number
          total_expenses: number
          total_returned_qty: number
          total_revenue: number
          total_sold_qty: number
          total_transferred_qty: number
          total_wasted_qty: number
          upi_sales: number
          wastage_loss: number
          wastage_percent: number
        }
        ComputedFields: never
        Insert: {
          actual_cash_counted?: number
          actual_upi_received?: number
          business_id: string
          cash_sales?: number
          created_at?: string
          event_id: string
          gross_profit?: number
          id?: string
          net_profit?: number
          notes?: string
          other_sales?: number
          payment_variance?: number
          settled_at?: string
          settled_by?: string | null
          total_cogs?: number
          total_expenses?: number
          total_returned_qty?: number
          total_revenue?: number
          total_sold_qty?: number
          total_transferred_qty?: number
          total_wasted_qty?: number
          upi_sales?: number
          wastage_loss?: number
          wastage_percent?: number
        }
        Update: {
          actual_cash_counted?: number
          actual_upi_received?: number
          business_id?: string
          cash_sales?: number
          created_at?: string
          event_id?: string
          gross_profit?: number
          id?: string
          net_profit?: number
          notes?: string
          other_sales?: number
          payment_variance?: number
          settled_at?: string
          settled_by?: string | null
          total_cogs?: number
          total_expenses?: number
          total_returned_qty?: number
          total_revenue?: number
          total_sold_qty?: number
          total_transferred_qty?: number
          total_wasted_qty?: number
          upi_sales?: number
          wastage_loss?: number
          wastage_percent?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_settlements_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_settlements_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_settlements_settled_by_fkey"
            columns: ["settled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      event_stock_transfers: {
        Row: {
          business_id: string
          closing_qty: number | null
          created_at: string
          event_id: string
          id: string
          idempotency_key: string | null
          inventory_item_id: string
          return_movement_id: string | null
          returned_qty: number
          selling_price_snapshot: number
          sold_qty: number
          transfer_movement_id: string | null
          transferred_by: string | null
          transferred_qty: number
          unit_cost_snapshot: number
          unit_id: string
          updated_at: string
          wasted_qty: number
        }
        ComputedFields: never
        Insert: {
          business_id: string
          closing_qty?: never
          created_at?: string
          event_id: string
          id?: string
          idempotency_key?: string | null
          inventory_item_id: string
          return_movement_id?: string | null
          returned_qty?: number
          selling_price_snapshot?: number
          sold_qty?: number
          transfer_movement_id?: string | null
          transferred_by?: string | null
          transferred_qty: number
          unit_cost_snapshot?: number
          unit_id: string
          updated_at?: string
          wasted_qty?: number
        }
        Update: {
          business_id?: string
          closing_qty?: never
          created_at?: string
          event_id?: string
          id?: string
          idempotency_key?: string | null
          inventory_item_id?: string
          return_movement_id?: string | null
          returned_qty?: number
          selling_price_snapshot?: number
          sold_qty?: number
          transfer_movement_id?: string | null
          transferred_by?: string | null
          transferred_qty?: number
          unit_cost_snapshot?: number
          unit_id?: string
          updated_at?: string
          wasted_qty?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_stock_transfers_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_stock_transfers_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_stock_transfers_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_stock_transfers_return_movement_id_fkey"
            columns: ["return_movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_stock_transfers_transfer_movement_id_fkey"
            columns: ["transfer_movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_stock_transfers_transferred_by_fkey"
            columns: ["transferred_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_stock_transfers_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          budget_amount: number
          business_id: string
          created_at: string
          created_by: string | null
          end_date: string
          event_code: string
          id: string
          location_id: string
          name: string
          notes: string
          stall_number: string
          start_date: string
          status: string
          updated_at: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          budget_amount?: number
          business_id: string
          created_at?: string
          created_by?: string | null
          end_date?: string
          event_code: string
          id?: string
          location_id: string
          name: string
          notes?: string
          stall_number?: string
          start_date?: string
          status?: string
          updated_at?: string
          venue?: string
        }
        Update: {
          budget_amount?: number
          business_id?: string
          created_at?: string
          created_by?: string | null
          end_date?: string
          event_code?: string
          id?: string
          location_id?: string
          name?: string
          notes?: string
          stall_number?: string
          start_date?: string
          status?: string
          updated_at?: string
          venue?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_categories: {
        Row: {
          business_id: string
          created_at: string
          default_account_id: string | null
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
          default_account_id?: string | null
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
          default_account_id?: string | null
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
            foreignKeyName: "expense_categories_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expense_categories_default_account_id_fkey"
            columns: ["default_account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          approval_status: string
          business_id: string
          category_id: string
          cgst_amount: number
          created_at: string
          created_by: string | null
          description: string
          expense_date: string
          expense_number: string
          gst_rate_percent: number
          id: string
          idempotency_key: string | null
          igst_amount: number
          invoice_number: string
          is_recurring: boolean
          itc_eligibility: string
          journal_entry_id: string | null
          location_id: string | null
          payment_method: string
          payment_status: string
          recurrence_interval: string
          sgst_amount: number
          supplier_id: string | null
          tax_amount: number
          taxable_amount: number
          total_amount: number
          updated_at: string
          vendor_gstin: string
          vendor_name: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          business_id: string
          category_id: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          description?: string
          expense_date?: string
          expense_number: string
          gst_rate_percent?: number
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          invoice_number?: string
          is_recurring?: boolean
          itc_eligibility?: string
          journal_entry_id?: string | null
          location_id?: string | null
          payment_method?: string
          payment_status?: string
          recurrence_interval?: string
          sgst_amount?: number
          supplier_id?: string | null
          tax_amount?: number
          taxable_amount?: number
          total_amount: number
          updated_at?: string
          vendor_gstin?: string
          vendor_name?: string
        }
        Update: {
          approval_status?: string
          business_id?: string
          category_id?: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          description?: string
          expense_date?: string
          expense_number?: string
          gst_rate_percent?: number
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          invoice_number?: string
          is_recurring?: boolean
          itc_eligibility?: string
          journal_entry_id?: string | null
          location_id?: string | null
          payment_method?: string
          payment_status?: string
          recurrence_interval?: string
          sgst_amount?: number
          supplier_id?: string | null
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
          vendor_gstin?: string
          vendor_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "expenses_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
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
      goods_receipt_items: {
        Row: {
          accepted_qty: number
          batch_number: string
          business_id: string
          created_at: string
          expiry_date: string | null
          goods_receipt_id: string
          id: string
          inventory_item_id: string
          manufacturing_date: string | null
          purchase_order_item_id: string | null
          received_qty: number
          rejected_qty: number
          stock_movement_id: string | null
          unit_cost: number
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          accepted_qty?: number
          batch_number?: string
          business_id: string
          created_at?: string
          expiry_date?: string | null
          goods_receipt_id: string
          id?: string
          inventory_item_id: string
          manufacturing_date?: string | null
          purchase_order_item_id?: string | null
          received_qty: number
          rejected_qty?: number
          stock_movement_id?: string | null
          unit_cost?: number
          unit_id: string
          updated_at?: string
        }
        Update: {
          accepted_qty?: number
          batch_number?: string
          business_id?: string
          created_at?: string
          expiry_date?: string | null
          goods_receipt_id?: string
          id?: string
          inventory_item_id?: string
          manufacturing_date?: string | null
          purchase_order_item_id?: string | null
          received_qty?: number
          rejected_qty?: number
          stock_movement_id?: string | null
          unit_cost?: number
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipt_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_goods_receipt_id_fkey"
            columns: ["goods_receipt_id"]
            isOneToOne: false
            referencedRelation: "goods_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_purchase_order_item_id_fkey"
            columns: ["purchase_order_item_id"]
            isOneToOne: false
            referencedRelation: "purchase_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_stock_movement_id_fkey"
            columns: ["stock_movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipt_items_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      goods_receipts: {
        Row: {
          business_id: string
          challan_number: string
          created_at: string
          grn_number: string
          id: string
          idempotency_key: string | null
          location_id: string
          notes: string
          purchase_order_id: string | null
          qc_status: string
          received_by: string | null
          received_date: string
          status: string
          supplier_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          challan_number?: string
          created_at?: string
          grn_number: string
          id?: string
          idempotency_key?: string | null
          location_id: string
          notes?: string
          purchase_order_id?: string | null
          qc_status?: string
          received_by?: string | null
          received_date?: string
          status?: string
          supplier_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          challan_number?: string
          created_at?: string
          grn_number?: string
          id?: string
          idempotency_key?: string | null
          location_id?: string
          notes?: string
          purchase_order_id?: string | null
          qc_status?: string
          received_by?: string | null
          received_date?: string
          status?: string
          supplier_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goods_receipts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_received_by_fkey"
            columns: ["received_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "goods_receipts_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      gst_returns_working: {
        Row: {
          business_id: string
          created_at: string
          financial_year: string
          generated_at: string
          generated_by: string | null
          id: string
          net_tax_payable: number
          notes: string
          period_month: number
          period_year: number
          return_type: string
          status: string
          total_eligible_itc_cgst: number
          total_eligible_itc_igst: number
          total_eligible_itc_sgst: number
          total_output_cgst: number
          total_output_igst: number
          total_output_sgst: number
          total_outward_taxable: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          financial_year: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          net_tax_payable?: number
          notes?: string
          period_month: number
          period_year: number
          return_type: string
          status?: string
          total_eligible_itc_cgst?: number
          total_eligible_itc_igst?: number
          total_eligible_itc_sgst?: number
          total_output_cgst?: number
          total_output_igst?: number
          total_output_sgst?: number
          total_outward_taxable?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          financial_year?: string
          generated_at?: string
          generated_by?: string | null
          id?: string
          net_tax_payable?: number
          notes?: string
          period_month?: number
          period_year?: number
          return_type?: string
          status?: string
          total_eligible_itc_cgst?: number
          total_eligible_itc_igst?: number
          total_eligible_itc_sgst?: number
          total_output_cgst?: number
          total_output_igst?: number
          total_output_sgst?: number
          total_outward_taxable?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gst_returns_working_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gst_returns_working_generated_by_fkey"
            columns: ["generated_by"]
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
      journal_entries: {
        Row: {
          business_id: string
          created_at: string
          entry_date: string
          entry_number: string
          id: string
          idempotency_key: string | null
          location_id: string | null
          narration: string
          posted_at: string | null
          posted_by: string | null
          reference_number: string
          reversal_reason: string
          reversed_entry_id: string | null
          source_id: string | null
          source_type: string
          status: string
          total_credit: number
          total_debit: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          entry_date?: string
          entry_number: string
          id?: string
          idempotency_key?: string | null
          location_id?: string | null
          narration: string
          posted_at?: string | null
          posted_by?: string | null
          reference_number?: string
          reversal_reason?: string
          reversed_entry_id?: string | null
          source_id?: string | null
          source_type?: string
          status?: string
          total_credit?: number
          total_debit?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          entry_date?: string
          entry_number?: string
          id?: string
          idempotency_key?: string | null
          location_id?: string | null
          narration?: string
          posted_at?: string | null
          posted_by?: string | null
          reference_number?: string
          reversal_reason?: string
          reversed_entry_id?: string | null
          source_id?: string | null
          source_type?: string
          status?: string
          total_credit?: number
          total_debit?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_posted_by_fkey"
            columns: ["posted_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entries_reversed_entry_id_fkey"
            columns: ["reversed_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entry_lines: {
        Row: {
          account_id: string
          business_id: string
          created_at: string
          credit_amount: number
          debit_amount: number
          description: string
          id: string
          journal_entry_id: string
          line_number: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          business_id: string
          created_at?: string
          credit_amount?: number
          debit_amount?: number
          description?: string
          id?: string
          journal_entry_id: string
          line_number: number
        }
        Update: {
          account_id?: string
          business_id?: string
          created_at?: string
          credit_amount?: number
          debit_amount?: number
          description?: string
          id?: string
          journal_entry_id?: string
          line_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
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
      notification_preferences: {
        Row: {
          business_id: string
          category: string
          id: string
          in_app_enabled: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          category: string
          id?: string
          in_app_enabled?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string
          category?: string
          id?: string
          in_app_enabled?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notification_preferences_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notification_preferences_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          action_href: string
          business_id: string
          category: string
          created_at: string
          dedup_key: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          is_read: boolean
          message: string
          read_at: string | null
          recipient_user_id: string | null
          required_permission: string
          severity: string
          title: string
        }
        ComputedFields: never
        Insert: {
          action_href?: string
          business_id: string
          category?: string
          created_at?: string
          dedup_key?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          message: string
          read_at?: string | null
          recipient_user_id?: string | null
          required_permission?: string
          severity?: string
          title: string
        }
        Update: {
          action_href?: string
          business_id?: string
          category?: string
          created_at?: string
          dedup_key?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          is_read?: boolean
          message?: string
          read_at?: string | null
          recipient_user_id?: string | null
          required_permission?: string
          severity?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_recipient_user_id_fkey"
            columns: ["recipient_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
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
      purchase_order_items: {
        Row: {
          business_id: string
          cgst_amount: number
          created_at: string
          gst_rate_percent: number
          hsn_sac_code: string
          id: string
          igst_amount: number
          inventory_item_id: string
          item_name_snapshot: string
          line_total: number
          ordered_qty: number
          purchase_order_id: string
          received_qty: number
          sgst_amount: number
          sku_snapshot: string
          taxable_amount: number
          unit_id: string
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cgst_amount?: number
          created_at?: string
          gst_rate_percent?: number
          hsn_sac_code?: string
          id?: string
          igst_amount?: number
          inventory_item_id: string
          item_name_snapshot: string
          line_total?: number
          ordered_qty: number
          purchase_order_id: string
          received_qty?: number
          sgst_amount?: number
          sku_snapshot?: string
          taxable_amount?: number
          unit_id: string
          unit_price?: number
          updated_at?: string
        }
        Update: {
          business_id?: string
          cgst_amount?: number
          created_at?: string
          gst_rate_percent?: number
          hsn_sac_code?: string
          id?: string
          igst_amount?: number
          inventory_item_id?: string
          item_name_snapshot?: string
          line_total?: number
          ordered_qty?: number
          purchase_order_id?: string
          received_qty?: number
          sgst_amount?: number
          sku_snapshot?: string
          taxable_amount?: number
          unit_id?: string
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_order_items_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_order_items_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          business_id: string
          cgst_amount: number
          created_at: string
          created_by: string | null
          discount_amount: number
          expected_date: string | null
          id: string
          idempotency_key: string | null
          igst_amount: number
          location_id: string
          notes: string
          order_date: string
          payment_terms_days: number
          po_number: string
          requisition_id: string | null
          sgst_amount: number
          status: string
          subtotal: number
          supplier_id: string
          supplier_state_code: string
          tax_amount: number
          taxable_amount: number
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          business_id: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          expected_date?: string | null
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          location_id: string
          notes?: string
          order_date?: string
          payment_terms_days?: number
          po_number: string
          requisition_id?: string | null
          sgst_amount?: number
          status?: string
          subtotal?: number
          supplier_id: string
          supplier_state_code?: string
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          business_id?: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          discount_amount?: number
          expected_date?: string | null
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          location_id?: string
          notes?: string
          order_date?: string
          payment_terms_days?: number
          po_number?: string
          requisition_id?: string | null
          sgst_amount?: number
          status?: string
          subtotal?: number
          supplier_id?: string
          supplier_state_code?: string
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_orders_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_requisition_id_fkey"
            columns: ["requisition_id"]
            isOneToOne: false
            referencedRelation: "purchase_requisitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_orders_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_requisitions: {
        Row: {
          approved_by: string | null
          business_id: string
          created_at: string
          id: string
          location_id: string
          notes: string
          req_number: string
          requested_by: string | null
          requested_date: string
          required_by_date: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          business_id: string
          created_at?: string
          id?: string
          location_id: string
          notes?: string
          req_number: string
          requested_by?: string | null
          requested_date?: string
          required_by_date?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          approved_by?: string | null
          business_id?: string
          created_at?: string
          id?: string
          location_id?: string
          notes?: string
          req_number?: string
          requested_by?: string | null
          requested_date?: string
          required_by_date?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_requisitions_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requisitions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requisitions_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_requisitions_requested_by_fkey"
            columns: ["requested_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_returns: {
        Row: {
          business_id: string
          cgst_amount: number
          created_at: string
          created_by: string | null
          id: string
          igst_amount: number
          inventory_item_id: string
          journal_entry_id: string | null
          location_id: string
          quantity: number
          reason: string
          return_date: string
          return_number: string
          sgst_amount: number
          stock_movement_id: string | null
          supplier_id: string
          supplier_invoice_id: string | null
          taxable_amount: number
          total_amount: number
          unit_cost: number
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          igst_amount?: number
          inventory_item_id: string
          journal_entry_id?: string | null
          location_id: string
          quantity: number
          reason?: string
          return_date?: string
          return_number: string
          sgst_amount?: number
          stock_movement_id?: string | null
          supplier_id: string
          supplier_invoice_id?: string | null
          taxable_amount?: number
          total_amount?: number
          unit_cost?: number
          unit_id: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          igst_amount?: number
          inventory_item_id?: string
          journal_entry_id?: string | null
          location_id?: string
          quantity?: number
          reason?: string
          return_date?: string
          return_number?: string
          sgst_amount?: number
          stock_movement_id?: string | null
          supplier_id?: string
          supplier_invoice_id?: string | null
          taxable_amount?: number
          total_amount?: number
          unit_cost?: number
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "purchase_returns_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_inventory_item_id_fkey"
            columns: ["inventory_item_id"]
            isOneToOne: false
            referencedRelation: "inventory_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_stock_movement_id_fkey"
            columns: ["stock_movement_id"]
            isOneToOne: false
            referencedRelation: "stock_movements"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_supplier_invoice_id_fkey"
            columns: ["supplier_invoice_id"]
            isOneToOne: false
            referencedRelation: "supplier_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "purchase_returns_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "inventory_units"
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
      reconciliations: {
        Row: {
          bank_account_id: string
          book_closing_balance: number
          business_id: string
          created_at: string
          difference_amount: number | null
          id: string
          notes: string
          reconciled_by: string | null
          statement_closing_balance: number
          statement_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_account_id: string
          book_closing_balance?: number
          business_id: string
          created_at?: string
          difference_amount?: never
          id?: string
          notes?: string
          reconciled_by?: string | null
          statement_closing_balance?: number
          statement_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          bank_account_id?: string
          book_closing_balance?: number
          business_id?: string
          created_at?: string
          difference_amount?: never
          id?: string
          notes?: string
          reconciled_by?: string | null
          statement_closing_balance?: number
          statement_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "reconciliations_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reconciliations_reconciled_by_fkey"
            columns: ["reconciled_by"]
            isOneToOne: false
            referencedRelation: "profiles"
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
      salary_records: {
        Row: {
          advances_deducted: number
          business_id: string
          created_at: string
          created_by: string | null
          days_worked: number
          employee_id: string
          gross_salary: number
          id: string
          journal_entry_id: string | null
          net_payable: number | null
          notes: string
          other_deductions: number
          overtime_bonus: number
          payment_date: string | null
          payment_method: string
          payment_status: string
          period_month: number
          period_year: number
          reference_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advances_deducted?: number
          business_id: string
          created_at?: string
          created_by?: string | null
          days_worked?: number
          employee_id: string
          gross_salary?: number
          id?: string
          journal_entry_id?: string | null
          net_payable?: never
          notes?: string
          other_deductions?: number
          overtime_bonus?: number
          payment_date?: string | null
          payment_method?: string
          payment_status?: string
          period_month: number
          period_year: number
          reference_number?: string
          updated_at?: string
        }
        Update: {
          advances_deducted?: number
          business_id?: string
          created_at?: string
          created_by?: string | null
          days_worked?: number
          employee_id?: string
          gross_salary?: number
          id?: string
          journal_entry_id?: string | null
          net_payable?: never
          notes?: string
          other_deductions?: number
          overtime_bonus?: number
          payment_date?: string | null
          payment_method?: string
          payment_status?: string
          period_month?: number
          period_year?: number
          reference_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "salary_records_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_records_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_records_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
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
      supplier_invoices: {
        Row: {
          balance_due: number | null
          business_id: string
          cgst_amount: number
          created_at: string
          created_by: string | null
          due_date: string | null
          goods_receipt_id: string | null
          id: string
          idempotency_key: string | null
          igst_amount: number
          internal_bill_number: string
          invoice_date: string
          itc_eligibility: string
          itc_reason: string
          journal_entry_id: string | null
          location_id: string
          notes: string
          paid_amount: number
          payment_status: string
          purchase_order_id: string | null
          sgst_amount: number
          subtotal: number
          supplier_gstin: string
          supplier_id: string
          supplier_invoice_number: string
          supplier_state_code: string
          tax_amount: number
          taxable_amount: number
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance_due?: never
          business_id: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          goods_receipt_id?: string | null
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          internal_bill_number: string
          invoice_date?: string
          itc_eligibility?: string
          itc_reason?: string
          journal_entry_id?: string | null
          location_id: string
          notes?: string
          paid_amount?: number
          payment_status?: string
          purchase_order_id?: string | null
          sgst_amount?: number
          subtotal?: number
          supplier_gstin?: string
          supplier_id: string
          supplier_invoice_number: string
          supplier_state_code?: string
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          balance_due?: never
          business_id?: string
          cgst_amount?: number
          created_at?: string
          created_by?: string | null
          due_date?: string | null
          goods_receipt_id?: string | null
          id?: string
          idempotency_key?: string | null
          igst_amount?: number
          internal_bill_number?: string
          invoice_date?: string
          itc_eligibility?: string
          itc_reason?: string
          journal_entry_id?: string | null
          location_id?: string
          notes?: string
          paid_amount?: number
          payment_status?: string
          purchase_order_id?: string | null
          sgst_amount?: number
          subtotal?: number
          supplier_gstin?: string
          supplier_id?: string
          supplier_invoice_number?: string
          supplier_state_code?: string
          tax_amount?: number
          taxable_amount?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "supplier_invoices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_goods_receipt_id_fkey"
            columns: ["goods_receipt_id"]
            isOneToOne: false
            referencedRelation: "goods_receipts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_purchase_order_id_fkey"
            columns: ["purchase_order_id"]
            isOneToOne: false
            referencedRelation: "purchase_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_invoices_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      supplier_payments: {
        Row: {
          amount: number
          bank_account_id: string | null
          business_id: string
          created_at: string
          created_by: string | null
          id: string
          idempotency_key: string | null
          journal_entry_id: string | null
          notes: string
          payment_date: string
          payment_method: string
          payment_number: string
          reference_number: string
          supplier_id: string
          supplier_invoice_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          bank_account_id?: string | null
          business_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          idempotency_key?: string | null
          journal_entry_id?: string | null
          notes?: string
          payment_date?: string
          payment_method: string
          payment_number: string
          reference_number?: string
          supplier_id: string
          supplier_invoice_id?: string | null
        }
        Update: {
          amount?: number
          bank_account_id?: string | null
          business_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          idempotency_key?: string | null
          journal_entry_id?: string | null
          notes?: string
          payment_date?: string
          payment_method?: string
          payment_number?: string
          reference_number?: string
          supplier_id?: string
          supplier_invoice_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "supplier_payments_bank_account_id_fkey"
            columns: ["bank_account_id"]
            isOneToOne: false
            referencedRelation: "bank_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "supplier_payments_supplier_invoice_id_fkey"
            columns: ["supplier_invoice_id"]
            isOneToOne: false
            referencedRelation: "supplier_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string
          bank_account_number: string
          bank_ifsc: string
          bank_name: string
          business_id: string
          city: string
          contact_person: string
          created_at: string
          email: string
          gstin: string
          id: string
          is_active: boolean
          name: string
          notes: string
          pan: string
          payment_terms_days: number
          phone: string
          product_categories: string[]
          state: string
          state_code: string
          supplier_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          bank_account_number?: string
          bank_ifsc?: string
          bank_name?: string
          business_id: string
          city?: string
          contact_person?: string
          created_at?: string
          email?: string
          gstin?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string
          pan?: string
          payment_terms_days?: number
          phone?: string
          product_categories?: string[]
          state?: string
          state_code?: string
          supplier_code: string
          updated_at?: string
        }
        Update: {
          address?: string
          bank_account_number?: string
          bank_ifsc?: string
          bank_name?: string
          business_id?: string
          city?: string
          contact_person?: string
          created_at?: string
          email?: string
          gstin?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string
          pan?: string
          payment_terms_days?: number
          phone?: string
          product_categories?: string[]
          state?: string
          state_code?: string
          supplier_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_rates: {
        Row: {
          business_id: string
          created_at: string
          effective_from: string
          effective_to: string | null
          hsn_sac_code: string
          id: string
          is_active: boolean
          is_default: boolean
          name: string
          notes: string
          rate_percent: number
          supply_category: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          hsn_sac_code?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name: string
          notes?: string
          rate_percent: number
          supply_category?: string
          updated_at?: string
        }
        Update: {
          business_id?: string
          created_at?: string
          effective_from?: string
          effective_to?: string | null
          hsn_sac_code?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          name?: string
          notes?: string
          rate_percent?: number
          supply_category?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_rates_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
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
      rpc_post_asset_depreciation: { Args: { p_payload: Json }; Returns: Json }
      rpc_post_journal_entry: { Args: { p_payload: Json }; Returns: Json }
      rpc_post_stock_movement: { Args: { p_payload: Json }; Returns: Json }
      rpc_process_order_refund: { Args: { p_payload: Json }; Returns: Json }
      rpc_receive_purchase_goods: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_expense: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_order_payment: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_supplier_invoice: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_supplier_payment: { Args: { p_payload: Json }; Returns: Json }
      rpc_record_wastage: { Args: { p_payload: Json }; Returns: Json }
      rpc_redeem_coupon: { Args: { p_payload: Json }; Returns: Json }
      rpc_reverse_journal_entry: { Args: { p_payload: Json }; Returns: Json }
      rpc_settle_event: { Args: { p_payload: Json }; Returns: Json }
      rpc_transfer_event_stock: { Args: { p_payload: Json }; Returns: Json }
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
