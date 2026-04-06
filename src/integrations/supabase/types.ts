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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      announcement_reads: {
        Row: {
          announcement_id: string
          id: string
          read_at: string
          user_id: string
        }
        Insert: {
          announcement_id: string
          id?: string
          read_at?: string
          user_id: string
        }
        Update: {
          announcement_id?: string
          id?: string
          read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcement_reads_announcement_id_fkey"
            columns: ["announcement_id"]
            isOneToOne: false
            referencedRelation: "announcements"
            referencedColumns: ["id"]
          },
        ]
      }
      announcements: {
        Row: {
          created_at: string
          id: string
          message: string
          status: string
          title: string
          type: string
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string
          status?: string
          title: string
          type?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          status?: string
          title?: string
          type?: string
        }
        Relationships: []
      }
      bkash_payment_sessions: {
        Row: {
          amount: number
          created_at: string
          id: string
          invoice_id: string
          payment_id: string
          status: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          id?: string
          invoice_id: string
          payment_id: string
          status?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id?: string
          payment_id?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bkash_payment_sessions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_departments: {
        Row: {
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          id?: string
          name?: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          chat_id: string
          created_at: string
          id: string
          is_read: boolean
          message: string
          sender: string
        }
        Insert: {
          chat_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          sender?: string
        }
        Update: {
          chat_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          sender?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "chats"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_quick_replies: {
        Row: {
          id: string
          message: string
          shortcode: string
        }
        Insert: {
          id?: string
          message?: string
          shortcode?: string
        }
        Update: {
          id?: string
          message?: string
          shortcode?: string
        }
        Relationships: []
      }
      chat_settings: {
        Row: {
          auto_close_minutes: number
          auto_reply: string
          browser_notifications: boolean
          button_position: string
          button_text: string
          chat_enabled: boolean
          departments_enabled: boolean
          id: string
          message_retention_days: number
          offline_message: string
          prechat_enabled: boolean
          prechat_fields: Json
          sound_notifications: boolean
          theme_color: string
          welcome_message: string
        }
        Insert: {
          auto_close_minutes?: number
          auto_reply?: string
          browser_notifications?: boolean
          button_position?: string
          button_text?: string
          chat_enabled?: boolean
          departments_enabled?: boolean
          id?: string
          message_retention_days?: number
          offline_message?: string
          prechat_enabled?: boolean
          prechat_fields?: Json
          sound_notifications?: boolean
          theme_color?: string
          welcome_message?: string
        }
        Update: {
          auto_close_minutes?: number
          auto_reply?: string
          browser_notifications?: boolean
          button_position?: string
          button_text?: string
          chat_enabled?: boolean
          departments_enabled?: boolean
          id?: string
          message_retention_days?: number
          offline_message?: string
          prechat_enabled?: boolean
          prechat_fields?: Json
          sound_notifications?: boolean
          theme_color?: string
          welcome_message?: string
        }
        Relationships: []
      }
      chats: {
        Row: {
          created_at: string
          department_id: string | null
          guest_email: string
          guest_name: string
          guest_phone: string
          id: string
          service_type: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          department_id?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string
          id?: string
          service_type?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          department_id?: string | null
          guest_email?: string
          guest_name?: string
          guest_phone?: string
          id?: string
          service_type?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chats_department_id_fkey"
            columns: ["department_id"]
            isOneToOne: false
            referencedRelation: "chat_departments"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean
          message: string
          name: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean
          message: string
          name: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean
          message?: string
          name?: string
        }
        Relationships: []
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          expense_date: string
          id: string
          notes: string | null
          title: string
        }
        Insert: {
          amount?: number
          category?: string
          created_at?: string
          expense_date?: string
          id?: string
          notes?: string | null
          title: string
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          expense_date?: string
          id?: string
          notes?: string | null
          title?: string
        }
        Relationships: []
      }
      invoice_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          invoice_id: string
          payment_method: string
          payment_number: string | null
          screenshot_url: string | null
          status: Database["public"]["Enums"]["payment_submission_status"]
          submitted_data: Json
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id: string
          payment_method?: string
          payment_number?: string | null
          screenshot_url?: string | null
          status?: Database["public"]["Enums"]["payment_submission_status"]
          submitted_data?: Json
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id?: string
          payment_method?: string
          payment_number?: string | null
          screenshot_url?: string | null
          status?: Database["public"]["Enums"]["payment_submission_status"]
          submitted_data?: Json
        }
        Relationships: [
          {
            foreignKeyName: "invoice_payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          client_id: string
          created_at: string
          first_payment_amount: number
          id: string
          paid_amount: number
          payment_token: string
          payment_type: Database["public"]["Enums"]["payment_type"]
          project_id: string
          status: Database["public"]["Enums"]["invoice_status"]
          total_amount: number
        }
        Insert: {
          client_id: string
          created_at?: string
          first_payment_amount?: number
          id?: string
          paid_amount?: number
          payment_token?: string
          payment_type?: Database["public"]["Enums"]["payment_type"]
          project_id: string
          status?: Database["public"]["Enums"]["invoice_status"]
          total_amount?: number
        }
        Update: {
          client_id?: string
          created_at?: string
          first_payment_amount?: number
          id?: string
          paid_amount?: number
          payment_token?: string
          payment_type?: Database["public"]["Enums"]["payment_type"]
          project_id?: string
          status?: Database["public"]["Enums"]["invoice_status"]
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          chat_id: string | null
          created_at: string
          email: string
          id: string
          name: string
          phone: string
          source: string
        }
        Insert: {
          chat_id?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string
          source?: string
        }
        Update: {
          chat_id?: string | null
          created_at?: string
          email?: string
          id?: string
          name?: string
          phone?: string
          source?: string
        }
        Relationships: []
      }
      merchant_config: {
        Row: {
          app_key: string
          app_secret: string
          base_url: string
          created_at: string
          id: string
          is_enabled: boolean
          is_live: boolean
          password: string
          provider: string
          username: string
        }
        Insert: {
          app_key?: string
          app_secret?: string
          base_url?: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          is_live?: boolean
          password?: string
          provider: string
          username?: string
        }
        Update: {
          app_key?: string
          app_secret?: string
          base_url?: string
          created_at?: string
          id?: string
          is_enabled?: boolean
          is_live?: boolean
          password?: string
          provider?: string
          username?: string
        }
        Relationships: []
      }
      payment_methods: {
        Row: {
          account_number: string
          account_type: string
          bank_details: Json
          category: string
          created_at: string
          custom_fields: Json
          id: string
          instructions: string | null
          is_active: boolean
          logo_url: string
          method_type: string
          name: string
        }
        Insert: {
          account_number?: string
          account_type?: string
          bank_details?: Json
          category?: string
          created_at?: string
          custom_fields?: Json
          id?: string
          instructions?: string | null
          is_active?: boolean
          logo_url?: string
          method_type?: string
          name: string
        }
        Update: {
          account_number?: string
          account_type?: string
          bank_details?: Json
          category?: string
          created_at?: string
          custom_fields?: Json
          id?: string
          instructions?: string | null
          is_active?: boolean
          logo_url?: string
          method_type?: string
          name?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          company: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          phone: string | null
        }
        Insert: {
          company?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id: string
          phone?: string | null
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          phone?: string | null
        }
        Relationships: []
      }
      project_credentials: {
        Row: {
          created_at: string
          created_by: string
          created_by_role: string
          email: string
          id: string
          notes: string
          password_encrypted: string
          project_id: string
          tags: string[]
          title: string
          updated_at: string
          url: string
          username: string
          visibility: string
        }
        Insert: {
          created_at?: string
          created_by: string
          created_by_role?: string
          email?: string
          id?: string
          notes?: string
          password_encrypted?: string
          project_id: string
          tags?: string[]
          title: string
          updated_at?: string
          url?: string
          username?: string
          visibility?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          created_by_role?: string
          email?: string
          id?: string
          notes?: string
          password_encrypted?: string
          project_id?: string
          tags?: string[]
          title?: string
          updated_at?: string
          url?: string
          username?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_credentials_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          budget: number
          cancel_reason: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          client_id: string
          created_at: string
          description: string | null
          first_payment_amount: number
          id: string
          last_update_note: string | null
          payment_type: Database["public"]["Enums"]["payment_type"]
          progress: number
          status: Database["public"]["Enums"]["project_status"]
          title: string
          tracking_id: string | null
          updated_at: string
        }
        Insert: {
          budget?: number
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          client_id: string
          created_at?: string
          description?: string | null
          first_payment_amount?: number
          id?: string
          last_update_note?: string | null
          payment_type?: Database["public"]["Enums"]["payment_type"]
          progress?: number
          status?: Database["public"]["Enums"]["project_status"]
          title: string
          tracking_id?: string | null
          updated_at?: string
        }
        Update: {
          budget?: number
          cancel_reason?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          client_id?: string
          created_at?: string
          description?: string | null
          first_payment_amount?: number
          id?: string
          last_update_note?: string | null
          payment_type?: Database["public"]["Enums"]["payment_type"]
          progress?: number
          status?: Database["public"]["Enums"]["project_status"]
          title?: string
          tracking_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "projects_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      refunds: {
        Row: {
          amount: number
          created_at: string
          id: string
          invoice_id: string
          project_id: string
          reason: string | null
          refund_type: string
          refunded_by: string | null
        }
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id: string
          project_id: string
          reason?: string | null
          refund_type?: string
          refunded_by?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          invoice_id?: string
          project_id?: string
          reason?: string | null
          refund_type?: string
          refunded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          client_id: string
          created_at: string
          id: string
          message: string
          project_id: string
          rating: number
          status: string
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          message?: string
          project_id: string
          rating?: number
          status?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          message?: string
          project_id?: string
          rating?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      site_content: {
        Row: {
          content: Json
          id: string
          section: string
          updated_at: string
        }
        Insert: {
          content?: Json
          id?: string
          section: string
          updated_at?: string
        }
        Update: {
          content?: Json
          id?: string
          section?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_footer_links: {
        Row: {
          id: string
          label: string
          sort_order: number
          url: string
        }
        Insert: {
          id?: string
          label: string
          sort_order?: number
          url?: string
        }
        Update: {
          id?: string
          label?: string
          sort_order?: number
          url?: string
        }
        Relationships: []
      }
      site_portfolio: {
        Row: {
          category: string
          id: string
          image_url: string
          project_link: string
          sort_order: number
          title: string
        }
        Insert: {
          category?: string
          id?: string
          image_url?: string
          project_link?: string
          sort_order?: number
          title: string
        }
        Update: {
          category?: string
          id?: string
          image_url?: string
          project_link?: string
          sort_order?: number
          title?: string
        }
        Relationships: []
      }
      site_tech_stack: {
        Row: {
          icon_url: string
          id: string
          name: string
          sort_order: number
        }
        Insert: {
          icon_url?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          icon_url?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      site_testimonials: {
        Row: {
          avatar_url: string
          client_name: string
          feedback: string
          id: string
          rating: number
          role: string
          sort_order: number
        }
        Insert: {
          avatar_url?: string
          client_name: string
          feedback?: string
          id?: string
          rating?: number
          role?: string
          sort_order?: number
        }
        Update: {
          avatar_url?: string
          client_name?: string
          feedback?: string
          id?: string
          rating?: number
          role?: string
          sort_order?: number
        }
        Relationships: []
      }
      site_visits: {
        Row: {
          browser: string
          country: string
          created_at: string
          device: string
          id: string
          ip_address: string
          page_path: string
          referrer: string
          session_id: string
          source: string
        }
        Insert: {
          browser?: string
          country?: string
          created_at?: string
          device?: string
          id?: string
          ip_address?: string
          page_path?: string
          referrer?: string
          session_id?: string
          source?: string
        }
        Update: {
          browser?: string
          country?: string
          created_at?: string
          device?: string
          id?: string
          ip_address?: string
          page_path?: string
          referrer?: string
          session_id?: string
          source?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "client"
      invoice_status:
        | "unpaid"
        | "partial"
        | "paid"
        | "refunded"
        | "partial_refund"
      payment_submission_status: "pending" | "verified" | "rejected"
      payment_type: "full" | "partial"
      project_status:
        | "pending"
        | "in_progress"
        | "completed"
        | "cancelled"
        | "refunded"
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
      app_role: ["admin", "client"],
      invoice_status: [
        "unpaid",
        "partial",
        "paid",
        "refunded",
        "partial_refund",
      ],
      payment_submission_status: ["pending", "verified", "rejected"],
      payment_type: ["full", "partial"],
      project_status: [
        "pending",
        "in_progress",
        "completed",
        "cancelled",
        "refunded",
      ],
    },
  },
} as const
