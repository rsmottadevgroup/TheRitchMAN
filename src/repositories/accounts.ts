import { supabase } from '@/services/supabase/client'
import type { Account } from '@/types/database'

export async function getAccounts(userId: string): Promise<Account[]> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data ?? []
}

export async function getAccount(id: string): Promise<Account | null> {
  const { data, error } = await supabase
    .from('accounts')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    if (error.code === 'PGRST116') return null
    throw error
  }
  return data
}

export async function createAccount(
  account: Omit<Account, 'id' | 'created_at' | 'current_balance'> & { current_balance?: number }
): Promise<Account> {
  const payload = {
    ...account,
    current_balance: account.current_balance ?? account.initial_balance,
  }

  const { data, error } = await supabase
    .from('accounts')
    .insert(payload)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateAccount(
  id: string,
  updates: Partial<Account>
): Promise<Account> {
  const { data, error } = await supabase
    .from('accounts')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteAccount(id: string): Promise<void> {
  // Soft delete preferred for financial integrity
  const { error } = await supabase
    .from('accounts')
    .update({ is_active: false })
    .eq('id', id)

  if (error) throw error
}

export async function getTotalBalance(userId: string, currency?: string): Promise<number> {
  let query = supabase
    .from('accounts')
    .select('current_balance, currency')
    .eq('user_id', userId)
    .eq('is_active', true)

  if (currency) {
    query = query.eq('currency', currency)
  }

  const { data, error } = await query
  if (error) throw error

  // Note: summing different currencies without conversion is incorrect.
  // Caller must handle multi-currency conversion when needed.
  return (data ?? []).reduce((sum, a) => sum + Number(a.current_balance), 0)
}
