import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Loader2, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const { resetPassword } = useAuth()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await resetPassword(email)

    if (error) {
      setError(error.message || 'Erro ao enviar e-mail de recuperação')
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-[var(--color-background)] px-6">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/4 h-64 w-64 -translate-x-1/2 rounded-full bg-[var(--color-red-primary)]/5 blur-[100px]" />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 flex justify-center">
          <Logo size="lg" showText />
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)]/80 p-6 shadow-[var(--shadow-card)]">
          {success ? (
            <div className="text-center">
              <h2 className="text-lg font-medium text-[var(--color-soft-white)]">
                E-mail enviado
              </h2>
              <p className="mt-2 text-sm text-[var(--color-mid-gray)]">
                Se existir uma conta com este e-mail, você receberá as instruções para redefinir sua senha.
              </p>
              <Link to="/login">
                <Button variant="outline" className="mt-6 w-full">
                  <ArrowLeft size={16} />
                  Voltar ao login
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <h2 className="mb-1 text-center text-lg font-medium text-[var(--color-soft-white)]">
                Recuperar senha
              </h2>
              <p className="mb-6 text-center text-sm text-[var(--color-mid-gray)]">
                Informe seu e-mail para receber o link de redefinição
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                    E-mail
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    disabled={loading}
                  />
                </div>

                {error && (
                  <p className="text-center text-sm text-[var(--color-red-primary)]">{error}</p>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    'Enviar link de recuperação'
                  )}
                </Button>
              </form>

              <div className="mt-5 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm text-[var(--color-mid-gray)] hover:text-[var(--color-soft-white)]"
                >
                  <ArrowLeft size={14} />
                  Voltar ao login
                </Link>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
