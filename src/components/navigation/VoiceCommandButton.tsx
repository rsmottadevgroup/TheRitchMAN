import { useCallback, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, MicOff, Loader2, X, Check } from 'lucide-react'
import { useVoiceCommand } from '@/hooks/useVoiceCommand'
import { useAccounts } from '@/hooks/useAccounts'
import { useTransactions } from '@/hooks/useTransactions'
import { useCompanies } from '@/hooks/useCompanies'
import type { VoiceAction } from '@/services/voice/voiceCommands'
import { formatCurrency } from '@/services/finance/calculations'
import { cn } from '@/utils/cn'

export function VoiceCommandButton() {
  const { accounts, refetch: refetchAccounts } = useAccounts()
  const { createTransaction, refetch: refetchTx } = useTransactions({ limit: 5 })
  const { companies } = useCompanies()
  const [feedback, setFeedback] = useState<string | null>(null)
  const [showPanel, setShowPanel] = useState(false)

  const handleAction = useCallback(
    async (action: VoiceAction) => {
      const primaryAccount = accounts[0]
      if (
        (action.type === 'create_expense' ||
          action.type === 'create_income' ||
          action.type === 'create_transfer') &&
        !primaryAccount
      ) {
        setFeedback('Cadastre uma conta antes de usar comandos de movimentação.')
        return
      }

      if (action.type === 'create_expense' || action.type === 'create_income') {
        if (!action.amount) {
          setFeedback('Não identifiquei o valor. Tente: "gastei 250 reais com almoço"')
          return
        }

        let companyId: string | undefined
        if (action.companyName && companies.length > 0) {
          const match = companies.find((c) =>
            c.name.toLowerCase().includes(action.companyName!.toLowerCase())
          )
          companyId = match?.id
        }

        await createTransaction({
          account_id: primaryAccount!.id,
          category_id: null,
          type: action.type === 'create_expense' ? 'expense' : 'income',
          amount: action.amount,
          currency: primaryAccount!.currency,
          description: action.description || (action.type === 'create_expense' ? 'Despesa (voz)' : 'Receita (voz)'),
          notes: action.companyName
            ? `Empresa: ${action.companyName}${companyId ? '' : ' (não encontrada)'}`
            : action.raw,
        })

        await refetchAccounts()
        await refetchTx()

        const label = action.type === 'create_expense' ? 'Despesa' : 'Receita'
        setFeedback(
          `${label} de ${formatCurrency(action.amount, primaryAccount!.currency)} salva` +
            (action.companyName ? ` · ${action.companyName}` : '')
        )
        return
      }

      if (action.type === 'query_balance') {
        const total = accounts.reduce((s, a) => s + Number(a.current_balance), 0)
        setFeedback(`Saldo disponível: ${formatCurrency(total)}`)
        return
      }

      if (action.type === 'query_net_worth') {
        setFeedback('Consulte o Dashboard para o patrimônio líquido consolidado.')
        return
      }

      if (action.type === 'unknown') {
        setFeedback(
          'Não entendi. Exemplos: "gastei 150 reais com combustível", "recebi 5000 de salário", "gastei 2000 na minha empresa Alpha"'
        )
      }
    },
    [accounts, companies, createTransaction, refetchAccounts, refetchTx]
  )

  const { supported, listening, transcript, lastAction, error, processing, toggle, stop } =
    useVoiceCommand(handleAction)

  if (!supported) return null

  return (
    <>
      {/* Floating mic button — above bottom nav */}
      <div className="fixed bottom-24 right-4 z-40 sm:bottom-28">
        <motion.button
          type="button"
          onClick={() => {
            setShowPanel(true)
            setFeedback(null)
            toggle()
          }}
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-colors',
            listening
              ? 'bg-[var(--color-red-primary)] text-white glow-red'
              : 'bg-[var(--color-graphite)] text-[var(--color-soft-white)] border border-[var(--color-border)]'
          )}
          animate={listening ? { scale: [1, 1.08, 1] } : { scale: 1 }}
          transition={listening ? { repeat: Infinity, duration: 1.2 } : {}}
          aria-label={listening ? 'Parar gravação' : 'Comando de voz'}
        >
          {processing ? (
            <Loader2 size={22} className="animate-spin" />
          ) : listening ? (
            <MicOff size={22} />
          ) : (
            <Mic size={22} />
          )}
        </motion.button>
      </div>

      <AnimatePresence>
        {(showPanel || listening || feedback || error) && (
          <motion.div
            className="fixed bottom-40 left-4 right-4 z-40 mx-auto max-w-md sm:bottom-44"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)]/95 p-4 shadow-xl backdrop-blur-xl">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-mid-gray)]">
                  Comando de voz
                </p>
                <button
                  type="button"
                  onClick={() => {
                    stop()
                    setShowPanel(false)
                    setFeedback(null)
                  }}
                  className="rounded p-1 text-[var(--color-mid-gray)] hover:text-[var(--color-soft-white)]"
                >
                  <X size={16} />
                </button>
              </div>

              {listening && (
                <p className="text-sm text-[var(--color-soft-white)]">
                  {transcript || 'Ouvindo... fale o comando'}
                </p>
              )}

              {!listening && transcript && !feedback && (
                <p className="text-sm text-[var(--color-light-gray)]">“{transcript}”</p>
              )}

              {lastAction && lastAction.type !== 'unknown' && !feedback && (
                <p className="mt-1 text-xs text-[var(--color-mid-gray)]">
                  Ação: {lastAction.type}
                  {lastAction.amount ? ` · ${lastAction.amount}` : ''}
                </p>
              )}

              {feedback && (
                <div className="flex items-start gap-2 text-sm text-[var(--color-positive)]">
                  <Check size={16} className="mt-0.5 shrink-0" />
                  <span>{feedback}</span>
                </div>
              )}

              {error && (
                <p className="text-sm text-[var(--color-red-primary)]">{error}</p>
              )}

              {!listening && !feedback && !error && !transcript && (
                <p className="text-xs text-[var(--color-mid-gray)]">
                  Exemplos: “gastei 150 reais com almoço”, “recebi 5 mil de salário”, “gastei 2 mil
                  na minha empresa Alpha”
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
