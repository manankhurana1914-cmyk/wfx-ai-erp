import { cn } from '@/utils'

const variants = {
  primary: 'bg-[#2563eb] text-white hover:bg-[#1d4ed8] shadow-sm',
  secondary: 'bg-white text-[#0f172a] border border-[#e5e7eb] hover:bg-[#f8f9fa] shadow-sm',
  ghost: 'text-[#64748b] hover:bg-[#f1f3f5] hover:text-[#0f172a]',
  danger: 'bg-[#dc2626] text-white hover:bg-[#b91c1c] shadow-sm',
}

const sizes = {
  sm: 'h-7 px-3 text-xs gap-1.5',
  md: 'h-9 px-4 text-sm gap-2',
  lg: 'h-10 px-5 text-sm gap-2',
}

export function Button({ variant = 'primary', size = 'md', className, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-[6px] transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#2563eb] focus-visible:outline-offset-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
