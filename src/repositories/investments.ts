import { supabase } from '@/services/supabase/client'
import type { Investment, InvestmentAssetType, Currency } from '@/types/database'
import { calculateInvestmentValue, calculateAbsoluteReturn, calculatePercentageReturn } from '@/services/finance/calculations'

export async function getInvestments(userId: string): Promise<Investment[]> {
  const { data, error } = await supabase
    .from('investments')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createInvestment(
  input: Omit<Investment, 'id' | 'created_at'>
): Promise<Investment> {
  const { data, error } = await supabase
    .from('investments')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateInvestment(
  id: string,
  userId: string,
  updates: Partial<Investment>
): Promise<Investment> {
  const { data, error } = await supabase
    .from('investments')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteInvestment(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('investments')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export function enrichInvestment(inv: Investment) {
  const invested = Number(inv.quantity) * Number(inv.average_purchase_price)
  const current = calculateInvestmentValue(Number(inv.quantity), Number(inv.current_unit_price))
  const absolute = calculateAbsoluteReturn(current, invested)
  const percent = calculatePercentageReturn(current, invested)
  return { ...inv, investedValue: invested, currentValue: current, absoluteReturn: absolute, percentReturn: percent }
}

export type EnrichedInvestment = ReturnType<typeof enrichInvestment>
