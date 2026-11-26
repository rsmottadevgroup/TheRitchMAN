import { Outlet } from 'react-router-dom'
import { BottomNav } from '@/components/navigation/BottomNav'
import { VoiceCommandButton } from '@/components/navigation/VoiceCommandButton'

export function AppLayout() {
  return (
    <div className="relative min-h-dvh bg-[var(--color-background)]">
      <main className="mx-auto min-h-dvh max-w-lg px-4 pb-28 pt-4 sm:max-w-2xl md:max-w-4xl lg:max-w-6xl">
        <Outlet />
      </main>

      {/* Voice commands FAB */}
      <VoiceCommandButton />

      {/* Porsche-inspired luminous bottom navigation */}
      <BottomNav />
    </div>
  )
}
