import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { Logo } from '@/components/ui/Logo'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

export function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const { signUp } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('As senhas não coincidem')
      return
    }

    if (password.length < 8) {
      setError('A senha deve ter pelo menos 8 caracteres')
      return
    }

    setLoading(true)

    const { error } = await signUp(email, password, fullName)

    if (error) {
      setError(error.message || 'Erro ao criar conta')
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="relative flex min-h-dvh flex-col items-center justify-center bg-[var(--color-background)] px-6">
        <motion.div
          className="w-full max-w-sm text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Logo size="lg" showText />
          <div className="mt-8 rounded-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)]/80 p-6">
            <h2 className="text-lg font-medium text-[var(--color-soft-white)]">
              Conta criada
            </h2>
            <p className="mt-2 text-sm text-[var(--color-mid-gray)]">
              Verifique seu e-mail para confirmar o cadastro e depois faça login.
            </p>
            <Button className="mt-6 w-full" onClick={() => navigate('/login')}>
              Ir para o login
            </Button>
          </div>
        </motion.div>
      </div>
    )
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
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8 flex justify-center">
          <Logo size="lg" showText showTagline />
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-black-secondary)]/80 p-6 shadow-[var(--shadow-card)]">
          <h2 className="mb-1 text-center text-lg font-medium text-[var(--color-soft-white)]">
            Criar conta
          </h2>
          <p className="mb-6 text-center text-sm text-[var(--color-mid-gray)]">
            Acesso exclusivo ao THE RITCHMAN
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Nome completo
              </label>
              <Input
                id="fullName"
                type="text"
                placeholder="Seu nome"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                disabled={loading}
              />
            </div>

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
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  disabled={loading}
                  className="pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-mid-gray)]"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-1.5 block text-xs font-medium text-[var(--color-light-gray)]">
                Confirmar senha
              </label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Repita a senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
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
                  Criando conta...
                </>
              ) : (
                'Criar conta'
              )}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-[var(--color-mid-gray)]">
            Já tem conta?{' '}
            <Link to="/login" className="font-medium text-[var(--color-soft-white)] hover:text-[var(--color-red-primary)]">
              Entrar
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
