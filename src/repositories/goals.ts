import { supabase } from '@/services/supabase/client'
import type { Goal } from '@/types/database'

export async function getGoals(userId: string): Promise<Goal[]> {
  const { data, error } = await supabase
    .from('goals')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createGoal(
  input: Omit<Goal, 'id' | 'created_at'>
): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateGoal(
  id: string,
  userId: string,
  updates: Partial<Goal>
): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteGoal(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('goals')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}
