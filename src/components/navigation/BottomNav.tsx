import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Home,
  TrendingUp,
  Building2,
  Wallet,
  User,
} from 'lucide-react'
import { cn } from '@/utils/cn'

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/invest', label: 'Invest', icon: TrendingUp },
  { to: '/assets', label: 'Assets', icon: Building2 },
  { to: '/wallet', label: 'Wallet', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: User },
] as const

export function BottomNav() {
  const location = useLocation()

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50',
        'pb-safe'
      )}
      aria-label="Main navigation"
    >
      {/* Outer container - inspired by the horizontal light bar */}
      <div className="mx-auto max-w-lg px-4 pb-3 pt-2">
        <div
          className={cn(
            'relative flex items-center justify-between',
            'h-[64px] rounded-2xl',
            'bg-[#0A0B0F]/90 backdrop-blur-xl',
            'border border-[#1C1F26]/80',
            'shadow-[0_-4px_30px_rgba(0,0,0,0.55)]'
          )}
        >
          {/* Subtle top edge highlight (glass edge) */}
          <div className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#3A3F4A]/40 to-transparent" />

          {navItems.map((item) => {
            const isActive = location.pathname === item.to || 
              (item.to !== '/' && location.pathname.startsWith(item.to))
            const Icon = item.icon

            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2"
              >
                {/* Active red glow indicator */}
                {isActive && (
                  <motion.div
                    layoutId="nav-active-indicator"
                    className="absolute -top-px left-1/2 h-[2px] w-10 -translate-x-1/2 rounded-full bg-[#E32636]"
                    style={{
                      boxShadow: '0 0 10px 2px rgba(227, 38, 54, 0.55)',
                    }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}

                <motion.div
                  animate={{
                    scale: isActive ? 1.08 : 1,
                    y: isActive ? -1 : 0,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.2 : 1.7}
                    className={cn(
                      'transition-colors duration-200',
                      isActive
                        ? 'text-[#E32636]'
                        : 'text-[#555A63] group-hover:text-[#A5A8AE]'
                    )}
                  />
                </motion.div>

                <span
                  className={cn(
                    'text-[10px] font-medium tracking-wide transition-colors duration-200',
                    isActive ? 'text-[#F3F3F3]' : 'text-[#555A63]'
                  )}
                >
                  {item.label}
                </span>
              </NavLink>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
