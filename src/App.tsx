import { useState, useCallback, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/AuthContext'
import { SplashScreen } from '@/components/layout/SplashScreen'
import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute } from '@/components/layout/ProtectedRoute'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'

const InvestmentsPage = lazy(() =>
  import('@/pages/investments/InvestmentsPage').then((m) => ({ default: m.InvestmentsPage }))
)
const AssetsPage = lazy(() =>
  import('@/pages/assets/AssetsPage').then((m) => ({ default: m.AssetsPage }))
)
const WalletPage = lazy(() =>
  import('@/pages/accounts/WalletPage').then((m) => ({ default: m.WalletPage }))
)
const TransactionsPage = lazy(() =>
  import('@/pages/transactions/TransactionsPage').then((m) => ({ default: m.TransactionsPage }))
)
const CardsPage = lazy(() =>
  import('@/pages/cards/CardsPage').then((m) => ({ default: m.CardsPage }))
)
const GoalsPage = lazy(() =>
  import('@/pages/goals/GoalsPage').then((m) => ({ default: m.GoalsPage }))
)
const CompaniesPage = lazy(() =>
  import('@/pages/companies/CompaniesPage').then((m) => ({ default: m.CompaniesPage }))
)
const DocumentsPage = lazy(() =>
  import('@/pages/documents/DocumentsPage').then((m) => ({ default: m.DocumentsPage }))
)
const LifestylePage = lazy(() =>
  import('@/pages/lifestyle/LifestylePage').then((m) => ({ default: m.LifestylePage }))
)
const IntelligencePage = lazy(() =>
  import('@/pages/intelligence/IntelligencePage').then((m) => ({ default: m.IntelligencePage }))
)
const ReportsPage = lazy(() =>
  import('@/pages/reports/ReportsPage').then((m) => ({ default: m.ReportsPage }))
)
const NotificationsPage = lazy(() =>
  import('@/pages/settings/NotificationsPage').then((m) => ({ default: m.NotificationsPage }))
)
const ProfilePage = lazy(() =>
  import('@/pages/settings/ProfilePage').then((m) => ({ default: m.ProfilePage }))
)

function PageLoader() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-red-primary)] border-t-transparent" />
    </div>
  )
}

function App() {
  const [showSplash, setShowSplash] = useState(true)

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false)
  }, [])

  return (
    <BrowserRouter>
      <AuthProvider>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}

        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<DashboardPage />} />
              <Route path="/invest" element={<InvestmentsPage />} />
              <Route path="/assets" element={<AssetsPage />} />
              <Route path="/wallet" element={<WalletPage />} />
              <Route path="/transactions" element={<TransactionsPage />} />
              <Route path="/cards" element={<CardsPage />} />
              <Route path="/goals" element={<GoalsPage />} />
              <Route path="/companies" element={<CompaniesPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/lifestyle" element={<LifestylePage />} />
              <Route path="/intelligence" element={<IntelligencePage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
