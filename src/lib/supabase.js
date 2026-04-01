import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://wklkkazxjsihrbxlhuup.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndrbGtrYXp4anNpaHJieGxodXVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUwMzM1OTcsImV4cCI6MjA5MDYwOTU5N30.bwgHXn1kUg3MBZKculGF65JNjRUf2Ior4G2KVdzfKWE'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
