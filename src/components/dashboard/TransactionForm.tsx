import { useState } from 'react'
import { motion } from 'framer-motion'
import { X, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAccounts } from '@/hooks/useAccounts'
import { useCategories } from '@/hooks/useCategories'
import { useTransactions } from '@/hooks/useTransactions'
import type { TransactionType, Currency } from '@/types/database'
import { cn } from '@/utils/cn'

interface TransactionFormProps {
  defaultType?: TransactionType
  onClose: () => void
  onSuccess?: () => void
}

export function TransactionForm({
  defaultType = 'expense',
  onClose,
  onSuccess,
}: TransactionFormProps) {
  const { accounts } = useAccounts()
  const { categories } = useCategories(defaultType === 'transfer' ? undefined : defaultType)
  const { createTransaction } = useTransactions()

  const [type, setType] = useState<TransactionType>(defaultType)
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '')
  const [toAccountId, setToAccountId] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Keep account selection in sync when accounts load
  if (!accountId && accounts.length > 0) {
    setAccountId(accounts[0].id)
  }

  const filteredCategories = categories.filter((c) =>
    type === 'transfer' ? false : c.type === type
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const value = parseFloat(amount.replace(',', '.'))
    if (!value || value <= 0) {
      setError('Informe um valor válido')
      return
    }
    if (!accountId) {
      setError('Selecione uma conta')
      return
    }
    if (type === 'transfer' && !toAccountId) {
      setError('Selecione a conta de destino')
      return
    }
    if (type === 'transfer' && toAccountId === accountId) {
      setError('Conta de origem e destino devem ser diferentes')
      return
    }

    setSubmitting(true)
    try {
      const selectedAccount = accounts.find((a) => a.id === accountId)
      await createTransaction({
        account_id: accountId,
        category_id: categoryId || null,
        type,
        amount: value,
        currency: (selectedAccount?.currency ?? 'BRL') as Currency,
        description: description.trim() || null,
        transaction_date: date,
        to_account_id: type === 'transfer' ? toAccountId : undefined,
      })
      onSuccess?.()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => !submitting && onClose()} />
      <motion.div
        className={cn(
          'relative z-10 w-full max-w-md rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl',
          'max-h-[90dvh] overflow-y-auto'
        )}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 320 }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-medium text-[var(--color-soft-white)]">
            Nova movimentação
          </h2>
          <button
            onClick={() => !submitting && onClose()}
            className="rounded-lg p-1.5 text-[var(--color-mid-gray)] hover:bg-[var(--color-graphite)]"
          >
            <X size={20} />
          </button>
        </div>

        {/* Type selector */}
        <div className="mb-4 flex gap-1 rounded-lg bg-[var(--color-graphite)] p-1">
          {(['income', 'expense', 'transfer'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                'flex-1 rounded-md py-2 text-xs font-medium transition-colors',
                type === t
                  ? t === 'income'
                    ? 'bg-[var(--color-positive)]/20 text-[var(--color-positive)]'
                    : t === 'expense'
                      ? 'bg-[var(--color-red-primary)]/20 text-[var(--color-red-primary)]'
                      : 'bg-[var(--color-dark-gray)] text-[var(--color-soft-white)]'
                  : 'text-[var(--color-mid-gray)] hover:text-[var(--color-light-gray)]'
              )}
            >
              {t === 'income' ? 'Receita' : t === 'expense' ? 'Despesa' : 'Transferência'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
              Conta {type === 'transfer' ? 'de origem' : ''}
            </label>
            <select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="flex h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-3 text-sm text-[var(--color-soft-white)] focus:outline-none focus:ring-2 focus:ring-[var(--color-red-primary)]/50"
              required
              disabled={submitting || accounts.length === 0}
            >
              {accounts.length === 0 && <option value="">Nenhuma conta</option>}
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.currency})
                </option>
              ))}
            </select>
          </div>

          {type === 'transfer' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Conta de destino
              </label>
              <select
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="flex h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-3 text-sm text-[var(--color-soft-white)] focus:outline-none focus:ring-2 focus:ring-[var(--color-red-primary)]/50"
                required
                disabled={submitting}
              >
                <option value="">Selecione...</option>
                {accounts
                  .filter((a) => a.id !== accountId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.currency})
                    </option>
                  ))}
              </select>
            </div>
          )}

          {type !== 'transfer' && filteredCategories.length > 0 && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Categoria
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="flex h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-3 text-sm text-[var(--color-soft-white)] focus:outline-none focus:ring-2 focus:ring-[var(--color-red-primary)]/50"
                disabled={submitting}
              >
                <option value="">Sem categoria</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Valor
              </label>
              <Input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
                inputMode="decimal"
                required
                disabled={submitting}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Data
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
              Descrição (opcional)
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Salário, Aluguel..."
              disabled={submitting}
            />
          </div>

          {error && (
            <p className="text-center text-sm text-[var(--color-red-primary)]">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={submitting || accounts.length === 0}>
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Salvando...
              </>
            ) : (
              'Registrar'
            )}
          </Button>
        </form>
      </motion.div>
    </motion.div>
  )
}
