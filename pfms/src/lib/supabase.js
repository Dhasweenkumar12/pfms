// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js'

// These values come from your .env.local file
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Create and export the Supabase client
// We'll import this 'supabase' object everywhere we need the database
export const supabase = createClient(supabaseUrl, supabaseAnonKey)