export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          subscription_tier: 'free' | 'pro' | 'enterprise'
          subscription_id: string | null
          subscription_status: string | null
          trial_ends_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          subscription_id?: string | null
          subscription_status?: string | null
          trial_ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          subscription_id?: string | null
          subscription_status?: string | null
          trial_ends_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      organizations: {
        Row: {
          id: string
          name: string
          description: string | null
          logo_url: string | null
          owner_id: string
          sport_type: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
          subscription_tier: 'free' | 'pro' | 'enterprise'
          max_teams: number
          max_players: number
          max_games: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          logo_url?: string | null
          owner_id: string
          sport_type?: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          max_teams?: number
          max_players?: number
          max_games?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          logo_url?: string | null
          owner_id?: string
          sport_type?: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
          subscription_tier?: 'free' | 'pro' | 'enterprise'
          max_teams?: number
          max_players?: number
          max_games?: number
          created_at?: string
          updated_at?: string
        }
      }
      leagues: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          logo_url: string | null
          season: string | null
          start_date: string | null
          end_date: string | null
          sport_type: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
          is_active: boolean
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          logo_url?: string | null
          season?: string | null
          start_date?: string | null
          end_date?: string | null
          sport_type?: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
          is_active?: boolean
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          logo_url?: string | null
          season?: string | null
          start_date?: string | null
          end_date?: string | null
          sport_type?: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
          is_active?: boolean
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      teams: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          logo_url: string | null
          coach_id: string | null
          season: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          logo_url?: string | null
          coach_id?: string | null
          season?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          logo_url?: string | null
          coach_id?: string | null
          season?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      players: {
        Row: {
          id: string
          user_id: string | null
          team_id: string
          jersey_number: number | null
          first_name: string
          last_name: string
          position: string | null
          height_cm: number | null
          weight_kg: number | null
          date_of_birth: string | null
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          team_id: string
          jersey_number?: number | null
          first_name: string
          last_name: string
          position?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          date_of_birth?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          team_id?: string
          jersey_number?: number | null
          first_name?: string
          last_name?: string
          position?: string | null
          height_cm?: number | null
          weight_kg?: number | null
          date_of_birth?: string | null
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      games: {
        Row: {
          id: string
          league_id: string | null
          home_team_id: string
          away_team_id: string
          scheduled_at: string
          started_at: string | null
          ended_at: string | null
          status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
          home_score: number
          away_score: number
          location: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          league_id?: string | null
          home_team_id: string
          away_team_id: string
          scheduled_at: string
          started_at?: string | null
          ended_at?: string | null
          status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
          home_score?: number
          away_score?: number
          location?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          league_id?: string | null
          home_team_id?: string
          away_team_id?: string
          scheduled_at?: string
          started_at?: string | null
          ended_at?: string | null
          status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
          home_score?: number
          away_score?: number
          location?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      player_stats: {
        Row: {
          id: string
          game_id: string
          player_id: string
          stat_type: string
          value: number
          quarter: number | null
          timestamp_in_game: number | null
          created_at: string
        }
        Insert: {
          id?: string
          game_id: string
          player_id: string
          stat_type: string
          value: number
          quarter?: number | null
          timestamp_in_game?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          game_id?: string
          player_id?: string
          stat_type?: string
          value?: number
          quarter?: number | null
          timestamp_in_game?: number | null
          created_at?: string
        }
      }
      team_stats: {
        Row: {
          id: string
          game_id: string
          team_id: string
          stat_type: string
          value: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          game_id: string
          team_id: string
          stat_type: string
          value: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          game_id?: string
          team_id?: string
          stat_type?: string
          value?: number
          created_at?: string
          updated_at?: string
        }
      }
      organization_members: {
        Row: {
          id: string
          organization_id: string
          user_id: string
          role: 'player' | 'coach' | 'admin' | 'super_admin'
          invited_by: string | null
          invited_at: string
          joined_at: string | null
        }
        Insert: {
          id?: string
          organization_id: string
          user_id: string
          role?: 'player' | 'coach' | 'admin' | 'super_admin'
          invited_by?: string | null
          invited_at?: string
          joined_at?: string | null
        }
        Update: {
          id?: string
          organization_id?: string
          user_id?: string
          role?: 'player' | 'coach' | 'admin' | 'super_admin'
          invited_by?: string | null
          invited_at?: string
          joined_at?: string | null
        }
      }
      league_teams: {
        Row: {
          id: string
          league_id: string
          team_id: string
          joined_at: string
        }
        Insert: {
          id?: string
          league_id: string
          team_id: string
          joined_at?: string
        }
        Update: {
          id?: string
          league_id?: string
          team_id?: string
          joined_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      subscription_tier: 'free' | 'pro' | 'enterprise'
      user_role: 'player' | 'coach' | 'admin' | 'super_admin'
      game_status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
      stat_type: 'points' | 'assists' | 'rebounds' | 'steals' | 'blocks' | 'turnovers' | 'fouls' | 'minutes_played' | 'field_goals_made' | 'field_goals_attempted' | 'three_pointers_made' | 'three_pointers_attempted' | 'free_throws_made' | 'free_throws_attempted'
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]