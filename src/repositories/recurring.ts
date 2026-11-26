import { supabase } from '@/services/supabase/client'
import type { Currency, TransactionType } from '@/types/database'

export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface RecurringTransaction {
  id: string
  user_id: string
  account_id: string
  category_id: string | null
  description: string | null
  amount: number
  currency: Currency
  type: 'income' | 'expense'
  frequency: RecurrenceFrequency
  next_execution_date: string
  is_active: boolean
  created_at: string
}

export async function getRecurring(userId: string): Promise<RecurringTransaction[]> {
  const { data, error } = await supabase
    .from('recurring_transactions')
    .select('*')
    .eq('user_id', userId)
    .order('next_execution_date', { ascending: true })

  if (error) throw error
  return (data ?? []) as RecurringTransaction[]
}

export async function createRecurring(
  input: Omit<RecurringTransaction, 'id' | 'created_at' | 'is_active'> & { is_active?: boolean }
): Promise<RecurringTransaction> {
  const { data, error } = await supabase
    .from('recurring_transactions')
    .insert({ ...input, is_active: input.is_active ?? true })
    .select()
    .single()

  if (error) throw error
  return data as RecurringTransaction
}

export async function updateRecurring(
  id: string,
  userId: string,
  updates: Partial<RecurringTransaction>
): Promise<RecurringTransaction> {
  const { data, error } = await supabase
    .from('recurring_transactions')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data as RecurringTransaction
}

export async function deleteRecurring(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('recurring_transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export async function toggleRecurring(
  id: string,
  userId: string,
  isActive: boolean
): Promise<void> {
  const { error } = await supabase
    .from('recurring_transactions')
    .update({ is_active: isActive })
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

/** Advance next_execution_date based on frequency */
export function computeNextDate(current: string, frequency: RecurrenceFrequency): string {
  const d = new Date(current + 'T12:00:00')
  switch (frequency) {
    case 'daily':
      d.setDate(d.getDate() + 1)
      break
    case 'weekly':
      d.setDate(d.getDate() + 7)
      break
    case 'monthly':
      d.setMonth(d.getMonth() + 1)
      break
    case 'yearly':
      d.setFullYear(d.getFullYear() + 1)
      break
  }
  return d.toISOString().slice(0, 10)
}
