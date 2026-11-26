import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { useInvestments } from '@/hooks/useInvestments'
import { useLiabilities } from '@/hooks/useLiabilities'
import { useAssets } from '@/hooks/useAssets'
import { TrendingUp, Wallet, Building2, ArrowDownRight, Loader2 } from 'lucide-react'
import { formatCurrency, calculateNetWorth } from '@/services/finance/calculations'
import { cn } from '@/utils/cn'
import type { Currency } from '@/types/database'

export function DashboardPage() {
  const { profile } = useAuth()
  const { accounts, loading: accountsLoading } = useAccounts()
  const { transactions, loading: txLoading } = useTransactions({ limit: 8 })
  const { totalCurrent: invTotal, loading: invLoading } = useInvestments()
  const { total: debtTotal, loading: debtLoading } = useLiabilities()
  const { totalValue: assetsTotal, loading: assetsLoading } = useAssets()

  const [netWorth, setNetWorth] = useState(0)
  const [totalAssets, setTotalAssets] = useState(0)
  const [availableBalance, setAvailableBalance] = useState(0)

  useEffect(() => {
    const balances = accounts.reduce(
      (acc, a) => {
        const bal = Number(a.current_balance)
        acc.total += bal
        if (a.currency === 'BRL' || acc.primaryCurrency === a.currency) {
          acc.primary += bal
          acc.primaryCurrency = a.currency
        }
        return acc
      },
      { total: 0, primary: 0, primaryCurrency: 'BRL' as Currency }
    )

    const allAssets = balances.total + invTotal + assetsTotal
    setAvailableBalance(balances.primary || balances.total)
    setTotalAssets(allAssets)
    setNetWorth(calculateNetWorth(allAssets, debtTotal))
  }, [accounts, invTotal, assetsTotal, debtTotal])

  const loading = accountsLoading || txLoading || invLoading || debtLoading || assetsLoading
  const hasData = accounts.length > 0 || invTotal > 0 || assetsTotal > 0 || debtTotal > 0

  const primaryCurrency: Currency =
    accounts.find((a) => a.currency === 'BRL')?.currency ??
    accounts[0]?.currency ??
    'BRL'

  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="pt-2"
      >
        <p className="text-sm text-[var(--color-mid-gray)]">
          Bem-vindo{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
        </p>
        <h1 className="mt-0.5 text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
          Patrimônio
        </h1>
      </motion.header>

      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--color-red-primary)]" />
        </div>
      )}

      {!loading && (
        <>
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-5"
          >
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[var(--color-red-primary)]/10 blur-3xl" />

            <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
              Patrimônio Líquido
            </p>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-[var(--color-soft-white)]">
              {hasData ? formatCurrency(netWorth, primaryCurrency) : '—'}
            </p>
            {!hasData && (
              <p className="mt-2 text-sm text-[var(--color-mid-gray)]">
                Cadastre contas e ativos para visualizar seu patrimônio.
              </p>
            )}
          </motion.section>

          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="grid grid-cols-2 gap-3"
          >
            <SummaryCard
              label="Ativos"
              value={hasData ? formatCurrency(totalAssets, primaryCurrency) : '—'}
              icon={<TrendingUp size={16} />}
              positive
            />
            <SummaryCard
              label="Passivos"
              value={debtTotal > 0 ? formatCurrency(debtTotal, primaryCurrency) : '—'}
              icon={<ArrowDownRight size={16} />}
            />
            <SummaryCard
              label="Disponível"
              value={hasData ? formatCurrency(availableBalance, primaryCurrency) : '—'}
              icon={<Wallet size={16} />}
            />
            <SummaryCard
              label="Investimentos"
              value={invTotal > 0 ? formatCurrency(invTotal, primaryCurrency) : '—'}
              icon={<Building2 size={16} />}
            />
          </motion.section>

          {transactions.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="space-y-3"
            >
              <h2 className="text-sm font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
                Últimas movimentações
              </h2>
              <ul className="space-y-2">
                {transactions.map((tx) => (
                  <li
                    key={tx.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--color-border)] bg-[var(--color-black-secondary)]/60 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-[var(--color-soft-white)]">
                        {tx.description ||
                          (tx.type === 'income'
                            ? 'Receita'
                            : tx.type === 'expense'
                              ? 'Despesa'
                              : 'Transferência')}
                      </p>
                      <p className="text-[11px] text-[var(--color-mid-gray)]">
                        {new Date(tx.transaction_date + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </p>
                    </div>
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
                  </li>
                ))}
              </ul>
            </motion.section>
          )}

          {!hasData && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className="rounded-2xl border border-dashed border-[var(--color-border-subtle)] bg-[var(--color-black-secondary)]/50 p-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-graphite)]">
                <Wallet size={22} className="text-[var(--color-mid-gray)]" />
              </div>
              <h3 className="text-base font-medium text-[var(--color-soft-white)]">
                Comece a construir seu patrimônio
              </h3>
              <p className="mt-2 text-sm text-[var(--color-mid-gray)]">
                Adicione suas contas, investimentos e bens para ter uma visão completa e sofisticada do seu wealth.
              </p>
            </motion.section>
          )}
        </>
      )}
    </div>
  )
}

function SummaryCard({
  label,
  value,
  icon,
  positive,
}: {
  label: string
  value: string
  icon: React.ReactNode
  positive?: boolean
}) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-black-secondary)] p-4">
      <div className="flex items-center gap-2 text-[var(--color-mid-gray)]">
        <span className={cn(positive && 'text-[var(--color-positive)]')}>{icon}</span>
        <span className="text-xs font-medium uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-2 text-lg font-semibold tabular-nums text-[var(--color-soft-white)]">
        {value}
      </p>
    </div>
  )
}
