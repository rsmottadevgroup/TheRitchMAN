import { supabase } from '@/services/supabase/client'
import type { Currency } from '@/types/database'

export interface Company {
  id: string
  user_id: string
  name: string
  registration_number: string | null
  ownership_percentage: number
  estimated_value: number
  currency: Currency
  description: string | null
  created_at: string
}

export async function getCompanies(userId: string): Promise<Company[]> {
  const { data, error } = await supabase
    .from('companies')
    .select('*')
    .eq('user_id', userId)
    .order('name', { ascending: true })

  if (error) throw error
  return (data ?? []) as Company[]
}

export async function createCompany(
  input: Omit<Company, 'id' | 'created_at'>
): Promise<Company> {
  const { data, error } = await supabase
    .from('companies')
    .insert(input)
    .select()
    .single()

  if (error) throw error
  return data as Company
}

export async function updateCompany(
  id: string,
  userId: string,
  updates: Partial<Company>
): Promise<Company> {
  const { data, error } = await supabase
    .from('companies')
    .update(updates)
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data as Company
}

export async function deleteCompany(id: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('companies')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}
