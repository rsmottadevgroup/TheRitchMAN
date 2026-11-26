import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const { error } = await signIn(email, password)

    if (error) {
      setError(error.message || 'Credenciais inválidas')
      setLoading(false)
      return
    }

    navigate(from, { replace: true })
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center bg-[var(--color-background)] px-6">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/4 h-64 w-64 -translate-x-1/2 rounded-full bg-[var(--color-red-primary)]/5 blur-[100px]" />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Logo */}
        <div className="mb-10 flex justify-center">
          <Logo size="lg" showText showTagline />
        </div>

        {/* Form card */}
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)]/80 p-6 shadow-[var(--shadow-card)] backdrop-blur-sm">
          <h2 className="mb-1 text-center text-lg font-medium text-[var(--color-soft-white)]">
            Acesse sua conta
          </h2>
          <p className="mb-6 text-center text-sm text-[var(--color-mid-gray)]">
            Private Wealth Management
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

            <div>
              <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Senha
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-mid-gray)] hover:text-[var(--color-light-gray)]"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center text-sm text-[var(--color-red-primary)]"
              >
                {error}
              </motion.p>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </Button>
          </form>

          <div className="mt-5 flex flex-col items-center gap-3 text-sm">
            <Link
              to="/forgot-password"
              className="text-[var(--color-mid-gray)] transition-colors hover:text-[var(--color-red-primary)]"
            >
              Esqueceu a senha?
            </Link>
            <p className="text-[var(--color-mid-gray)]">
              Não tem conta?{' '}
              <Link
                to="/register"
                className="font-medium text-[var(--color-soft-white)] hover:text-[var(--color-red-primary)]"
              >
                Criar conta
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
