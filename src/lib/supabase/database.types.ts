export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          operationName?: string
          query?: string
          variables?: Json
          extensions?: Json
        }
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
  public: {
    Tables: {
      health_events: {
        Row: {
          created_at: string
          end_date: string | null
          id: string
          note: string | null
          start_date: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          end_date?: string | null
          id?: string
          note?: string | null
          start_date: string
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          end_date?: string | null
          id?: string
          note?: string | null
          start_date?: string
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "health_events_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      planned_workouts: {
        Row: {
          created_at: string
          day: string
          id: string
          ride_id: string | null
          source: string
          user_id: string
          workout_id: string
        }
        Insert: {
          created_at?: string
          day: string
          id?: string
          ride_id?: string | null
          source: string
          user_id: string
          workout_id: string
        }
        Update: {
          created_at?: string
          day?: string
          id?: string
          ride_id?: string | null
          source?: string
          user_id?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "planned_workouts_ride_id_fkey"
            columns: ["ride_id"]
            isOneToOne: false
            referencedRelation: "rides"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planned_workouts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planned_workouts_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          ftp: number | null
          id: string
          lthr: number | null
          max_hr: number | null
          run_lthr: number | null
        }
        Insert: {
          ftp?: number | null
          id: string
          lthr?: number | null
          max_hr?: number | null
          run_lthr?: number | null
        }
        Update: {
          ftp?: number | null
          id?: string
          lthr?: number | null
          max_hr?: number | null
          run_lthr?: number | null
        }
        Relationships: []
      }
      rides: {
        Row: {
          avg_cadence: number | null
          avg_hr: number | null
          avg_power: number | null
          created_at: string
          description: string | null
          distance_m: number | null
          elevation_gain_m: number | null
          fastest_km_s: number | null
          fit_file_path: string
          ftp: number | null
          hr_tss: number | null
          id: string
          intensity_factor: number | null
          lthr: number | null
          lthr_estimated: boolean | null
          moving_time_s: number
          name: string | null
          normalized_power: number | null
          peak_hr: number | null
          peak_power: number | null
          peak_speed_mps: number | null
          route: Json | null
          sport: string
          started_at: string
          time_in_hr_zones: Json | null
          time_in_zones: Json | null
          total_time_s: number
          tss: number | null
          user_id: string
          utc_offset_min: number | null
        }
        Insert: {
          avg_cadence?: number | null
          avg_hr?: number | null
          avg_power?: number | null
          created_at?: string
          description?: string | null
          distance_m?: number | null
          elevation_gain_m?: number | null
          fastest_km_s?: number | null
          fit_file_path: string
          ftp?: number | null
          hr_tss?: number | null
          id?: string
          intensity_factor?: number | null
          lthr?: number | null
          lthr_estimated?: boolean | null
          moving_time_s: number
          name?: string | null
          normalized_power?: number | null
          peak_hr?: number | null
          peak_power?: number | null
          peak_speed_mps?: number | null
          route?: Json | null
          sport: string
          started_at: string
          time_in_hr_zones?: Json | null
          time_in_zones?: Json | null
          total_time_s: number
          tss?: number | null
          user_id: string
          utc_offset_min?: number | null
        }
        Update: {
          avg_cadence?: number | null
          avg_hr?: number | null
          avg_power?: number | null
          created_at?: string
          description?: string | null
          distance_m?: number | null
          elevation_gain_m?: number | null
          fastest_km_s?: number | null
          fit_file_path?: string
          ftp?: number | null
          hr_tss?: number | null
          id?: string
          intensity_factor?: number | null
          lthr?: number | null
          lthr_estimated?: boolean | null
          moving_time_s?: number
          name?: string | null
          normalized_power?: number | null
          peak_hr?: number | null
          peak_power?: number | null
          peak_speed_mps?: number | null
          route?: Json | null
          sport?: string
          started_at?: string
          time_in_hr_zones?: Json | null
          time_in_zones?: Json | null
          total_time_s?: number
          tss?: number | null
          user_id?: string
          utc_offset_min?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wahoo_connections: {
        Row: {
          access_token: string
          created_at: string
          expires_at: string
          id: string
          refresh_token: string
          user_id: string
          wahoo_user_id: number
        }
        Insert: {
          access_token: string
          created_at?: string
          expires_at: string
          id?: string
          refresh_token: string
          user_id: string
          wahoo_user_id: number
        }
        Update: {
          access_token?: string
          created_at?: string
          expires_at?: string
          id?: string
          refresh_token?: string
          user_id?: string
          wahoo_user_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "wahoo_connections_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          created_at: string
          focus: string
          id: string
          name: string
          steps: Json
          user_id: string | null
        }
        Insert: {
          created_at?: string
          focus: string
          id?: string
          name: string
          steps: Json
          user_id?: string | null
        }
        Update: {
          created_at?: string
          focus?: string
          id?: string
          name?: string
          steps?: Json
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "workouts_user_id_fkey"
            columns: ["user_id"]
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

type DefaultSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? (Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      Database[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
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
    | { schema: keyof Database },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof Database }
  ? Database[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const

