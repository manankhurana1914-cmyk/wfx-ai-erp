import { cn } from '@/utils'

export function Input({ className, ...props }) {
  return (
    <input
      className={cn(
        'h-9 w-full rounded-[6px] border border-[#e5e7eb] bg-white px-3 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/10 disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
}
