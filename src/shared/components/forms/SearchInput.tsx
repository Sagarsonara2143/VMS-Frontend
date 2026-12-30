import type { ComponentProps } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/shared/utils/cn'
import { Input } from '../ui/input'

type SearchInputProps = Omit<ComponentProps<'input'>, 'type'> & {
  containerClassName?: string
}

export function SearchInput({ containerClassName, className, ...props }: SearchInputProps) {
  return (
    <span className={cn('relative flex h-11 min-w-0 items-center', containerClassName)}>
      <Search aria-hidden="true" className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
      <Input
        {...props}
        type="search"
        className={cn('block h-full border-border bg-card pl-9 font-normal text-foreground shadow-xs', className)}
      />
    </span>
  )
}
