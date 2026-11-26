import { supabase } from '@/services/supabase/client'
import type { Transaction, TransactionType, Currency } from '@/types/database'

export interface CreateTransactionInput {
  user_id: string
  account_id: string
  category_id?: string | null
  type: TransactionType
  amount: number
  currency: Currency
  description?: string | null
  transaction_date?: string
  payment_method?: string | null
  notes?: string | null
  to_account_id?: string
}

/**
 * Creates a transaction and updates account balances.
 * Prefers the RPC `create_transaction_with_balance` when available;
 * falls back to sequential operations.
 */
export async function createTransaction(input: CreateTransactionInput): Promise<Transaction> {
  const {
    user_id,
    account_id,
    category_id = null,
    type,
    amount,
    currency,
    description = null,
    transaction_date = new Date().toISOString().slice(0, 10),
    payment_method = null,
    notes = null,
    to_account_id,
  } = input

  if (amount <= 0) throw new Error('Valor deve ser maior que zero')

  // Try atomic RPC first (non-transfer)
  if (type !== 'transfer') {
    try {
      const { data: txId, error: rpcError } = await supabase.rpc(
        'create_transaction_with_balance',
        {
          p_account_id: account_id,
          p_category_id: category_id,
          p_type: type,
          p_amount: amount,
          p_currency: currency,
          p_description: description,
          p_transaction_date: transaction_date,
          p_notes: notes,
        }
      )

      if (!rpcError && txId) {
        const { data: tx } = await supabase
          .from('transactions')
          .select('*')
          .eq('id', txId)
          .single()
        if (tx) return tx
      }
    } catch {
      // Fall through to sequential path
    }
  }

  // Sequential path (also used for transfers)
  const { data: tx, error: txError } = await supabase
    .from('transactions')
    .insert({
      user_id,
      account_id,
      category_id,
      type,
      amount,
      currency,
      description,
      transaction_date,
      payment_method,
      status: 'completed',
      is_recurring: false,
      notes,
    })
    .select()
    .single()

  if (txError) throw txError

  const delta = type === 'income' ? amount : -amount
  await adjustAccountBalance(account_id, delta)

  if (type === 'transfer' && to_account_id) {
    await supabase.from('transactions').insert({
      user_id,
      account_id: to_account_id,
      category_id: null,
      type: 'transfer',
      amount,
      currency,
      description: description
        ? `Transferência recebida: ${description}`
        : 'Transferência recebida',
      transaction_date,
      payment_method,
      status: 'completed',
      is_recurring: false,
      notes: `Origem: ${account_id}`,
    })
    await adjustAccountBalance(to_account_id, amount)
  }

  return tx
}

async function adjustAccountBalance(accountId: string, delta: number) {
  // Prefer RPC
  try {
    const { error } = await supabase.rpc('adjust_account_balance', {
      p_account_id: accountId,
      p_delta: delta,
    })
    if (!error) return
  } catch {
    // fallback
  }

  const { data: account, error: fetchError } = await supabase
    .from('accounts')
    .select('current_balance')
    .eq('id', accountId)
    .single()

  if (fetchError) throw fetchError

  const newBalance = Number(account.current_balance) + delta

  const { error: updateError } = await supabase
    .from('accounts')
    .update({ current_balance: newBalance })
    .eq('id', accountId)

  if (updateError) throw updateError
}

export async function getTransactions(
  userId: string,
  options?: {
    accountId?: string
    type?: TransactionType
    limit?: number
    fromDate?: string
    toDate?: string
  }
): Promise<Transaction[]> {
  let query = supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('transaction_date', { ascending: false })
    .order('created_at', { ascending: false })

  if (options?.accountId) query = query.eq('account_id', options.accountId)
  if (options?.type) query = query.eq('type', options.type)
  if (options?.fromDate) query = query.gte('transaction_date', options.fromDate)
  if (options?.toDate) query = query.lte('transaction_date', options.toDate)
  if (options?.limit) query = query.limit(options.limit)

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function updateTransaction(
  id: string,
  userId: string,
  updates: Partial<Pick<Transaction, 'description' | 'category_id' | 'transaction_date' | 'notes'>>
): Promise<Transaction> {
  const { data, error } = await supabase
    .from('transactions')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteTransaction(id: string, userId: string): Promise<void> {
  const { data: tx, error: fetchError } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single()

  if (fetchError) throw fetchError
  if (!tx) throw new Error('Transação não encontrada')

  // Reverse balance impact
  const reverseDelta = tx.type === 'income' ? -Number(tx.amount) : Number(tx.amount)
  await adjustAccountBalance(tx.account_id, reverseDelta)

  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw error
}

export async function getMonthlySummary(userId: string, year: number, month: number) {
  const from = `${year}-${String(month).padStart(2, '0')}-01`
  const toDate = new Date(year, month, 0)
  const to = toDate.toISOString().slice(0, 10)

  const { data, error } = await supabase
    .from('transactions')
    .select('type, amount, currency')
    .eq('user_id', userId)
    .gte('transaction_date', from)
    .lte('transaction_date', to)
    .eq('status', 'completed')

  if (error) throw error

  let income = 0
  let expense = 0

  for (const t of data ?? []) {
    if (t.type === 'income') income += Number(t.amount)
    if (t.type === 'expense') expense += Number(t.amount)
  }

  return { income, expense, balance: income - expense }
}
