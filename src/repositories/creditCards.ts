import { supabase } from '@/services/supabase/client'
import type { Currency } from '@/types/database'

export interface CreditCard {
  id: string
  user_id: string
  account_id: string | null
  name: string
  institution: string | null
  credit_limit: number
  closing_day: number | null
  due_day: number | null
  currency: Currency
  created_at: string
}

export interface Invoice {
  id: string
  user_id: string
  credit_card_id: string
  reference_month: string
  total_amount: number
  paid_amount: number
  due_date: string | null
  status: 'open' | 'paid' | 'overdue' | 'partial'
  created_at: string
}

export async function getCreditCards(userId: string): Promise<CreditCard[]> {
  const { data, error } = await supabase
    .from('credit_cards')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as CreditCard[]
}

export async function createCreditCard(
  input: Omit<CreditCard, 'id' | 'created_at'>
): Promise<CreditCard> {
  const { data, error } = await supabase
    .from('credit_cards')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as CreditCard
}

export async function updateCreditCard(
  id: string,
  userId: string,
  updates: Partial<CreditCard>
): Promise<CreditCard> {
  const { data, error } = await supabase
    .from('credit_cards')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data as CreditCard
}

export async function deleteCreditCard(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('credit_cards')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export async function getInvoices(userId: string, cardId?: string): Promise<Invoice[]> {
  let query = supabase
    .from('invoices')
    .select('*')
    .eq('user_id', userId)
    .order('reference_month', { ascending: false })

  if (cardId) query = query.eq('credit_card_id', cardId)

  const { data, error } = await query
  if (error) throw error
  return (data ?? []) as Invoice[]
}

export async function createInvoice(
  input: Omit<Invoice, 'id' | 'created_at'>
): Promise<Invoice> {
  const { data, error } = await supabase
    .from('invoices')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as Invoice
}
