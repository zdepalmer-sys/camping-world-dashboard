import { createClient } from '@supabase/supabase-js'

// These come from environment variables: .env.local when running locally,
// and Vercel's project settings when deployed. The placeholders keep the
// build from crashing if a value is ever missing — the app will just show
// a sign-in error until they're filled in correctly.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseKey)
