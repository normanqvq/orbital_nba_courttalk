import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL || 'https://placeholder.supabase.co'
const key = import.meta.env.VITE_SUPABASE_ANON_KEY || 'placeholder-anon-key'

console.log('Supabase URL:', url)
console.log('Supabase KEY loaded:', !!key && key !== 'placeholder-anon-key')

if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) {
  console.warn('Missing Supabase env vars. Auth actions will not work until .env is configured.')
}

const supabase = createClient(url, key)
export default supabase
