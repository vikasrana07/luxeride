import * as React from 'react'
import { cn } from '@/lib/utils'

function Input({
  className,
  type,
  onChange,
  ...props
}: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      onChange={onChange}
      className={cn(
        'w-full bg-brand-primary border border-brand-accent p-3 rounded-md text-white',
        'outline-none',
        'placeholder:text-brand-light/70',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'file:border-0 file:bg-transparent file:text-brand-light file:text-sm',
        className
      )}
      {...props}
    />
  )
}

export { Input }
