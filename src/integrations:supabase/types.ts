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
      admin_devices: {
        Row: {
          created_at: string
          device_id: string
          device_name: string | null
          id: string
          is_active: boolean
          last_login_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          device_id: string
          device_name?: string | null
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          device_id?: string
          device_name?: string | null
          id?: string
          is_active?: boolean
          last_login_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_generations: {
        Row: {
          created_at: string
          credits_used: number
          id: string
          parameters: Json
          prompt: string
          result_data: Json | null
          result_url: string | null
          status: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          credits_used?: number
          id?: string
          parameters?: Json
          prompt: string
          result_data?: Json | null
          result_url?: string | null
          status?: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          credits_used?: number
          id?: string
          parameters?: Json
          prompt?: string
          result_data?: Json | null
          result_url?: string | null
          status?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      bloom_invites: {
        Row: {
          connection_name: string | null
          created_at: string
          expires_at: string
          id: string
          invite_code: string
          recipient_email: string | null
          sender_id: string
          status: string
        }
        Insert: {
          connection_name?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invite_code?: string
          recipient_email?: string | null
          sender_id: string
          status?: string
        }
        Update: {
          connection_name?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          invite_code?: string
          recipient_email?: string | null
          sender_id?: string
          status?: string
        }
        Relationships: []
      }
      collaboration_matches: {
        Row: {
          ai_reason: string | null
          created_at: string
          id: string
          match_score: number
          status: string
          user_a_id: string
          user_b_id: string
        }
        Insert: {
          ai_reason?: string | null
          created_at?: string
          id?: string
          match_score?: number
          status?: string
          user_a_id: string
          user_b_id: string
        }
        Update: {
          ai_reason?: string | null
          created_at?: string
          id?: string
          match_score?: number
          status?: string
          user_a_id?: string
          user_b_id?: string
        }
        Relationships: []
      }
      collaboration_profiles: {
        Row: {
          availability: string
          bio: string | null
          created_at: string
          genres: string[]
          id: string
          instruments: string[]
          looking_for: string[]
          match_score: number | null
          portfolio_urls: string[]
          skills: string[]
          updated_at: string
          user_id: string
        }
        Insert: {
          availability?: string
          bio?: string | null
          created_at?: string
          genres?: string[]
          id?: string
          instruments?: string[]
          looking_for?: string[]
          match_score?: number | null
          portfolio_urls?: string[]
          skills?: string[]
          updated_at?: string
          user_id: string
        }
        Update: {
          availability?: string
          bio?: string | null
          created_at?: string
          genres?: string[]
          id?: string
          instruments?: string[]
          looking_for?: string[]
          match_score?: number | null
          portfolio_urls?: string[]
          skills?: string[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      creator_demos: {
        Row: {
          created_at: string
          creator_id: string
          demo_url: string | null
          description: string | null
          genre: string | null
          id: string
          status: string | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          vote_count: number | null
          weighted_score: number | null
        }
        Insert: {
          created_at?: string
          creator_id: string
          demo_url?: string | null
          description?: string | null
          genre?: string | null
          id?: string
          status?: string | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          vote_count?: number | null
          weighted_score?: number | null
        }
        Update: {
          created_at?: string
          creator_id?: string
          demo_url?: string | null
          description?: string | null
          genre?: string | null
          id?: string
          status?: string | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          vote_count?: number | null
          weighted_score?: number | null
        }
        Relationships: []
      }
      crowd_pulses: {
        Row: {
          created_at: string
          event_id: string
          id: string
          intensity: number
          pulse_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          intensity?: number
          pulse_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          intensity?: number
          pulse_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "crowd_pulses_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "live_events"
            referencedColumns: ["id"]
          },
        ]
      }
      event_votes: {
        Row: {
          created_at: string
          demo_id: string | null
          event_id: string
          id: string
          intensity: number
          user_id: string
          vote_type: string
        }
        Insert: {
          created_at?: string
          demo_id?: string | null
          event_id: string
          id?: string
          intensity?: number
          user_id: string
          vote_type?: string
        }
        Update: {
          created_at?: string
          demo_id?: string | null
          event_id?: string
          id?: string
          intensity?: number
          user_id?: string
          vote_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_votes_demo_id_fkey"
            columns: ["demo_id"]
            isOneToOne: false
            referencedRelation: "creator_demos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_votes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "live_events"
            referencedColumns: ["id"]
          },
        ]
      }
      live_events: {
        Row: {
          broadcast_url: string | null
          created_at: string
          creator_id: string
          crowd_pulse_enabled: boolean
          description: string | null
          ended_at: string | null
          id: string
          scheduled_at: string | null
          started_at: string | null
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          broadcast_url?: string | null
          created_at?: string
          creator_id: string
          crowd_pulse_enabled?: boolean
          description?: string | null
          ended_at?: string | null
          id?: string
          scheduled_at?: string | null
          started_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          broadcast_url?: string | null
          created_at?: string
          creator_id?: string
          crowd_pulse_enabled?: boolean
          description?: string | null
          ended_at?: string | null
          id?: string
          scheduled_at?: string | null
          started_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string
          id: string
          payment_intent_id: string | null
          product_id: string
          quantity: number
          shipping_address: Json | null
          status: string
          total_cents: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          payment_intent_id?: string | null
          product_id: string
          quantity?: number
          shipping_address?: Json | null
          status?: string
          total_cents: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          payment_intent_id?: string | null
          product_id?: string
          quantity?: number
          shipping_address?: Json | null
          status?: string
          total_cents?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "wearable_products"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          country: string | null
          created_at: string
          discipline: string | null
          display_name: string | null
          id: string
          is_creator: boolean | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          discipline?: string | null
          display_name?: string | null
          id?: string
          is_creator?: boolean | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          country?: string | null
          created_at?: string
          discipline?: string | null
          display_name?: string | null
          id?: string
          is_creator?: boolean | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      pulse_connections: {
        Row: {
          connection_name: string | null
          created_at: string
          id: string
          is_active: boolean
          receiver_id: string
          sender_id: string
          updated_at: string
        }
        Insert: {
          connection_name?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          receiver_id: string
          sender_id: string
          updated_at?: string
        }
        Update: {
          connection_name?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          receiver_id?: string
          sender_id?: string
          updated_at?: string
        }
        Relationships: []
      }
      pulses: {
        Row: {
          connection_id: string
          created_at: string
          id: string
          intensity: number
          is_read: boolean
          message: string | null
          pulse_type: string
          sender_id: string
        }
        Insert: {
          connection_id: string
          created_at?: string
          id?: string
          intensity?: number
          is_read?: boolean
          message?: string | null
          pulse_type?: string
          sender_id: string
        }
        Update: {
          connection_id?: string
          created_at?: string
          id?: string
          intensity?: number
          is_read?: boolean
          message?: string | null
          pulse_type?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulses_connection_id_fkey"
            columns: ["connection_id"]
            isOneToOne: false
            referencedRelation: "pulse_connections"
            referencedColumns: ["id"]
          },
        ]
      }
      user_engagement: {
        Row: {
          comments_made: number | null
          created_at: string
          demos_watched: number | null
          engagement_score: number | null
          id: string
          shares_made: number | null
          time_spent_seconds: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          comments_made?: number | null
          created_at?: string
          demos_watched?: number | null
          engagement_score?: number | null
          id?: string
          shares_made?: number | null
          time_spent_seconds?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          comments_made?: number | null
          created_at?: string
          demos_watched?: number | null
          engagement_score?: number | null
          id?: string
          shares_made?: number | null
          time_spent_seconds?: number | null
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
      vote_rate_limits: {
        Row: {
          created_at: string
          day_reset_at: string | null
          flag_reason: string | null
          hour_reset_at: string | null
          id: string
          is_flagged: boolean | null
          last_vote_at: string | null
          user_id: string
          votes_this_hour: number | null
          votes_today: number | null
        }
        Insert: {
          created_at?: string
          day_reset_at?: string | null
          flag_reason?: string | null
          hour_reset_at?: string | null
          id?: string
          is_flagged?: boolean | null
          last_vote_at?: string | null
          user_id: string
          votes_this_hour?: number | null
          votes_today?: number | null
        }
        Update: {
          created_at?: string
          day_reset_at?: string | null
          flag_reason?: string | null
          hour_reset_at?: string | null
          id?: string
          is_flagged?: boolean | null
          last_vote_at?: string | null
          user_id?: string
          votes_this_hour?: number | null
          votes_today?: number | null
        }
        Relationships: []
      }
      votes: {
        Row: {
          created_at: string
          demo_id: string
          device_fingerprint: string | null
          id: string
          ip_hash: string | null
          user_id: string
          vote_type: string | null
          weight: number | null
        }
        Insert: {
          created_at?: string
          demo_id: string
          device_fingerprint?: string | null
          id?: string
          ip_hash?: string | null
          user_id: string
          vote_type?: string | null
          weight?: number | null
        }
        Update: {
          created_at?: string
          demo_id?: string
          device_fingerprint?: string | null
          id?: string
          ip_hash?: string | null
          user_id?: string
          vote_type?: string | null
          weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "votes_demo_id_fkey"
            columns: ["demo_id"]
            isOneToOne: false
            referencedRelation: "creator_demos"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_transactions: {
        Row: {
          amount_cents: number
          created_at: string
          crypto_amount: number | null
          crypto_type: string | null
          currency: string
          description: string | null
          id: string
          reference_id: string | null
          status: string
          type: string
          wallet_id: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          crypto_amount?: number | null
          crypto_type?: string | null
          currency?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          status?: string
          type: string
          wallet_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          crypto_amount?: number | null
          crypto_type?: string | null
          currency?: string
          description?: string | null
          id?: string
          reference_id?: string | null
          status?: string
          type?: string
          wallet_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_transactions_wallet_id_fkey"
            columns: ["wallet_id"]
            isOneToOne: false
            referencedRelation: "wallets"
            referencedColumns: ["id"]
          },
        ]
      }
      wallets: {
        Row: {
          balance_cents: number
          created_at: string
          crypto_balance: Json
          currency: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          balance_cents?: number
          created_at?: string
          crypto_balance?: Json
          currency?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          balance_cents?: number
          created_at?: string
          crypto_balance?: Json
          currency?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wearable_products: {
        Row: {
          created_at: string
          description: string | null
          features: Json
          id: string
          image_url: string | null
          is_available: boolean
          name: string
          price_cents: number
          stock_count: number
          tier: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          image_url?: string | null
          is_available?: boolean
          name: string
          price_cents: number
          stock_count?: number
          tier: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          features?: Json
          id?: string
          image_url?: string | null
          is_available?: boolean
          name?: string
          price_cents?: number
          stock_count?: number
          tier?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_vote_weight: { Args: { _user_id: string }; Returns: number }
      check_vote_rate_limit: { Args: { _user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user" | "creator" | "fan"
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
      app_role: ["admin", "moderator", "user", "creator", "fan"],
    },
  },
} as const
