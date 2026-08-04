import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://klsqbpebfoirovwhqjuu.supabase.co'
const supabaseAnonKey ='sb_publishable_Q--Tf2kyJOPJg82cjoT1_A_cwZVhAp8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)