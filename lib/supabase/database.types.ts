export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      activities: {
        Row: {
          body_en: string | null;
          body_ta: string | null;
          cover_path: string | null;
          created_at: string;
          created_by: string | null;
          demo: boolean;
          happened_on: string;
          id: string;
          kind: string;
          photo_paths: string[];
          published: boolean;
          title_en: string | null;
          title_ta: string;
        };
        ComputedFields: never;
        Insert: {
          body_en?: string | null;
          body_ta?: string | null;
          cover_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          demo?: boolean;
          happened_on: string;
          id?: string;
          kind: string;
          photo_paths?: string[];
          published?: boolean;
          title_en?: string | null;
          title_ta: string;
        };
        Update: {
          body_en?: string | null;
          body_ta?: string | null;
          cover_path?: string | null;
          created_at?: string;
          created_by?: string | null;
          demo?: boolean;
          happened_on?: string;
          id?: string;
          kind?: string;
          photo_paths?: string[];
          published?: boolean;
          title_en?: string | null;
          title_ta?: string;
        };
        Relationships: [];
      };
      appointments: {
        Row: {
          created_at: string;
          full_name: string;
          id: string;
          phone: string;
          preferred_date: string | null;
          purpose: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name: string;
          id?: string;
          phone: string;
          preferred_date?: string | null;
          purpose: string;
          status?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string;
          preferred_date?: string | null;
          purpose?: string;
          status?: string;
        };
        Relationships: [];
      };
      areas: {
        Row: {
          active: boolean;
          id: number;
          lat: number | null;
          lng: number | null;
          name_en: string;
          name_ta: string;
          pincode: string | null;
          sort: number;
          verified: boolean;
          ward_no: string | null;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          id?: number;
          lat?: number | null;
          lng?: number | null;
          name_en: string;
          name_ta: string;
          pincode?: string | null;
          sort?: number;
          verified?: boolean;
          ward_no?: string | null;
        };
        Update: {
          active?: boolean;
          id?: number;
          lat?: number | null;
          lng?: number | null;
          name_en?: string;
          name_ta?: string;
          pincode?: string | null;
          sort?: number;
          verified?: boolean;
          ward_no?: string | null;
        };
        Relationships: [];
      };
      audit_log: {
        Row: {
          action: string;
          actor: string | null;
          after: Json | null;
          before: Json | null;
          created_at: string;
          entity: string;
          entity_id: string | null;
          id: number;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          actor?: string | null;
          after?: Json | null;
          before?: Json | null;
          created_at?: string;
          entity: string;
          entity_id?: string | null;
          id?: number;
        };
        Update: {
          action?: string;
          actor?: string | null;
          after?: Json | null;
          before?: Json | null;
          created_at?: string;
          entity?: string;
          entity_id?: string | null;
          id?: number;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          active: boolean;
          icon: string;
          id: number;
          name_en: string;
          name_ta: string;
          sla_hours: number;
          slug: string;
          sort: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          icon: string;
          id?: number;
          name_en: string;
          name_ta: string;
          sla_hours?: number;
          slug: string;
          sort?: number;
        };
        Update: {
          active?: boolean;
          icon?: string;
          id?: number;
          name_en?: string;
          name_ta?: string;
          sla_hours?: number;
          slug?: string;
          sort?: number;
        };
        Relationships: [];
      };
      civic_contacts: {
        Row: {
          active: boolean;
          id: number;
          name_en: string;
          name_ta: string;
          notes_en: string | null;
          notes_ta: string | null;
          phone: string;
          sort: number;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          id?: number;
          name_en: string;
          name_ta: string;
          notes_en?: string | null;
          notes_ta?: string | null;
          phone: string;
          sort?: number;
        };
        Update: {
          active?: boolean;
          id?: number;
          name_en?: string;
          name_ta?: string;
          notes_en?: string | null;
          notes_ta?: string | null;
          phone?: string;
          sort?: number;
        };
        Relationships: [];
      };
      data_requests: {
        Row: {
          created_at: string;
          details: string | null;
          id: string;
          phone: string;
          request_type: string;
          status: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          details?: string | null;
          id?: string;
          phone: string;
          request_type: string;
          status?: string;
        };
        Update: {
          created_at?: string;
          details?: string | null;
          id?: string;
          phone?: string;
          request_type?: string;
          status?: string;
        };
        Relationships: [];
      };
      grievance_updates: {
        Row: {
          created_at: string;
          created_by: string | null;
          grievance_id: string;
          id: number;
          is_public: boolean;
          note_en: string | null;
          note_ta: string | null;
          status: Database["public"]["Enums"]["grievance_status"] | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          created_by?: string | null;
          grievance_id: string;
          id?: number;
          is_public?: boolean;
          note_en?: string | null;
          note_ta?: string | null;
          status?: Database["public"]["Enums"]["grievance_status"] | null;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          grievance_id?: string;
          id?: number;
          is_public?: boolean;
          note_en?: string | null;
          note_ta?: string | null;
          status?: Database["public"]["Enums"]["grievance_status"] | null;
        };
        Relationships: [
          {
            foreignKeyName: "grievance_updates_grievance_id_fkey";
            columns: ["grievance_id"];
            isOneToOne: false;
            referencedRelation: "grievances";
            referencedColumns: ["id"];
          },
        ];
      };
      grievances: {
        Row: {
          anonymised_at: string | null;
          area_id: number;
          assigned_to: string | null;
          category_id: number;
          citizen_id: string;
          citizen_name: string | null;
          citizen_phone: string | null;
          closed_at: string | null;
          consent_at: string;
          created_at: string;
          demo: boolean;
          description: string;
          due_at: string | null;
          duplicate_of: string | null;
          feedback: string | null;
          id: string;
          landmark: string | null;
          lang: string;
          lat: number | null;
          lng: number | null;
          rating: number | null;
          reopened_count: number;
          resolved_at: string | null;
          status: Database["public"]["Enums"]["grievance_status"];
          street: string;
          ticket_no: string;
          title: string;
          updated_at: string;
          urgency: Database["public"]["Enums"]["urgency_level"];
          can_see_grievance: boolean | null;
        };
        ComputedFields: "can_see_grievance";
        Insert: {
          anonymised_at?: string | null;
          area_id: number;
          assigned_to?: string | null;
          category_id: number;
          citizen_id: string;
          citizen_name?: string | null;
          citizen_phone?: string | null;
          closed_at?: string | null;
          consent_at: string;
          created_at?: string;
          demo?: boolean;
          description: string;
          due_at?: string | null;
          duplicate_of?: string | null;
          feedback?: string | null;
          id?: string;
          landmark?: string | null;
          lang?: string;
          lat?: number | null;
          lng?: number | null;
          rating?: number | null;
          reopened_count?: number;
          resolved_at?: string | null;
          status?: Database["public"]["Enums"]["grievance_status"];
          street: string;
          ticket_no?: string;
          title: string;
          updated_at?: string;
          urgency?: Database["public"]["Enums"]["urgency_level"];
        };
        Update: {
          anonymised_at?: string | null;
          area_id?: number;
          assigned_to?: string | null;
          category_id?: number;
          citizen_id?: string;
          citizen_name?: string | null;
          citizen_phone?: string | null;
          closed_at?: string | null;
          consent_at?: string;
          created_at?: string;
          demo?: boolean;
          description?: string;
          due_at?: string | null;
          duplicate_of?: string | null;
          feedback?: string | null;
          id?: string;
          landmark?: string | null;
          lang?: string;
          lat?: number | null;
          lng?: number | null;
          rating?: number | null;
          reopened_count?: number;
          resolved_at?: string | null;
          status?: Database["public"]["Enums"]["grievance_status"];
          street?: string;
          ticket_no?: string;
          title?: string;
          updated_at?: string;
          urgency?: Database["public"]["Enums"]["urgency_level"];
        };
        Relationships: [
          {
            foreignKeyName: "grievances_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grievances_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "grievances_duplicate_of_fkey";
            columns: ["duplicate_of"];
            isOneToOne: false;
            referencedRelation: "grievances";
            referencedColumns: ["id"];
          },
        ];
      };
      media: {
        Row: {
          created_at: string;
          grievance_id: string;
          id: number;
          kind: Database["public"]["Enums"]["media_kind"];
          path: string;
          uploaded_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          grievance_id: string;
          id?: number;
          kind: Database["public"]["Enums"]["media_kind"];
          path: string;
          uploaded_by?: string | null;
        };
        Update: {
          created_at?: string;
          grievance_id?: string;
          id?: number;
          kind?: Database["public"]["Enums"]["media_kind"];
          path?: string;
          uploaded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "media_grievance_id_fkey";
            columns: ["grievance_id"];
            isOneToOne: false;
            referencedRelation: "grievances";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          phone: string | null;
          preferred_lang: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          preferred_lang?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          preferred_lang?: string;
        };
        Relationships: [];
      };
      site_content: {
        Row: {
          key: string;
          updated_at: string;
          value_en: string;
          value_ta: string;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          value_en: string;
          value_ta: string;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value_en?: string;
          value_ta?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      staff: {
        Row: {
          active: boolean;
          area_ids: number[];
          created_at: string;
          display_name: string;
          phone: string | null;
          role: Database["public"]["Enums"]["staff_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          active?: boolean;
          area_ids?: number[];
          created_at?: string;
          display_name: string;
          phone?: string | null;
          role: Database["public"]["Enums"]["staff_role"];
          user_id: string;
        };
        Update: {
          active?: boolean;
          area_ids?: number[];
          created_at?: string;
          display_name?: string;
          phone?: string | null;
          role?: Database["public"]["Enums"]["staff_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      subscribers: {
        Row: {
          consent_at: string;
          lang: string;
          phone: string;
          unsubscribed_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          consent_at?: string;
          lang?: string;
          phone: string;
          unsubscribed_at?: string | null;
        };
        Update: {
          consent_at?: string;
          lang?: string;
          phone?: string;
          unsubscribed_at?: string | null;
        };
        Relationships: [];
      };
      volunteers: {
        Row: {
          area_id: number | null;
          availability: string | null;
          created_at: string;
          full_name: string;
          id: string;
          phone: string;
          skills: string[];
          status: string;
        };
        ComputedFields: never;
        Insert: {
          area_id?: number | null;
          availability?: string | null;
          created_at?: string;
          full_name: string;
          id?: string;
          phone: string;
          skills?: string[];
          status?: string;
        };
        Update: {
          area_id?: number | null;
          availability?: string | null;
          created_at?: string;
          full_name?: string;
          id?: string;
          phone?: string;
          skills?: string[];
          status?: string;
        };
        Relationships: [
          {
            foreignKeyName: "volunteers_area_id_fkey";
            columns: ["area_id"];
            isOneToOne: false;
            referencedRelation: "areas";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      attach_citizen_media: {
        Args: {
          p_grievance_id: string;
          p_kind: Database["public"]["Enums"]["media_kind"];
          p_path: string;
        };
        Returns: number;
      };
      can_see_grievance: {
        Args: {
          g: Omit<
            Database["public"]["Tables"]["grievances"]["Row"],
            Database["public"]["Tables"]["grievances"]["ComputedFields"]
          >;
        };
        Returns: boolean;
      };
      can_see_grievance_id: { Args: { p_id: string }; Returns: boolean };
      get_public_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      get_public_timeline: {
        Args: { p_grievance_id: string };
        Returns: {
          created_at: string;
          id: number;
          note_en: string;
          note_ta: string;
          staff_first_name: string;
          status: Database["public"]["Enums"]["grievance_status"];
        }[];
      };
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean };
      rate_grievance: {
        Args: { p_feedback: string; p_phone: string; p_rating: number; p_ticket: string };
        Returns: undefined;
      };
      reopen_grievance: {
        Args: { p_phone: string; p_reason: string; p_ticket: string };
        Returns: undefined;
      };
      staff_add_note: { Args: { p_id: string; p_note: string }; Returns: undefined };
      staff_assign: { Args: { p_assignee: string; p_id: string }; Returns: undefined };
      staff_duplicate_hints: {
        Args: { p_id: string };
        Returns: {
          created_at: string;
          distance_m: number;
          id: string;
          status: Database["public"]["Enums"]["grievance_status"];
          ticket_no: string;
          title: string;
        }[];
      };
      staff_find_by_phone: { Args: { p_phone: string }; Returns: string[] };
      staff_mark_duplicate: { Args: { p_id: string; p_of: string }; Returns: undefined };
      staff_reveal_phone: { Args: { p_id: string }; Returns: string };
      staff_role_of: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Enums"]["staff_role"];
      };
      staff_set_status: {
        Args: {
          p_id: string;
          p_note_en: string;
          p_note_ta: string;
          p_status: Database["public"]["Enums"]["grievance_status"];
        };
        Returns: undefined;
      };
      staff_weekly_summary: { Args: Record<PropertyKey, never>; Returns: Json };
      submit_grievance: {
        Args: {
          p_area_id: number;
          p_category_id: number;
          p_consent: boolean;
          p_description: string;
          p_full_name: string;
          p_landmark: string;
          p_lang: string;
          p_lat: number;
          p_lng: number;
          p_phone: string;
          p_street: string;
          p_title: string;
          p_urgency: Database["public"]["Enums"]["urgency_level"];
        };
        Returns: {
          created_at: string;
          id: string;
          ticket_no: string;
        }[];
      };
      subscribe_updates: { Args: { p_lang: string; p_phone: string }; Returns: undefined };
      track_grievance: { Args: { p_phone: string; p_ticket: string }; Returns: Json };
    };
    Enums: {
      grievance_status:
        "received" | "assigned" | "in_progress" | "resolved" | "closed" | "rejected";
      media_kind: "citizen_photo" | "citizen_voice" | "resolution_photo";
      staff_role: "super_admin" | "coordinator" | "volunteer";
      urgency_level: "normal" | "high" | "emergency";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      grievance_status: ["received", "assigned", "in_progress", "resolved", "closed", "rejected"],
      media_kind: ["citizen_photo", "citizen_voice", "resolution_photo"],
      staff_role: ["super_admin", "coordinator", "volunteer"],
      urgency_level: ["normal", "high", "emergency"],
    },
  },
} as const;
