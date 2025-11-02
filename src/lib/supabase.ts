import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      customers: {
        Row: {
          id: string
          customer_number: string
          name: string
          street: string
          city: string
          municipality: string
          postal_code: string
          bins: string[]
          created_at: string
        }
        Insert: {
          id?: string
          customer_number: string
          name: string
          street: string
          city: string
          municipality: string
          postal_code: string
          bins: string[]
          created_at?: string
        }
        Update: {
          id?: string
          customer_number?: string
          name?: string
          street?: string
          city?: string
          municipality?: string
          postal_code?: string
          bins?: string[]
          created_at?: string
        }
      }
      schedules: {
        Row: {
          id: string
          city: string
          municipality: string
          bin_type: string
          collection_date: string
          created_at: string
        }
        Insert: {
          id?: string
          city: string
          municipality: string
          bin_type: string
          collection_date: string
          created_at?: string
        }
        Update: {
          id?: string
          city?: string
          municipality?: string
          bin_type?: string
          collection_date?: string
          created_at?: string
        }
      }
      routes: {
        Row: {
          id: string
          name: string
          date: string
          status: string
          customers: string[]
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          date: string
          status: string
          customers: string[]
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          date?: string
          status?: string
          customers?: string[]
          created_at?: string
        }
      }
    }
  }
}
