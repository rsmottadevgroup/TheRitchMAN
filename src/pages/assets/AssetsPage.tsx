import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, Plus, X, Loader2, Trash2, Car, Home } from 'lucide-react'
import { useAssets } from '@/hooks/useAssets'
import { useLiabilities } from '@/hooks/useLiabilities'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { formatCurrency } from '@/services/finance/calculations'
import type { AssetType, Currency } from '@/types/database'
import { cn } from '@/utils/cn'

const ASSET_TYPES: { value: AssetType; label: string }[] = [
  { value: 'real_estate', label: 'Imóvel' },
  { value: 'vehicle', label: 'Veículo' },
  { value: 'motorcycle', label: 'Motocicleta' },
  { value: 'boat', label: 'Embarcação' },
  { value: 'aircraft', label: 'Aeronave' },
  { value: 'jewelry', label: 'Joias' },
  { value: 'watch', label: 'Relógio' },
  { value: 'art', label: 'Obra de arte' },
  { value: 'land', label: 'Terreno' },
  { value: 'company_share', label: 'Participação societária' },
  { value: 'other', label: 'Outro' },
]

const CURRENCIES: Currency[] = ['BRL', 'USD', 'EUR', 'GBP', 'CHF']

export function AssetsPage() {
  const { assets, totalValue, loading, error, create, remove, refetch } = useAssets()
  const { liabilities, total: totalDebt, loading: debtLoading, create: createDebt, remove: removeDebt } =
    useLiabilities()
  const [tab, setTab] = useState<'assets' | 'debts'>('assets')
  const [showForm, setShowForm] = useState(false)
  const [showDebtForm, setShowDebtForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Asset form
  const [name, setName] = useState('')
  const [assetType, setAssetType] = useState<AssetType>('real_estate')
  const [acqValue, setAcqValue] = useState('')
  const [marketValue, setMarketValue] = useState('')
  const [currency, setCurrency] = useState<Currency>('BRL')
  const [location, setLocation] = useState('')
  const [acqDate, setAcqDate] = useState('')
  const [description, setDescription] = useState('')

  // Debt form
  const [debtName, setDebtName] = useState('')
  const [debtType, setDebtType] = useState('financiamento')
  const [original, setOriginal] = useState('')
  const [outstanding, setOutstanding] = useState('')
  const [rate, setRate] = useState('')
  const [installment, setInstallment] = useState('')
  const [remaining, setRemaining] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [debtCurrency, setDebtCurrency] = useState<Currency>('BRL')

  async function handleCreateAsset(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    const acq = parseFloat(acqValue.replace(',', '.')) || 0
    const mkt = parseFloat(marketValue.replace(',', '.')) || acq
    if (!name.trim()) {
      setFormError('Nome obrigatório')
      return
    }
    setSubmitting(true)
    try {
      await create({
        name: name.trim(),
        asset_type: assetType,
        description: description.trim() || null,
        acquisition_value: acq,
        current_market_value: mkt,
        currency,
        acquisition_date: acqDate || null,
        location: location.trim() || null,
        image_url: null,
        notes: null,
      })
      setShowForm(false)
      setName('')
      setAcqValue('')
      setMarketValue('')
      setLocation('')
      setAcqDate('')
      setDescription('')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCreateDebt(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    const orig = parseFloat(original.replace(',', '.')) || 0
    const out = parseFloat(outstanding.replace(',', '.')) || orig
    if (!debtName.trim()) {
      setFormError('Nome obrigatório')
      return
    }
    setSubmitting(true)
    try {
      await createDebt({
        name: debtName.trim(),
        liability_type: debtType,
        original_amount: orig,
        outstanding_balance: out,
        interest_rate: rate ? parseFloat(rate.replace(',', '.')) : null,
        installment_value: installment ? parseFloat(installment.replace(',', '.')) : null,
        installments_remaining: remaining ? parseInt(remaining, 10) : null,
        due_date: dueDate || null,
        currency: debtCurrency,
      })
      setShowDebtForm(false)
      setDebtName('')
      setOriginal('')
      setOutstanding('')
      setRate('')
      setInstallment('')
      setRemaining('')
      setDueDate('')
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6 pt-2">
      <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
          Patrimônio
        </h1>
        <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
          Bens, imóveis, veículos e obrigações
        </p>
      </motion.header>

      {/* Tabs */}
      <div className="flex gap-1 rounded-lg bg-[var(--color-graphite)] p-1">
        <button
          type="button"
          onClick={() => setTab('assets')}
          className={cn(
            'flex-1 rounded-md py-2 text-sm font-medium transition-colors',
            tab === 'assets'
              ? 'bg-[var(--color-dark-gray)] text-[var(--color-soft-white)]'
              : 'text-[var(--color-mid-gray)]'
          )}
        >
          Ativos
        </button>
        <button
          type="button"
          onClick={() => setTab('debts')}
          className={cn(
            'flex-1 rounded-md py-2 text-sm font-medium transition-colors',
            tab === 'debts'
              ? 'bg-[var(--color-dark-gray)] text-[var(--color-soft-white)]'
              : 'text-[var(--color-mid-gray)]'
          )}
        >
          Dívidas
        </button>
      </div>

      {tab === 'assets' && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-[var(--color-mid-gray)]">Total em bens</p>
              <p className="text-xl font-semibold tabular-nums text-[var(--color-soft-white)]">
                {formatCurrency(totalValue)}
              </p>
            </div>
            <Button size="sm" onClick={() => setShowForm(true)}>
              <Plus size={16} />
              Bem
            </Button>
          </div>

          {loading && (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
            </div>
          )}

          {!loading && assets.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center">
              <Building2 className="mx-auto mb-3 text-[var(--color-mid-gray)]" size={28} />
              <p className="text-sm text-[var(--color-mid-gray)]">
                Nenhum bem cadastrado. Adicione imóveis, veículos e outros ativos.
              </p>
            </div>
          )}

          <ul className="space-y-3">
            {assets.map((a, i) => (
              <motion.li
                key={a.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-graphite)]">
                    {a.asset_type === 'vehicle' || a.asset_type === 'motorcycle' ? (
                      <Car size={18} className="text-[var(--color-light-gray)]" />
                    ) : a.asset_type === 'real_estate' || a.asset_type === 'land' ? (
                      <Home size={18} className="text-[var(--color-light-gray)]" />
                    ) : (
                      <Building2 size={18} className="text-[var(--color-light-gray)]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-soft-white)]">{a.name}</p>
                    <p className="text-xs text-[var(--color-mid-gray)]">
                      {ASSET_TYPES.find((t) => t.value === a.asset_type)?.label}
                      {a.location ? ` · ${a.location}` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-[var(--color-soft-white)]">
                      {formatCurrency(Number(a.current_market_value), a.currency)}
                    </p>
                    {Number(a.acquisition_value) > 0 && (
                      <p className="text-[10px] text-[var(--color-mid-gray)]">
                        Aquisição {formatCurrency(Number(a.acquisition_value), a.currency)}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm(`Excluir "${a.name}"?`)) await remove(a.id)
                    }}
                    className="rounded p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        </>
      )}

      {tab === 'debts' && (
        <>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase text-[var(--color-mid-gray)]">Saldo devedor</p>
              <p className="text-xl font-semibold tabular-nums text-[var(--color-red-primary)]">
                {formatCurrency(totalDebt)}
              </p>
            </div>
            <Button size="sm" onClick={() => setShowDebtForm(true)}>
              <Plus size={16} />
              Dívida
            </Button>
          </div>

          {debtLoading && (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--color-red-primary)]" />
            </div>
          )}

          {!debtLoading && liabilities.length === 0 && (
            <div className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] p-10 text-center text-sm text-[var(--color-mid-gray)]">
              Nenhuma dívida cadastrada
            </div>
          )}

          <ul className="space-y-3">
            {liabilities.map((d, i) => (
              <motion.li
                key={d.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--color-soft-white)]">{d.name}</p>
                  <p className="text-xs text-[var(--color-mid-gray)]">
                    {d.liability_type}
                    {d.installments_remaining
                      ? ` · ${d.installments_remaining} parcelas`
                      : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold tabular-nums text-[var(--color-red-primary)]">
                    {formatCurrency(Number(d.outstanding_balance), d.currency)}
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm(`Excluir "${d.name}"?`)) await removeDebt(d.id)
                    }}
                    className="rounded p-1.5 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        </>
      )}

      {/* Asset form modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/70" onClick={() => !submitting && setShowForm(false)} />
            <motion.div
              className="relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">Novo bem</h2>
                <button onClick={() => setShowForm(false)} className="p-1.5 text-[var(--color-mid-gray)]">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateAsset} className="space-y-3">
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" required disabled={submitting} />
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value as AssetType)}
                  className="h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]"
                  disabled={submitting}
                >
                  {ASSET_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <Input value={acqValue} onChange={(e) => setAcqValue(e.target.value)} placeholder="Valor aquisição" inputMode="decimal" disabled={submitting} />
                  <Input value={marketValue} onChange={(e) => setMarketValue(e.target.value)} placeholder="Valor atual" inputMode="decimal" disabled={submitting} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)} className="h-11 rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]" disabled={submitting}>
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Input type="date" value={acqDate} onChange={(e) => setAcqDate(e.target.value)} disabled={submitting} />
                </div>
                <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Localização" disabled={submitting} />
                <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrição" disabled={submitting} />
                {formError && <p className="text-center text-sm text-[var(--color-red-primary)]">{formError}</p>}
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Salvar'}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Debt form modal */}
      <AnimatePresence>
        {showDebtForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/70" onClick={() => !submitting && setShowDebtForm(false)} />
            <motion.div
              className="relative z-10 w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-t-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-5 sm:rounded-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-medium text-[var(--color-soft-white)]">Nova dívida</h2>
                <button onClick={() => setShowDebtForm(false)} className="p-1.5 text-[var(--color-mid-gray)]">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleCreateDebt} className="space-y-3">
                <Input value={debtName} onChange={(e) => setDebtName(e.target.value)} placeholder="Nome" required disabled={submitting} />
                <Input value={debtType} onChange={(e) => setDebtType(e.target.value)} placeholder="Tipo (financiamento, empréstimo...)" disabled={submitting} />
                <div className="grid grid-cols-2 gap-2">
                  <Input value={original} onChange={(e) => setOriginal(e.target.value)} placeholder="Valor original" inputMode="decimal" disabled={submitting} />
                  <Input value={outstanding} onChange={(e) => setOutstanding(e.target.value)} placeholder="Saldo devedor" inputMode="decimal" disabled={submitting} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input value={rate} onChange={(e) => setRate(e.target.value)} placeholder="Taxa % a.a." inputMode="decimal" disabled={submitting} />
                  <Input value={installment} onChange={(e) => setInstallment(e.target.value)} placeholder="Parcela" inputMode="decimal" disabled={submitting} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Input value={remaining} onChange={(e) => setRemaining(e.target.value)} placeholder="Parcelas restantes" inputMode="numeric" disabled={submitting} />
                  <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} disabled={submitting} />
                </div>
                <select value={debtCurrency} onChange={(e) => setDebtCurrency(e.target.value as Currency)} className="h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-2 text-sm text-[var(--color-soft-white)]" disabled={submitting}>
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {formError && <p className="text-center text-sm text-[var(--color-red-primary)]">{formError}</p>}
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Salvar'}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
