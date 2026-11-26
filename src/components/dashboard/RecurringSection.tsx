import { useState } from 'react'
import { motion } from 'framer-motion'
import { Repeat, Plus, Loader2, Trash2 } from 'lucide-react'
import { useRecurring } from '@/hooks/useRecurring'
import { useAccounts } from '@/hooks/useAccounts'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/services/finance/calculations'
import type { Currency } from '@/types/database'
import type { RecurrenceFrequency } from '@/repositories/recurring'
import { cn } from '@/utils/cn'

export function RecurringSection() {
  const { items, loading, create, remove, toggle } = useRecurring()
  const { accounts } = useAccounts()
  const [showForm, setShowForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [frequency, setFrequency] = useState<RecurrenceFrequency>('monthly')
  const [accountId, setAccountId] = useState('')
  const [nextDate, setNextDate] = useState(new Date().toISOString().slice(0, 10))

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const value = parseFloat(amount.replace(',', '.'))
    if (!value || value <= 0 || !accountId) {
      setError('Preencha valor e conta')
      return
    }
    setSubmitting(true)
    try {
      const acc = accounts.find((a) => a.id === accountId)
      await create({
        user_id: '',
        account_id: accountId,
        category_id: null,
        description: description.trim() || null,
        amount: value,
        currency: (acc?.currency ?? 'BRL') as Currency,
        type,
        frequency,
        next_execution_date: nextDate,
      })
      setShowForm(false)
      setDescription('')
      setAmount('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
          <Repeat size={14} />
          Recorrências
        </h2>
        <Button size="sm" variant="ghost" onClick={() => setShowForm(!showForm)}>
          <Plus size={14} />
          Nova
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
        >
          <div className="flex gap-1 rounded-lg bg-[var(--color-graphite)] p-1">
            {(['expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  'flex-1 rounded-md py-1.5 text-xs font-medium',
                  type === t
                    ? t === 'income'
                      ? 'bg-[var(--color-positive)]/20 text-[var(--color-positive)]'
                      : 'bg-[var(--color-red-primary)]/20 text-[var(--color-red-primary)]'
                    : 'text-[var(--color-mid-gray)]'
                )}
              >
                {t === 'income' ? 'Receita' : 'Despesa'}
              </button>
            ))}
          </div>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descrição (ex: Aluguel)"
            disabled={submitting}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Valor"
              inputMode="decimal"
              required
              disabled={submitting}
            />
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as RecurrenceFrequency)}
              className="h-11 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]"
              disabled={submitting}
            >
              <option value="monthly">Mensal</option>
              <option value="weekly">Semanal</option>
              <option value="yearly">Anual</option>
              <option value="daily">Diária</option>
            </select>
          </div>
          <select
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            className="h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]"
            required
            disabled={submitting}
          >
            <option value="">Conta...</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <Input
            type="date"
            value={nextDate}
            onChange={(e) => setNextDate(e.target.value)}
            disabled={submitting}
          />
          {error && <p className="text-center text-xs text-[var(--color-red-primary)]">{error}</p>}
          <Button type="submit" size="sm" className="w-full" disabled={submitting}>
            {submitting ? <Loader2 size={16} className="animate-spin" /> : 'Salvar recorrência'}
          </Button>
        </form>
      )}

      {loading && (
        <div className="flex justify-center py-4">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {!loading && items.length === 0 && !showForm && (
        <p className="py-3 text-center text-sm text-[var(--color-mid-gray)]">
          Nenhuma recorrência cadastrada
        </p>
      )}

      {!loading && items.length > 0 && (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                'flex items-center justify-between rounded-lg border border-[var(--color-border)] px-3 py-2.5',
                item.is_active ? 'bg-[var(--color-black-secondary)]/60' : 'opacity-50'
              )}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-[var(--color-soft-white)]">
                  {item.description || (item.type === 'income' ? 'Receita' : 'Despesa')}
                </p>
                <p className="text-[11px] text-[var(--color-mid-gray)]">
                  {item.frequency === 'monthly'
                    ? 'Mensal'
                    : item.frequency === 'weekly'
                      ? 'Semanal'
                      : item.frequency === 'yearly'
                        ? 'Anual'
                        : 'Diária'}{' '}
                  · próximo {new Date(item.next_execution_date + 'T12:00:00').toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <p
                  className={cn(
                    'text-sm font-semibold tabular-nums',
                    item.type === 'income' ? 'text-[var(--color-positive)]' : 'text-[var(--color-red-primary)]'
                  )}
                >
                  {formatCurrency(Number(item.amount), item.currency)}
                </p>
                <button
                  type="button"
                  onClick={() => toggle(item.id, !item.is_active)}
                  className="text-[10px] text-[var(--color-mid-gray)] underline"
                >
                  {item.is_active ? 'Pausar' : 'Ativar'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Excluir recorrência?')) await remove(item.id)
                  }}
                  className="rounded p-1 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
