import { cn } from '@/utils'

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn('bg-white border border-[#e5e7eb] rounded-[8px] shadow-[0_1px_2px_0_rgb(0_0_0/0.05)]', className)}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children }) {
  return <div className={cn('px-5 py-4 border-b border-[#f3f4f6]', className)}>{children}</div>
}

export function CardTitle({ className, children }) {
  return <h3 className={cn('text-sm font-semibold text-[#0f172a]', className)}>{children}</h3>
}

export function CardContent({ className, children }) {
  return <div className={cn('px-5 py-4', className)}>{children}</div>
}
