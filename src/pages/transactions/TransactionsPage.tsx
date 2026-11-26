import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Loader2, Filter, Trash2, Plus } from 'lucide-react'
import { useTransactions } from '@/hooks/useTransactions'
import { useAccounts } from '@/hooks/useAccounts'
import { Button } from '@/components/ui/Button'
import { TransactionForm } from '@/components/dashboard/TransactionForm'
import { formatCurrency } from '@/services/finance/calculations'
import type { TransactionType, Currency } from '@/types/database'
import { cn } from '@/utils/cn'
import { AnimatePresence } from 'framer-motion'

export function TransactionsPage() {
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all')
  const [accountFilter, setAccountFilter] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)

  const { accounts } = useAccounts()
  const { transactions, loading, error, refetch, deleteTransaction } = useTransactions({
    limit: 100,
    type: typeFilter === 'all' ? undefined : typeFilter,
    accountId: accountFilter === 'all' ? undefined : accountFilter,
  })

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((a) => [a.id, a.name])),
    [accounts]
  )

  return (
    <div className="space-y-6 pt-2">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
            Movimentações
          </h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            Receitas, despesas e transferências
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} />
          Nova
        </Button>
      </motion.header>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="flex items-center gap-1.5 text-[var(--color-mid-gray)]">
          <Filter size={14} />
          <span className="text-xs">Filtros</span>
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as TransactionType | 'all')}
          className="h-9 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-xs text-[var(--color-soft-white)]"
        >
          <option value="all">Todos os tipos</option>
          <option value="income">Receitas</option>
          <option value="expense">Despesas</option>
          <option value="transfer">Transferências</option>
        </select>
        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          className="h-9 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-xs text-[var(--color-soft-white)]"
        >
          <option value="all">Todas as contas</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--color-red-primary)]/30 bg-[var(--color-red-primary)]/10 p-4 text-center text-sm text-[var(--color-red-primary)]">
          {error}
          <button onClick={refetch} className="ml-2 underline">
            Tentar novamente
          </button>
        </div>
      )}

      {!loading && transactions.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center text-sm text-[var(--color-mid-gray)]">
          Nenhuma movimentação encontrada
        </div>
      )}

      {!loading && transactions.length > 0 && (
        <ul className="space-y-2">
          {transactions.map((tx, i) => (
            <motion.li
              key={tx.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.02 }}
              className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[var(--color-soft-white)]">
                  {tx.description ||
                    (tx.type === 'income' ? 'Receita' : tx.type === 'expense' ? 'Despesa' : 'Transferência')}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--color-mid-gray)]">
                  {new Date(tx.transaction_date + 'T12:00:00').toLocaleDateString('pt-BR')}
                  {accountMap[tx.account_id] ? ` · ${accountMap[tx.account_id]}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <p
                  className={cn(
                    'text-sm font-semibold tabular-nums',
                    tx.type === 'income' && 'text-[var(--color-positive)]',
                    tx.type === 'expense' && 'text-[var(--color-red-primary)]',
                    tx.type === 'transfer' && 'text-[var(--color-light-gray)]'
                  )}
                >
                  {tx.type === 'income' ? '+' : tx.type === 'expense' ? '−' : ''}
                  {formatCurrency(Number(tx.amount), tx.currency as Currency)}
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Excluir esta movimentação?')) {
                      await deleteTransaction(tx.id)
                    }
                  }}
                  className="rounded p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {showForm && (
          <TransactionForm
            defaultType="expense"
            onClose={() => setShowForm(false)}
            onSuccess={() => refetch()}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
