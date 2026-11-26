import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { LogOut, User } from 'lucide-react'

export function ProfilePage() {
  const { profile, user, signOut } = useAuth()

  return (
    <div className="space-y-6 pt-2">
      <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-soft-white)]">
          Perfil
        </h1>
        <p className="mt-1 text-sm text-[var(--color-mid-gray)]">
          Dados pessoais e configurações
        </p>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-graphite)] p-5"
      >
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-dark-gray)]">
            <User size={24} className="text-[var(--color-light-gray)]" />
          </div>
          <div>
            <p className="font-medium text-[var(--color-soft-white)]">
              {profile?.full_name || 'Usuário'}
            </p>
            <p className="text-sm text-[var(--color-mid-gray)]">
              {user?.email}
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="space-y-2"
      >
        <Link to="/intelligence">
          <Button variant="outline" className="w-full">Ritchman Intelligence</Button>
        </Link>
        <Link to="/reports">
          <Button variant="outline" className="w-full">Relatórios</Button>
        </Link>
        <Link to="/notifications">
          <Button variant="outline" className="w-full">Notificações</Button>
        </Link>
        <Link to="/goals">
          <Button variant="outline" className="w-full">Metas</Button>
        </Link>
        <Link to="/companies">
          <Button variant="outline" className="w-full">Empresas</Button>
        </Link>
        <Link to="/documents">
          <Button variant="outline" className="w-full">Documentos</Button>
        </Link>
        <Link to="/lifestyle">
          <Button variant="outline" className="w-full">Lifestyle / Custo de vida</Button>
        </Link>
        <Link to="/cards">
          <Button variant="outline" className="w-full">Cartões de crédito</Button>
        </Link>
        <Link to="/transactions">
          <Button variant="outline" className="w-full">Todas as movimentações</Button>
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <Button
          variant="outline"
          className="w-full"
          onClick={() => signOut()}
        >
          <LogOut size={18} />
          Sair da conta
        </Button>
      </motion.div>
    </div>
  )
}
