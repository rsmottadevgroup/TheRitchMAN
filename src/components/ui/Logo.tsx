import { cn } from '@/utils/cn'

interface LogoProps {
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showText?: boolean
  showTagline?: boolean
}

const sizeMap = {
  sm: { symbol: 28, text: 'text-sm', tagline: 'text-[8px]' },
  md: { symbol: 40, text: 'text-base', tagline: 'text-[9px]' },
  lg: { symbol: 56, text: 'text-xl', tagline: 'text-[10px]' },
  xl: { symbol: 80, text: 'text-3xl', tagline: 'text-xs' },
}

export function Logo({
  className,
  size = 'md',
  showText = true,
  showTagline = false,
}: LogoProps) {
  const s = sizeMap[size]

  return (
    <div className={cn('flex flex-col items-center gap-1', className)}>
      <div className="flex items-center gap-3">
        {/* Geometric R monogram */}
        <svg
          width={s.symbol}
          height={s.symbol}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-[0_0_12px_rgba(227,38,54,0.35)]"
        >
          {/* Main R body - metallic */}
          <path
            d="M22 18 H55 C72 18 82 28 82 42 C82 54 74 62 60 64 L82 82 H68 L48 64 H38 V82 H22 V18 Z M38 30 V52 H54 C62 52 66 48 66 42 C66 36 62 30 54 30 H38 Z"
            fill="url(#metalGradient)"
          />
          {/* Red accent slash */}
          <path
            d="M18 72 L32 28 L42 28 L28 72 Z"
            fill="url(#redGradient)"
          />
          <defs>
            <linearGradient id="metalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E8E8EA" />
              <stop offset="40%" stopColor="#A8A8B0" />
              <stop offset="70%" stopColor="#6A6A72" />
              <stop offset="100%" stopColor="#C0C0C8" />
            </linearGradient>
            <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FF3948" />
              <stop offset="100%" stopColor="#E32636" />
            </linearGradient>
          </defs>
        </svg>

        {showText && (
          <div className="flex flex-col">
            <span
              className={cn(
                'font-semibold tracking-[0.18em] text-[var(--color-soft-white)] uppercase',
                s.text
              )}
            >
              THE RITCHMAN
            </span>
            {showTagline && (
              <span
                className={cn(
                  'tracking-[0.35em] text-[var(--color-mid-gray)] uppercase mt-0.5',
                  s.tagline
                )}
              >
                PRIVATE WEALTH MANAGEMENT
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/** Compact icon-only version for PWA / favicon contexts */
export function LogoIcon({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M22 18 H55 C72 18 82 28 82 42 C82 54 74 62 60 64 L82 82 H68 L48 64 H38 V82 H22 V18 Z M38 30 V52 H54 C62 52 66 48 66 42 C66 36 62 30 54 30 H38 Z"
        fill="#C8C8D0"
      />
      <path d="M18 72 L32 28 L42 28 L28 72 Z" fill="#E32636" />
    </svg>
  )
}
