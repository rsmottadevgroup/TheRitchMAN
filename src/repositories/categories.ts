import { supabase } from '@/services/supabase/client'
import type { Category } from '@/types/database'
import {
  DEFAULT_INCOME_CATEGORIES,
  DEFAULT_EXPENSE_CATEGORIES,
} from '@/services/finance/defaultCategories'

export async function getCategories(
  userId: string,
  type?: 'income' | 'expense'
): Promise<Category[]> {
  let query = supabase
    .from('categories')
    .select('*')
    .eq('user_id', userId)
    .order('name', { ascending: true })

  if (type) query = query.eq('type', type)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function createCategory(
  category: Omit<Category, 'id' | 'created_at'>
): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert(category)
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Seeds default categories for a new user if none exist.
 * Safe to call multiple times (idempotent check).
 */
export async function seedDefaultCategories(userId: string): Promise<void> {
  const existing = await getCategories(userId)
  if (existing.length > 0) return

  const incomeRows = DEFAULT_INCOME_CATEGORIES.map((c) => ({
    user_id: userId,
    name: c.name,
    type: 'income' as const,
    icon: c.icon,
    color: c.color,
    is_default: true,
  }))

  const expenseRows = DEFAULT_EXPENSE_CATEGORIES.map((c) => ({
    user_id: userId,
    name: c.name,
    type: 'expense' as const,
    icon: c.icon,
    color: c.color,
    is_default: true,
  }))

  const { error } = await supabase
    .from('categories')
    .insert([...incomeRows, ...expenseRows])

  if (error) {
    console.error('Failed to seed categories:', error)
    throw error
  }
}
