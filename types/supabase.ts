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
      produits: {
        Row: {
          id: string
          name: string
          description: string
          price: number
          old_price: number | null
          images: string[]
          category: string
          sizes: string[]
          colors: string[]
          is_new: boolean
          is_sale: boolean
          discount: number
          rating: number
          reviews: number
          in_stock: boolean
          material: string | null
          origin: string | null
          care: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          price: number
          old_price?: number | null
          images?: string[]
          category: string
          sizes?: string[]
          colors?: string[]
          is_new?: boolean
          is_sale?: boolean
          discount?: number
          rating?: number
          reviews?: number
          in_stock?: boolean
          material?: string | null
          origin?: string | null
          care?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          price?: number
          old_price?: number | null
          images?: string[]
          category?: string
          sizes?: string[]
          colors?: string[]
          is_new?: boolean
          is_sale?: boolean
          discount?: number
          rating?: number
          reviews?: number
          in_stock?: boolean
          material?: string | null
          origin?: string | null
          care?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      commandes: {
        Row: {
          id: string
          order_number: string
          customer: Json
          items: Json
          total_price: number
          payment_method: string
          status: string
          payment_status: string
          transaction_id: string | null
          delivery_notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number: string
          customer: Json
          items: Json
          total_price: number
          payment_method: string
          status?: string
          payment_status?: string
          transaction_id?: string | null
          delivery_notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          order_number?: string
          customer?: Json
          items?: Json
          total_price?: number
          payment_method?: string
          status?: string
          payment_status?: string
          transaction_id?: string | null
          delivery_notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      utilisateurs: {
        Row: {
          id: string
          email: string
          password_hash: string
          role: string
          first_name: string | null
          last_name: string | null
          phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          password_hash: string
          role?: string
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          password_hash?: string
          role?: string
          first_name?: string | null
          last_name?: string | null
          phone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      stats_commandes: {
        Row: {
          total_commandes: number
          chiffre_affaires: number
          en_attente: number
          confirmees: number
          expediees: number
          livrees: number
          mois: string
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}