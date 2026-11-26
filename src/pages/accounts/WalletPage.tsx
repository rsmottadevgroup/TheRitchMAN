import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Wallet, Plus, X, Loader2, ArrowUpRight, ArrowDownRight, ArrowLeftRight, Trash2 } from 'lucide-react'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { TransactionForm } from '@/components/dashboard/TransactionForm'
import { RecurringSection } from '@/components/dashboard/RecurringSection'
import { formatCurrency } from '@/services/finance/calculations'
import type { AccountType, Currency } from '@/types/database'
import { cn } from '@/utils/cn'

const ACCOUNT_TYPES: { value: AccountType; label: string }[] = [
  { value: 'checking', label: 'Conta corrente' },
  { value: 'savings', label: 'Poupança' },
  { value: 'investment', label: 'Investimentos' },
  { value: 'cash', label: 'Dinheiro físico' },
  { value: 'international', label: 'Internacional' },
  { value: 'other', label: 'Outra' },
]

const CURRENCIES: Currency[] = ['BRL', 'USD', 'EUR', 'GBP', 'CHF']

export function WalletPage() {
  const { accounts, loading, error, createAccount, deleteAccount, refetch } = useAccounts()
  const { transactions, loading: txLoading, refetch: refetchTx, deleteTransaction } = useTransactions({ limit: 15 })
  const [showForm, setShowForm] = useState(false)
  const [showTxForm, setShowTxForm] = useState(false)
  const [txDefaultType, setTxDefaultType] = useState<'income' | 'expense' | 'transfer'>('expense')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [institution, setInstitution] = useState('')
  const [accountType, setAccountType] = useState<AccountType>('checking')
  const [currency, setCurrency] = useState<Currency>('BRL')
  const [initialBalance, setInitialBalance] = useState('')

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    setSubmitting(true)

    try {
      const balance = parseFloat(initialBalance.replace(',', '.')) || 0
      await createAccount({
        user_id: '',
        name: name.trim(),
        institution: institution.trim() || null,
        account_type: accountType,
        currency,
        initial_balance: balance,
        current_balance: balance,
        color: null,
        is_active: true,
      })
      setShowForm(false)
      resetForm()
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Erro ao criar conta')
    } finally {
      setSubmitting(false)
    }
  }

  function resetForm() {
    setName('')
    setInstitution('')
    setAccountType('checking')
    setCurrency('BRL')
    setInitialBalance('')
  }

  const totalByCurrency = accounts.reduce<Record<string, number>>((acc, a) => {
    acc[a.currency] = (acc[a.currency] || 0) + Number(a.current_balance)
    return acc
  }, {})

  return (
    <div className="space-y-6 pt-2">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
            Contas & Movimentações
          </h1>
          <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
            Contas, receitas, despesas e transferências
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)} className="shrink-0">
          <Plus size={16} />
          Conta
        </Button>
      </motion.header>

      {Object.keys(totalByCurrency).length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap gap-2"
        >
          {Object.entries(totalByCurrency).map(([cur, total]) => (
            <div
              key={cur}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-graphite)] px-3 py-2"
            >
              <p className="text-[10px] uppercase tracking-wider text-[var(--color-mid-gray)]">
                {cur}
              </p>
              <p className="text-sm font-semibold tabular-nums text-[var(--color-soft-white)]">
                {formatCurrency(total, cur as Currency)}
              </p>
            </div>
          ))}
        </motion.section>
      )}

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

      {!loading && !error && accounts.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)]/50 p-10 text-center"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-graphite)]">
            <Wallet size={22} className="text-[var(--color-mid-gray)]" />
          </div>
          <h3 className="text-base font-medium text-[var(--color-soft-white)]">
            Nenhuma conta cadastrada
          </h3>
          <p className="mt-2 text-sm text-[var(--color-mid-gray)]">
            Adicione suas contas correntes, poupanças e internacionais para começar.
          </p>
          <Button className="mt-5" onClick={() => setShowForm(true)}>
            <Plus size={16} />
            Adicionar primeira conta
          </Button>
        </motion.div>
      )}

      {!loading && accounts.length > 0 && (
        <>
          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-col h-auto py-3 gap-1"
              onClick={() => { setTxDefaultType('income'); setShowTxForm(true) }}
            >
              <ArrowUpRight size={18} className="text-[var(--color-positive)]" />
              <span className="text-[11px]">Receita</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-col h-auto py-3 gap-1"
              onClick={() => { setTxDefaultType('expense'); setShowTxForm(true) }}
            >
              <ArrowDownRight size={18} className="text-[var(--color-red-primary)]" />
              <span className="text-[11px]">Despesa</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-col h-auto py-3 gap-1"
              onClick={() => { setTxDefaultType('transfer'); setShowTxForm(true) }}
            >
              <ArrowLeftRight size={18} className="text-[var(--color-light-gray)]" />
              <span className="text-[11px]">Transferir</span>
            </Button>
          </div>

          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            {accounts.map((account, i) => (
              <motion.li
                key={account.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-[var(--color-soft-white)]">
                    {account.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--color-mid-gray)]">
                    {ACCOUNT_TYPES.find((t) => t.value === account.account_type)?.label}
                    {account.institution ? ` · ${account.institution}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-[var(--color-soft-white)]">
                      {formatCurrency(Number(account.current_balance), account.currency)}
                    </p>
                    <p className="text-[10px] uppercase text-[var(--color-mid-gray)]">
                      {account.currency}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm(`Excluir a conta "${account.name}"?`)) {
                        await deleteAccount(account.id)
                        refetchTx()
                      }
                    }}
                    className="rounded-lg p-1.5 text-[var(--color-mid-gray)] hover:bg-[var(--color-graphite)] hover:text-[var(--color-red-primary)]"
                    aria-label="Excluir conta"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.li>
            ))}
          </motion.ul>

          {/* Recent transactions */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
                Últimas movimentações
              </h2>
              <Link
                to="/transactions"
                className="text-xs text-[var(--color-red-primary)] hover:underline"
              >
                Ver todas
              </Link>
            </div>
            {txLoading && (
              <div className="flex justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--color-red-primary)]" />
              </div>
            )}
            {!txLoading && transactions.length === 0 && (
              <p className="text-center text-sm text-[var(--color-mid-gray)] py-4">
                Nenhuma movimentação ainda
              </p>
            )}
            {!txLoading && transactions.length > 0 && (
              <ul className="space-y-2">
                {transactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-black-secondary)]/60 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-[var(--color-soft-white)]">
                        {tx.description || (tx.type === 'income' ? 'Receita' : tx.type === 'expense' ? 'Despesa' : 'Transferência')}
                      </p>
                      <p className="text-[11px] text-[var(--color-mid-gray)]">
                        {new Date(tx.transaction_date + 'T12:00:00').toLocaleDateString('pt-BR')}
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
                        {formatCurrency(Number(tx.amount), tx.currency)}
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm('Excluir esta movimentação? O saldo da conta será ajustado.')) {
                            await deleteTransaction(tx.id)
                            refetch()
                          }
                        }}
                        className="rounded p-1 text-[var(--color-mid-gray)] hover:text-[var(--color-red-primary)]"
                        aria-label="Excluir movimentação"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <RecurringSection />
        </>
      )}

      <AnimatePresence>
        {showTxForm && (
          <TransactionForm
            defaultType={txDefaultType}
            onClose={() => setShowTxForm(false)}
            onSuccess={() => { refetch(); refetchTx() }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => !submitting && setShowForm(false)}
            />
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
                  Nova conta
                </h2>
                <button
                  onClick={() => !submitting && setShowForm(false)}
                  className="rounded-lg p-1.5 text-[var(--color-mid-gray)] hover:bg-[var(--color-graphite)] hover:text-[var(--color-soft-white)]"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                    Nome da conta
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Conta principal"
                    required
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                    Instituição (opcional)
                  </label>
                  <Input
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Ex: Banco X"
                    disabled={submitting}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                      Tipo
                    </label>
                    <select
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value as AccountType)}
                      className="flex h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-3 text-sm text-[var(--color-soft-white)] focus:outline-none focus:ring-2 focus:ring-[var(--color-red-primary)]/50"
                      disabled={submitting}
                    >
                      {ACCOUNT_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                      Moeda
                    </label>
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value as Currency)}
                      className="flex h-11 w-full rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)] px-3 text-sm text-[var(--color-soft-white)] focus:outline-none focus:ring-2 focus:ring-[var(--color-red-primary)]/50"
                      disabled={submitting}
                    >
                      {CURRENCIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                    Saldo inicial
                  </label>
                  <Input
                    value={initialBalance}
                    onChange={(e) => setInitialBalance(e.target.value)}
                    placeholder="0,00"
                    inputMode="decimal"
                    disabled={submitting}
                  />
                </div>

                {formError && (
                  <p className="text-center text-sm text-[var(--color-red-primary)]">
                    {formError}
                  </p>
                )}

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    'Criar conta'
                  )}
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
