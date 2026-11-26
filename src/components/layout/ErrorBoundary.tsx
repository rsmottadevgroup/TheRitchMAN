import { Component, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@/components/ui/Button'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message?: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[THE RITCHMAN] UI error:', error, info.componentStack)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--color-background)] px-6 text-center">
          <h1 className="text-xl font-semibold text-[var(--color-soft-white)]">
            Algo deu errado
          </h1>
          <p className="mt-2 max-w-sm text-sm text-[var(--color-mid-gray)]">
            {this.state.message || 'Erro inesperado na interface.'}
          </p>
          <Button
            className="mt-6"
            onClick={() => {
              this.setState({ hasError: false, message: undefined })
              window.location.href = '/'
            }}
          >
            Voltar ao início
          </Button>
        </div>
      )
    }
    return this.props.children
  }
}
