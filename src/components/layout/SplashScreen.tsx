import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LogoIcon } from '@/components/ui/Logo'

interface SplashScreenProps {
  onComplete: () => void
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<'symbol' | 'line' | 'name' | 'slogan' | 'exit'>('symbol')

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase('line'), 600),
      setTimeout(() => setPhase('name'), 1100),
      setTimeout(() => setPhase('slogan'), 1600),
      setTimeout(() => setPhase('exit'), 2400),
      setTimeout(() => onComplete(), 3100),
    ]
    return () => timers.forEach(clearTimeout)
  }, [onComplete])

  return (
    <AnimatePresence>
      {phase !== 'exit' && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#090A0D]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        >
          {/* Symbol */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <LogoIcon size={88} />

            {/* Red LED line sweeping across */}
            {(phase === 'line' || phase === 'name' || phase === 'slogan') && (
              <motion.div
                className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <motion.div
                  className="h-full w-full bg-gradient-to-r from-transparent via-[#FF3948] to-transparent"
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 0.55, ease: 'easeInOut' }}
                  style={{ boxShadow: '0 0 12px 2px rgba(255, 57, 72, 0.6)' }}
                />
              </motion.div>
            )}
          </motion.div>

          {/* Brand name */}
          <AnimatePresence>
            {(phase === 'name' || phase === 'slogan') && (
              <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              >
                <h1 className="text-2xl font-semibold tracking-[0.28em] text-[#F3F3F3] uppercase">
                  THE RITCHMAN
                </h1>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Slogan */}
          <AnimatePresence>
            {phase === 'slogan' && (
              <motion.p
                className="mt-3 text-[11px] tracking-[0.35em] text-[#555A63] uppercase"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.45 }}
              >
                YOUR WEALTH. YOUR LEGACY.
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
