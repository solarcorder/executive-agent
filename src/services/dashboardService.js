import { supabase } from '../lib/supabase'

function todayIsoDate() {
  return new Date().toISOString().slice(0, 10)
}

export async function getTodaysTasks() {
  const today = todayIsoDate()
  const { data, error } = await supabase
    .from('tasks')
    .select('*, person:people(name)')
    .eq('due_date', today)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getOverdueTasks() {
  const today = todayIsoDate()
  const { data, error } = await supabase
    .from('tasks')
    .select('*, person:people(name)')
    .lt('due_date', today)
    .eq('status', 'open')
    .order('due_date', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function getOpenCommitments() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*, person:people(name)')
    .eq('status', 'open')
    .order('due_date', { ascending: true, nullsFirst: false })

  if (error) throw error
  return data ?? []
}

export async function getStaleContacts(days = 14) {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - days)

  const { data, error } = await supabase
    .from('people')
    .select('*')
    .or(`last_contact.is.null,last_contact.lt.${cutoff.toISOString().slice(0, 10)}`)
    .order('last_contact', { ascending: true, nullsFirst: true })

  if (error) throw error
  return data ?? []
}

export async function getImportantMemories(minImportance = 8) {
  const { data, error } = await supabase
    .from('memories')
    .select('*, person:people(name)')
    .gte('importance', minImportance)
    .order('importance', { ascending: false })

  if (error) throw error
  return data ?? []
}
