import { supabase } from '@/services/supabase/client'
import type { Liability, Currency } from '@/types/database'

export async function getLiabilities(userId: string): Promise<Liability[]> {
  const { data, error } = await supabase
    .from('liabilities')
    .select('*')
    .eq('user_id', userId)
    .order('outstanding_balance', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createLiability(
  input: Omit<Liability, 'id' | 'created_at'>
): Promise<Liability> {
  const { data, error } = await supabase
    .from('liabilities')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateLiability(
  id: string,
  userId: string,
  updates: Partial<Liability>
): Promise<Liability> {
  const { data, error } = await supabase
    .from('liabilities')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteLiability(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('liabilities')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export function totalLiabilities(liabilities: Liability[]): number {
  return liabilities.reduce((sum, l) => sum + Number(l.outstanding_balance), 0)
}
