import React from 'react'
import { cn } from '@/lib/utils'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  value?: string
  onValueChange?: (value: string) => void
  children?: React.ReactNode
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ value, onValueChange, className, children, ...props }, ref) => (
    <select
      ref={ref}
      value={value || ''}
      onChange={(e) => onValueChange?.(e.target.value)}
      className={cn(
        'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
)
Select.displayName = 'Select'

// Pass-through components for API compatibility
export const SelectTrigger = ({ children }: { children?: React.ReactNode }) => <>{children}</>

export const SelectContent = ({ children }: { children?: React.ReactNode }) => <>{children}</>

export const SelectValue = () => null

export const SelectItem = React.forwardRef<
  HTMLOptionElement,
  React.OptionHTMLAttributes<HTMLOptionElement>
>(({ children, ...props }, ref) => <option ref={ref} {...props}>{children}</option>)
SelectItem.displayName = 'SelectItem'
