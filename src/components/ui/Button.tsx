import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/utils/cn'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--color-red-primary)] text-white hover:bg-[var(--color-red-luminous)] focus-visible:ring-[var(--color-red-primary)] shadow-sm',
        secondary:
          'bg-[var(--color-dark-gray)] text-[var(--color-soft-white)] hover:bg-[var(--color-mid-gray)] focus-visible:ring-[var(--color-mid-gray)]',
        outline:
          'border border-[var(--color-border-subtle)] bg-transparent text-[var(--color-soft-white)] hover:bg-[var(--color-graphite)] focus-visible:ring-[var(--color-mid-gray)]',
        ghost:
          'bg-transparent text-[var(--color-light-gray)] hover:bg-[var(--color-graphite)] hover:text-[var(--color-soft-white)]',
        destructive:
          'bg-[var(--color-negative)]/15 text-[var(--color-negative)] hover:bg-[var(--color-negative)]/25 focus-visible:ring-[var(--color-negative)]',
      },
      size: {
        default: 'h-11 px-5 py-2',
        sm: 'h-9 rounded-md px-3 text-xs',
        lg: 'h-12 rounded-xl px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
