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
      clients: {
        Row: {
          address: string
          archived_at: string | null
          city: string
          company: string
          company_id: string
          country: string
          created_at: string
          email: string
          id: string
          name: string
          notes: string
          phone: string
          tax_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          archived_at?: string | null
          city?: string
          company?: string
          company_id: string
          country?: string
          created_at?: string
          email?: string
          id?: string
          name: string
          notes?: string
          phone?: string
          tax_id?: string
          updated_at?: string
        }
        Update: {
          address?: string
          archived_at?: string | null
          city?: string
          company?: string
          company_id?: string
          country?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          notes?: string
          phone?: string
          tax_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clients_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string
          city: string
          country: string
          created_at: string
          currency: string
          default_notes: string
          email: string
          id: string
          invoice_prefix: string
          logo_path: string | null
          name: string
          owner_name: string
          payment_info: NonNullable<Json>
          payment_terms_days: number
          phone: string
          rccm: string
          tax_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          city?: string
          country?: string
          created_at?: string
          currency?: string
          default_notes?: string
          email?: string
          id?: string
          invoice_prefix?: string
          logo_path?: string | null
          name: string
          owner_name?: string
          payment_info?: NonNullable<Json>
          payment_terms_days?: number
          phone?: string
          rccm?: string
          tax_id?: string
          updated_at?: string
        }
        Update: {
          address?: string
          city?: string
          country?: string
          created_at?: string
          currency?: string
          default_notes?: string
          email?: string
          id?: string
          invoice_prefix?: string
          logo_path?: string | null
          name?: string
          owner_name?: string
          payment_info?: NonNullable<Json>
          payment_terms_days?: number
          phone?: string
          rccm?: string
          tax_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      company_members: {
        Row: {
          company_id: string
          created_at: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_members_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_counters: {
        Row: {
          company_id: string
          last_number: number
          year: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          last_number?: number
          year: number
        }
        Update: {
          company_id?: string
          last_number?: number
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_counters_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          company_id: string
          description: string
          id: string
          invoice_id: string
          line_total: number
          position: number
          quantity: number
          unit: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          company_id: string
          description: string
          id?: string
          invoice_id: string
          line_total?: number
          position?: number
          quantity?: number
          unit?: string
          unit_price?: number
        }
        Update: {
          company_id?: string
          description?: string
          id?: string
          invoice_id?: string
          line_total?: number
          position?: number
          quantity?: number
          unit?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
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
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices_view"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_paid: number
          cancelled_at: string | null
          client_id: string
          client_snapshot: Json | null
          company_id: string
          company_snapshot: Json | null
          created_at: string
          created_by: string | null
          currency: string
          discount: number
          due_date: string
          id: string
          issue_date: string
          notes: string
          number: string | null
          paid_at: string | null
          public_token: string
          sent_at: string | null
          status: Database["public"]["Enums"]["invoice_status"]
          subject: string
          subtotal: number
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number
          cancelled_at?: string | null
          client_id: string
          client_snapshot?: Json | null
          company_id: string
          company_snapshot?: Json | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount?: number
          due_date: string
          id?: string
          issue_date?: string
          notes?: string
          number?: string | null
          paid_at?: string | null
          public_token?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subject?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Update: {
          amount_paid?: number
          cancelled_at?: string | null
          client_id?: string
          client_snapshot?: Json | null
          company_id?: string
          company_snapshot?: Json | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount?: number
          due_date?: string
          id?: string
          issue_date?: string
          notes?: string
          number?: string | null
          paid_at?: string | null
          public_token?: string
          sent_at?: string | null
          status?: Database["public"]["Enums"]["invoice_status"]
          subject?: string
          subtotal?: number
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          invoice_id: string
          method: Database["public"]["Enums"]["payment_method"]
          note: string
          paid_on: string
          reference: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id: string
          method?: Database["public"]["Enums"]["payment_method"]
          note?: string
          paid_on?: string
          reference?: string
        }
        Update: {
          amount?: number
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id?: string
          method?: Database["public"]["Enums"]["payment_method"]
          note?: string
          paid_on?: string
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices_view"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          company_id: string
          created_at: string
          description: string
          id: string
          name: string
          unit: string
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id: string
          created_at?: string
          description?: string
          id?: string
          name: string
          unit?: string
          unit_price?: number
          updated_at?: string
        }
        Update: {
          company_id?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          unit?: string
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "products_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          notify_overdue: boolean
          notify_payments: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id: string
          notify_overdue?: boolean
          notify_payments?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          notify_overdue?: boolean
          notify_payments?: boolean
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      invoices_view: {
        Row: {
          amount_paid: number | null
          balance_due: number | null
          cancelled_at: string | null
          client_id: string | null
          client_snapshot: Json | null
          company_id: string | null
          company_snapshot: Json | null
          created_at: string | null
          created_by: string | null
          currency: string | null
          discount: number | null
          due_date: string | null
          effective_status: string | null
          id: string | null
          issue_date: string | null
          notes: string | null
          number: string | null
          paid_at: string | null
          public_token: string | null
          sent_at: string | null
          status: Database["public"]["Enums"]["invoice_status"] | null
          subject: string | null
          subtotal: number | null
          total: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount_paid?: number | null
          balance_due?: never
          cancelled_at?: string | null
          client_id?: string | null
          client_snapshot?: Json | null
          company_id?: string | null
          company_snapshot?: Json | null
          created_at?: string | null
          created_by?: string | null
          currency?: string | null
          discount?: number | null
          due_date?: string | null
          effective_status?: never
          id?: string | null
          issue_date?: string | null
          notes?: string | null
          number?: string | null
          paid_at?: string | null
          public_token?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["invoice_status"] | null
          subject?: string | null
          subtotal?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Update: {
          amount_paid?: number | null
          balance_due?: never
          cancelled_at?: string | null
          client_id?: string | null
          client_snapshot?: Json | null
          company_id?: string | null
          company_snapshot?: Json | null
          created_at?: string | null
          created_by?: string | null
          currency?: string | null
          discount?: number | null
          due_date?: string | null
          effective_status?: never
          id?: string | null
          issue_date?: string | null
          notes?: string | null
          number?: string | null
          paid_at?: string | null
          public_token?: string | null
          sent_at?: string | null
          status?: Database["public"]["Enums"]["invoice_status"] | null
          subject?: string | null
          subtotal?: number | null
          total?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      create_company_with_owner: {
        Args: {
          p_address?: string
          p_city?: string
          p_country?: string
          p_email?: string
          p_name: string
          p_owner_name?: string
          p_phone?: string
          p_rccm?: string
          p_tax_id?: string
        }
        Returns: string
      }
      get_public_invoice: { Args: { p_token: string }; Returns: Json }
      save_invoice: { Args: { p_payload: Json }; Returns: string }
    }
    Enums: {
      invoice_status: "draft" | "sent" | "paid" | "cancelled"
      member_role: "owner" | "admin" | "member"
      payment_method:
        | "cash"
        | "bank_transfer"
        | "wave"
        | "orange_money"
        | "mtn_momo"
        | "moov_money"
        | "cheque"
        | "other"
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
      invoice_status: ["draft", "sent", "paid", "cancelled"],
      member_role: ["owner", "admin", "member"],
      payment_method: [
        "cash",
        "bank_transfer",
        "wave",
        "orange_money",
        "mtn_momo",
        "moov_money",
        "cheque",
        "other",
      ],
    },
  },
} as const
