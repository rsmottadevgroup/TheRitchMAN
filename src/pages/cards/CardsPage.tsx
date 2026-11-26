import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CreditCard, Plus, X, Loader2, Trash2 } from 'lucide-react'
import { useCreditCards } from '@/hooks/useCreditCards'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/services/finance/calculations'
import type { Currency } from '@/types/database'
import { cn } from '@/utils/cn'

const CURRENCIES: Currency[] = ['BRL', 'USD', 'EUR', 'GBP', 'CHF']

export function CardsPage() {
  const { cards, invoices, totalLimit, loading, error, create, remove, addInvoice, refetch } =
    useCreditCards()
  const [showForm, setShowForm] = useState(false)
  const [showInvoice, setShowInvoice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [institution, setInstitution] = useState('')
  const [limit, setLimit] = useState('')
  const [closingDay, setClosingDay] = useState('')
  const [dueDay, setDueDay] = useState('')
  const [currency, setCurrency] = useState<Currency>('BRL')

  const [invMonth, setInvMonth] = useState(new Date().toISOString().slice(0, 7))
  const [invTotal, setInvTotal] = useState('')
  const [invPaid, setInvPaid] = useState('')
  const [invDue, setInvDue] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    if (!name.trim()) {
      setFormError('Nome obrigatório')
      return
    }
    setSubmitting(true)
    try {
      await create({
        account_id: null,
        name: name.trim(),
        institution: institution.trim() || null,
        credit_limit: parseFloat(limit.replace(',', '.')) || 0,
        closing_day: closingDay ? parseInt(closingDay, 10) : null,
        due_day: dueDay ? parseInt(dueDay, 10) : null,
        currency,
      })
      setShowForm(false)
      setName('')
      setInstitution('')
      setLimit('')
      setClosingDay('')
      setDueDay('')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleInvoice(e: React.FormEvent) {
    e.preventDefault()
    if (!showInvoice) return
    setSubmitting(true)
    try {
      const total = parseFloat(invTotal.replace(',', '.')) || 0
      const paid = parseFloat(invPaid.replace(',', '.')) || 0
      let status: 'open' | 'paid' | 'partial' = 'open'
      if (paid >= total && total > 0) status = 'paid'
      else if (paid > 0) status = 'partial'
      await addInvoice({
        credit_card_id: showInvoice,
        reference_month: invMonth,
        total_amount: total,
        paid_amount: paid,
        due_date: invDue || null,
        status,
      })
      setShowInvoice(null)
      setInvTotal('')
      setInvPaid('')
      setInvDue('')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pt-2">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
            Cartões
          </h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            Limites, faturas e vencimentos
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} />
          Cartão
        </Button>
      </motion.header>

      {!loading && cards.length > 0 && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-4">
          <p className="text-xs uppercase text-[var(--color-mid-gray)]">Limite total</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-[var(--color-soft-white)]">
            {formatCurrency(totalLimit)}
          </p>
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--color-red-primary)]/30 p-4 text-center text-sm text-[var(--color-red-primary)]">
          {error}
          <button onClick={refetch} className="ml-2 underline">Tentar novamente</button>
        </div>
      )}

      {!loading && cards.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center">
          <CreditCard className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
          <p className="text-sm text-[var(--color-mid-gray)]">Nenhum cartão cadastrado</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Adicionar cartão
          </Button>
        </div>
      )}

      <ul className="space-y-3">
        {cards.map((card, i) => {
          const cardInvoices = invoices.filter((inv) => inv.credit_card_id === card.id)
          return (
            <motion.li
              key={card.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-[var(--color-soft-white)]">{card.name}</p>
                  <p className="text-xs text-[var(--color-mid-gray)]">
                    {card.institution || '—'}
                    {card.due_day ? ` · Vence dia ${card.due_day}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold tabular-nums text-[var(--color-soft-white)]">
                    {formatCurrency(Number(card.credit_limit), card.currency)}
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm(`Excluir "${card.name}"?`)) await remove(card.id)
                    }}
                    className="rounded p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setShowInvoice(card.id)}>
                  + Fatura
                </Button>
              </div>
              {cardInvoices.length > 0 && (
                <ul className="mt-3 space-y-1.5 border-t border-[var(--color-border)] pt-3">
                  {cardInvoices.slice(0, 3).map((inv) => (
                    <li key={inv.id} className="flex justify-between text-xs">
                      <span className="text-[var(--color-mid-gray)]">{inv.reference_month}</span>
                      <span
                        className={cn(
                          'tabular-nums',
                          inv.status === 'paid'
                            ? 'text-[var(--color-positive)]'
                            : 'text-[var(--color-soft-white)]'
                        )}
                      >
                        {formatCurrency(Number(inv.total_amount), card.currency)} · {inv.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </motion.li>
          )
        })}
      </ul>

      <AnimatePresence>
        {showForm && (
          <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70" onClick={() => !submitting && setShowForm(false)} />
            <motion.div
              className="relative z-10 w-full max-w-md rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">Novo cartão</h2>
                <button onClick={() => setShowForm(false)} className="p-1.5 text-[var(--color-mid-gray)]"><X size={20} /></button>
              </div>
              <form onSubmit={handleCreate} className="space-y-3">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome do cartão" required disabled={submitting} />
                <Input value={institution} onChange={(e) => setInstitution(e.target.value)} placeholder="Banco / instituição" disabled={submitting} />
                <Input value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="Limite" inputMode="decimal" disabled={submitting} />
                <div className="grid grid-cols-3 gap-2">
                  <Input value={closingDay} onChange={(e) => setClosingDay(e.target.value)} placeholder="Fecha dia" inputMode="numeric" disabled={submitting} />
                  <Input value={dueDay} onChange={(e) => setDueDay(e.target.value)} placeholder="Vence dia" inputMode="numeric" disabled={submitting} />
                  <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="h-11 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]" disabled={submitting}>
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                {formError && <p className="text-center text-sm text-[var(--color-red-primary)]">{formError}</p>}
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Salvar'}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showInvoice && (
          <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/70" onClick={() => !submitting && setShowInvoice(null)} />
            <motion.div
              className="relative z-10 w-full max-w-md rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">Nova fatura</h2>
                <button onClick={() => setShowInvoice(null)} className="p-1.5 text-[var(--color-mid-gray)]"><X size={20} /></button>
              </div>
              <form onSubmit={handleInvoice} className="space-y-3">
                <Input type="month" value={invMonth} onChange={(e) => setInvMonth(e.target.value)} disabled={submitting} />
                <Input value={invTotal} onChange={(e) => setInvTotal(e.target.value)} placeholder="Valor total" inputMode="decimal" required disabled={submitting} />
                <Input value={invPaid} onChange={(e) => setInvPaid(e.target.value)} placeholder="Valor pago" inputMode="decimal" disabled={submitting} />
                <Input type="date" value={invDue} onChange={(e) => setInvDue(e.target.value)} disabled={submitting} />
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Registrar fatura'}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
